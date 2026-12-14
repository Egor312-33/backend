// Пул соединений Postgres + автоматические миграции при старте (продакшен-стандарт sqlx).
use sqlx::postgres::{PgPool, PgPoolOptions};

use crate::error::{AppError, AppResult};

pub async fn init(database_url: &str) -> AppResult<PgPool> {
    let pool = PgPoolOptions::new()
        .max_connections(16)
        .acquire_timeout(std::time::Duration::from_secs(5))
        .connect(database_url)
        .await
        .map_err(|e| AppError::Database(e))?;

    // Миграции применяются идемпотентно при каждом старте.
    sqlx::migrate!("./migrations")
        .run(&pool)
        .await
        .map_err(|e| AppError::Database(e.into()))?;

    tracing::info!("миграции применены, пул Postgres готов");
    Ok(pool)
}
