// Доменные модели. sqlx маппит строки через FromRow (продакшен-подход: без ORM).
use sqlx::FromRow;

/// Тип таргета в CMS. Расширяется строковым enum'ом —
/// новые типы ('epoch_photo', 'squad_photo', ...) не требуют миграций.
pub const TARGET_TYPE_PHOTO: &str = "photo";

#[derive(Debug, FromRow)]
pub struct ReactionRow {
    pub rating: Option<i16>,
    pub is_liked: bool,
}

/// Запись оценки (индепендентно от лайка): upsert затрагивает только rating.
#[derive(Debug, Clone)]
pub struct RatingWrite {
    pub target_type: String,
    pub target_id: i64,
    pub user_id: String,
    pub rating: Option<i16>,
}

/// Запись лайка (индепендентно от оценки): upsert затрагивает только is_liked.
#[derive(Debug, Clone)]
pub struct LikeWrite {
    pub target_type: String,
    pub target_id: i64,
    pub user_id: String,
    pub is_liked: bool,
}

/// Операция записи, приходящая из RMQ (два независимых события).
#[derive(Debug, Clone)]
pub enum ReactionWrite {
    Rating(RatingWrite),
    Like(LikeWrite),
}
