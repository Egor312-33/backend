use axum::{routing::get, Router};
use engagement_service::{config, db, grpc, models, mq, repo};
use tonic::transport::Server;

use config::{Config, RMQ_EXCHANGE, RMQ_QUEUE, RMQ_ROUTING_KEY_LIKE, RMQ_ROUTING_KEY_RATING};
use grpc::pb::engagement_service_server::EngagementServiceServer;
use models::ReactionWrite;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::try_from_default_env()?)
        .init();

    let cfg = Config::from_env();

    // Пул БД (миграции применяются при старте, идемпотентно). Клонируется Arc'ом:
    // один экземпляр репозитория — на gRPC (чтение), второй — на таск записи.
    let pool = db::init(&cfg.database_url).await?;
    let read_repo = repo::ReactionsRepo::new(pool.clone());
    let write_repo = repo::ReactionsRepo::new(pool);

    // Канал: консьюмер RMQ → таск записи в БД (разделение ответственности).
    let (write_tx, mut write_rx) = tokio::sync::mpsc::channel::<ReactionWrite>(256);

    // gRPC-сервер (чтение).
    let grpc_addr: std::net::SocketAddr = cfg.grpc_addr.parse()?;
    let grpc_task = tokio::spawn(async move {
        Server::builder()
            .add_service(EngagementServiceServer::new(grpc::EngagementGrpc::new(
                read_repo,
            )))
            .serve(grpc_addr)
            .await
    });

    // RMQ-консьюмер (события реакций).
    let amqp_url = cfg.amqp_url.clone();
    let consumer_task = tokio::spawn(async move {
        if let Err(e) = mq::run(&amqp_url, write_tx).await {
            tracing::error!(error = %e, "консьюмер RMQ остановился");
        }
    });

    // Таск записи (пул БД живёт здесь). Оценка и лайк — независимые операции:
    // каждая трогает только свои поля строки.
    let db_task = tokio::spawn(async move {
        while let Some(write) = write_rx.recv().await {
            let result = match &write {
                ReactionWrite::Rating(rating) => write_repo.upsert_rating(rating).await,
                ReactionWrite::Like(like) => write_repo.upsert_like(like).await,
            };

            match result {
                Ok(()) => match &write {
                    ReactionWrite::Rating(rating) => {
                        tracing::debug!(
                            target = %rating.target_type,
                            id = rating.target_id,
                            user = %rating.user_id,
                            "оценка записана"
                        );
                    }
                    ReactionWrite::Like(like) => {
                        tracing::debug!(
                            target = %like.target_type,
                            id = like.target_id,
                            user = %like.user_id,
                            "лайк записан"
                        );
                    }
                },
                Err(e) => {
                    tracing::error!(error = %e, op = ?write, "ошибка записи реакции");
                }
            }
        }
    });

    // HTTP health/live/ready (axum; для k8s-проб и мониторинга).
    let http_addr: std::net::SocketAddr = cfg.http_addr.parse()?;
    let http_task = tokio::spawn(async move {
        let app = Router::new()
            .route("/", get(root_handler))
            .route("/health", get(health_check))
            .route("/live", get(health_check))
            .route("/ready", get(health_check));

        tracing::info!(addr = %http_addr, "HTTP health запущен");
        axum::serve(tokio::net::TcpListener::bind(http_addr).await.unwrap(), app).await.unwrap();
    });

    let (grpc_res, consumer_res, _, http_res) =
        tokio::join!(grpc_task, consumer_task, db_task, http_task);

    grpc_res??;

    // Консьювер/запись/HTTP: останавливаемся, если таски упали.
    if consumer_res.is_err() || http_res.is_err() {
        return Err("таски сервиса завершились с ошибкой".into());
    }

    Ok(())
}

async fn root_handler() -> axum::Json<serde_json::Value> {
    axum::Json(serde_json::json!({
        "service": "engagement-service",
        "version": env!("CARGO_PKG_VERSION"),
        "status": "running",
        "grpc": "50057",
        "queue": RMQ_QUEUE,
        "exchange": RMQ_EXCHANGE,
        "routingKeys": [RMQ_ROUTING_KEY_RATING, RMQ_ROUTING_KEY_LIKE]
    }))
}

async fn health_check() -> &'static str {
    "OK"
}
