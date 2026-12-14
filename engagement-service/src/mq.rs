// Консьюмер RabbitMQ (lapin): приём изменений реакций от gateway.
// Продакшен-паттерн: durable-очередь, ручной ack, идемпотентная запись.
// Оценки и лайки — независимые события со своими routing keys (без action-флагов).
// Ошибка парсинга → nack без requeue (drop): повторная доставка не исправит битое сообщение.
use futures_util::StreamExt;
use lapin::{
    options::{
        BasicAckOptions, BasicConsumeOptions, BasicNackOptions, ExchangeDeclareOptions,
        QueueBindOptions, QueueDeclareOptions,
    },
    types::FieldTable,
    Channel, Connection, ConnectionProperties, ExchangeKind,
};
use serde::Deserialize;

use crate::config::{RMQ_EXCHANGE, RMQ_QUEUE, RMQ_ROUTING_KEY_LIKE, RMQ_ROUTING_KEY_RATING};
use crate::models::TARGET_TYPE_PHOTO;

/// Событие ОЦЕНКИ от gateway (rk engagement.rating.changed).
#[derive(Debug, Deserialize)]
pub struct RatingChanged {
    #[serde(rename = "targetType")]
    pub target_type: Option<String>,
    #[serde(rename = "targetId")]
    pub target_id: i64,
    #[serde(rename = "userId")]
    pub user_id: String,
    /// null = «оценку снять»
    pub rating: Option<i16>,
}

/// Событие ЛАЙКА от gateway (rk engagement.like.changed).
#[derive(Debug, Deserialize)]
pub struct LikeChanged {
    #[serde(rename = "targetType")]
    pub target_type: Option<String>,
    #[serde(rename = "targetId")]
    pub target_id: i64,
    #[serde(rename = "userId")]
    pub user_id: String,
    #[serde(rename = "isLiked")]
    pub is_liked: bool,
}

fn target_type_or_default(value: Option<String>) -> String {
    value.unwrap_or_else(|| TARGET_TYPE_PHOTO.into())
}

fn check_rating(rating: Option<i16>) -> Result<(), String> {
    if let Some(rating) = rating {
        if !(1..=5).contains(&rating) {
            return Err(format!("rating вне 1-5: {rating}"));
        }
    }

    Ok(())
}

/// Объявляет топологию (durable; идемпотентно) и начинает consume.
/// Очередь биндится на ОБА routing keys; события уходят в канал ReactionWrite —
/// запись в БД выполняет отдельный таск.
pub async fn run(
    amqp_url: &str,
    write_tx: tokio::sync::mpsc::Sender<crate::models::ReactionWrite>,
) -> Result<(), Box<dyn std::error::Error>> {
    let connection = Connection::connect(
        amqp_url,
        ConnectionProperties::default().with_connection_name("engagement-consumer".into()),
    )
    .await?;

    let channel: Channel = connection.create_channel().await?;

    channel
        .exchange_declare(
            RMQ_EXCHANGE,
            ExchangeKind::Topic,
            ExchangeDeclareOptions {
                durable: true,
                ..Default::default()
            },
            FieldTable::default(),
        )
        .await?;

    channel
        .queue_declare(
            RMQ_QUEUE,
            QueueDeclareOptions {
                durable: true,
                ..Default::default()
            },
            FieldTable::default(),
        )
        .await?;

    // Оценки и лайки — отдельные routing keys, одна очередь записи.
    for routing_key in [RMQ_ROUTING_KEY_RATING, RMQ_ROUTING_KEY_LIKE] {
        channel
            .queue_bind(
                RMQ_QUEUE,
                RMQ_EXCHANGE,
                routing_key,
                QueueBindOptions::default(),
                FieldTable::default(),
            )
            .await?;
    }

    tracing::info!(
        queue = RMQ_QUEUE,
        exchange = RMQ_EXCHANGE,
        rk_rating = RMQ_ROUTING_KEY_RATING,
        rk_like = RMQ_ROUTING_KEY_LIKE,
        "консьюмер запущен"
    );

    let mut consumer = channel
        .basic_consume(
            RMQ_QUEUE,
            "engagement-consumer",
            BasicConsumeOptions::default(),
            FieldTable::default(),
        )
        .await?;

    while let Some(delivery) = consumer.next().await {
        let delivery = delivery?;

        // Dispatch по routing key: у каждого события свой тип и обработка,
        // без общих сообщений и action-флагов.
        let routing_key = delivery.routing_key.as_str();

        let outcome = async {
            let payload =
                std::str::from_utf8(&delivery.data).map_err(|e| format!("не UTF-8: {e}"))?;

            tracing::debug!(payload, routing_key, "сообщение получено");

            match routing_key {
                x if x == RMQ_ROUTING_KEY_RATING => {
                    let changed: RatingChanged =
                        serde_json::from_str(payload).map_err(|e| format!("парсинг JSON: {e}"))?;

                    if changed.user_id.is_empty() {
                        return Err("userId обязателен".into());
                    }

                    check_rating(changed.rating)?;

                    write_tx
                        .send(crate::models::ReactionWrite::Rating(
                            crate::models::RatingWrite {
                                target_type: target_type_or_default(changed.target_type),
                                target_id: changed.target_id,
                                user_id: changed.user_id,
                                rating: changed.rating,
                            },
                        ))
                        .await
                        .map_err(|e| format!("канал записи закрыт: {e}"))?;
                }
                x if x == RMQ_ROUTING_KEY_LIKE => {
                    let changed: LikeChanged =
                        serde_json::from_str(payload).map_err(|e| format!("парсинг JSON: {e}"))?;

                    if changed.user_id.is_empty() {
                        return Err("userId обязателен".into());
                    }

                    write_tx
                        .send(crate::models::ReactionWrite::Like(
                            crate::models::LikeWrite {
                                target_type: target_type_or_default(changed.target_type),
                                target_id: changed.target_id,
                                user_id: changed.user_id,
                                is_liked: changed.is_liked,
                            },
                        ))
                        .await
                        .map_err(|e| format!("канал записи закрыт: {e}"))?;
                }
                unknown => {
                    return Err(format!("неизвестный routing key: {unknown}"));
                }
            }

            Ok::<(), String>(())
        }
        .await;

        match outcome {
            Ok(()) => {
                channel
                    .basic_ack(delivery.delivery_tag, BasicAckOptions::default())
                    .await?;
            }
            Err(e) => {
                // Битое сообщение: nack без requeue (drop) — повторная доставка не поможет.
                tracing::error!(error = %e, "nack drop: неправильное сообщение");
                channel
                    .basic_nack(
                        delivery.delivery_tag,
                        BasicNackOptions {
                            requeue: false,
                            ..Default::default()
                        },
                    )
                    .await?;
            }
        }
    }

    Ok(())
}

