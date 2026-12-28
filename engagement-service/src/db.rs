use sqlx::{
    Postgres,
    migrate::MigrateDatabase,
    postgres::{PgPool, PgPoolOptions},
};
pub async fn init(database_url: &str) -> Result<PgPool, sqlx::Error> {
    if !Postgres::database_exists(database_url).await? {
        Postgres::create_database(database_url).await?;
        tracing::info!("база данных создана");
    }
    let pool = PgPoolOptions::new()
        .max_connections(16)
        .acquire_timeout(std::time::Duration::from_secs(5))
        .connect(database_url)
        .await?;

    // Миграции применяются идемпотентно при каждом старте.
    sqlx::migrate!("./migrations").run(&pool).await?;

    tracing::info!("миграции применены, пул Postgres готов");
    Ok(pool)
}
