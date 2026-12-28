use std::sync::Arc;

use axum::{Router, routing::get};
use contracts::engagement::v1::engagement_service_server::EngagementServiceServer;
use engagement_service::{
    application::{CommandHandlers, QueryHandlers},
    config::Config,
    db,
    infrastructure::{
        inbound::grpc::EngagementGrpc,
        outbound::postgres::{PgReadModel, PgWriteModel},
    },
};
use tonic::transport::Server;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::try_from_default_env()?)
        .init();

    let cfg = Config::from_env();

    // БД: пул и миграции
    let pool = db::init(&cfg.database_url).await?;

    // сборка зависимостей
    let commands = CommandHandlers::new(Arc::new(PgWriteModel::new(pool.clone())));
    let queries = QueryHandlers::new(Arc::new(PgReadModel::new(pool)));
    let service = EngagementGrpc::new(commands, queries);

    // gRPC
    let grpc_addr: std::net::SocketAddr = cfg.grpc_addr.parse()?;
    let grpc = async {
        tracing::info!(addr = %grpc_addr, "gRPC запущен");
        Server::builder()
            .add_service(EngagementServiceServer::new(service))
            .serve_with_shutdown(grpc_addr, wait_for_shutdown())
            .await
            .map_err(Box::<dyn std::error::Error>::from)
    };

    // HTTP health
    let http_addr: std::net::SocketAddr = cfg.http_addr.parse()?;
    let listener = tokio::net::TcpListener::bind(http_addr).await?;
    let app = Router::new()
        .route("/health", get(health_check))
        .route("/live", get(health_check))
        .route("/ready", get(health_check));
    let http = async {
        tracing::info!(addr = %http_addr, "HTTP health запущен");
        axum::serve(listener, app)
            .with_graceful_shutdown(wait_for_shutdown())
            .await
            .map_err(Box::<dyn std::error::Error>::from)
    };

    tokio::try_join!(grpc, http)?;
    Ok(())
}

async fn health_check() -> &'static str {
    "OK"
}

async fn wait_for_shutdown() {
    let ctrl_c = async {
        let _ = tokio::signal::ctrl_c().await;
    };
    #[cfg(unix)]
    let terminate = async {
        use tokio::signal::unix::{SignalKind, signal};
        if let Ok(mut s) = signal(SignalKind::terminate()) {
            s.recv().await;
        }
    };
    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        () = ctrl_c => {}
        () = terminate => {}
    }
}
