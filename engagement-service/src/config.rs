// Типизированная конфигурация из окружения (продакшен-стандарт: валидация на старте).
use std::env;

#[derive(Debug, Clone)]
pub struct Config {
    pub database_url: String,
    pub amqp_url: String,
    pub grpc_addr: String,
    pub http_addr: String,
}

impl Config {
    /// Паникуем на старте, если конфигурация неполная (fail-fast, продакшен-стандарт).
    pub fn from_env() -> Self {
        Self {
            database_url: env::var("DATABASE_URL").expect("DATABASE_URL не задан"),
            amqp_url: env::var("AMQP_URL").expect("AMQP_URL не задан"),
            grpc_addr: env::var("GRPC_ADDR").unwrap_or_else(|_| "0.0.0.0:50057".into()),
            http_addr: env::var("HTTP_ADDR").unwrap_or_else(|_| "0.0.0.0:4001".into()),
        }
    }
}

/// Топология RMQ (имена вынесены, чтобы gateway и consumer не разошлись).
pub const RMQ_EXCHANGE: &str = "engagement.events";
/// Оценки и лайки — независимые события (без флагов action).
pub const RMQ_ROUTING_KEY_RATING: &str = "engagement.rating.changed";
pub const RMQ_ROUTING_KEY_LIKE: &str = "engagement.like.changed";
pub const RMQ_QUEUE: &str = "engagement.reactions.write";
