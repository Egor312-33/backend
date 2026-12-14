// Репозиторий реакций. sqlx runtime-запросы с типизированными биндингами
// (продакшен-подход: контроль типов на уровне запросов, без ORM и codegen-хаков).
use sqlx::PgPool;

use crate::error::{AppError, AppResult};
use crate::models::{LikeWrite, RatingWrite, ReactionRow};

pub struct ReactionsRepo {
    pool: PgPool,
}

impl ReactionsRepo {
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }

    fn validate_target(target_type: &str, target_id: i64) -> AppResult<()> {
        if target_type.is_empty() || target_id <= 0 {
            return Err(AppError::InvalidTarget(format!(
                "target_type='{target_type}', target_id={target_id}"
            )));
        }

        Ok(())
    }

    /// Идемпотентная запись ОЦЕНКИ (RMQ at-least-once → ON CONFLICT).
    /// Затрагивает только rating: лайк пользователя не трогаем (независимые данные).
    pub async fn upsert_rating(&self, write: &RatingWrite) -> AppResult<()> {
        Self::validate_target(&write.target_type, write.target_id)?;

        sqlx::query(
            r#"
            INSERT INTO engagement_reactions (target_type, target_id, user_id, rating)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (target_type, target_id, user_id) DO UPDATE
            SET rating     = EXCLUDED.rating,
                updated_at = NOW()
            "#,
        )
        .bind(&write.target_type)
        .bind(write.target_id)
        .bind(&write.user_id)
        .bind(write.rating)
        .execute(&self.pool)
        .await
        .map_err(AppError::Database)?;

        Ok(())
    }

    /// Идемпотентная запись ЛАЙКА. Затрагивает только is_liked: оценка не трогаем.
    pub async fn upsert_like(&self, write: &LikeWrite) -> AppResult<()> {
        Self::validate_target(&write.target_type, write.target_id)?;

        sqlx::query(
            r#"
            INSERT INTO engagement_reactions (target_type, target_id, user_id, is_liked)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (target_type, target_id, user_id) DO UPDATE
            SET is_liked   = EXCLUDED.is_liked,
                updated_at = NOW()
            "#,
        )
        .bind(&write.target_type)
        .bind(write.target_id)
        .bind(&write.user_id)
        .bind(write.is_liked)
        .execute(&self.pool)
        .await
        .map_err(AppError::Database)?;

        Ok(())
    }

    /// Агрегаты рейтинга одним запросом: (count, avg).
    async fn rating_aggregates(&self, target_type: &str, target_id: i64) -> AppResult<(i64, f64)> {
        let row = sqlx::query_as::<_, (i64, f64)>(
            r#"
            SELECT
                COUNT(*) FILTER (WHERE rating IS NOT NULL)::BIGINT,
                COALESCE(AVG(rating), 0)::FLOAT8
            FROM engagement_reactions
            WHERE target_type = $1 AND target_id = $2
            "#,
        )
        .bind(target_type)
        .bind(target_id)
        .fetch_one(&self.pool)
        .await
        .map_err(AppError::Database)?;

        Ok(row)
    }

    /// Агрегат лайков: count.
    async fn likes_count(&self, target_type: &str, target_id: i64) -> AppResult<i64> {
        let row: (i64,) = sqlx::query_as(
            r#"
            SELECT COUNT(*) FILTER (WHERE is_liked)::BIGINT
            FROM engagement_reactions
            WHERE target_type = $1 AND target_id = $2
            "#,
        )
        .bind(target_type)
        .bind(target_id)
        .fetch_one(&self.pool)
        .await
        .map_err(AppError::Database)?;

        Ok(row.0)
    }

    /// Моя реакция (по user_id из auth/users-service).
    async fn my_reaction(
        &self,
        target_type: &str,
        target_id: i64,
        user_id: &str,
    ) -> AppResult<Option<ReactionRow>> {
        let row = sqlx::query_as::<_, ReactionRow>(
            r#"
            SELECT rating, is_liked
            FROM engagement_reactions
            WHERE target_type = $1 AND target_id = $2 AND user_id = $3
            "#,
        )
        .bind(target_type)
        .bind(target_id)
        .bind(user_id)
        .fetch_optional(&self.pool)
        .await
        .map_err(AppError::Database)?;

        Ok(row)
    }

    /// Чтение рейтинга для gRPC: (count, avg, my_rating).
    pub async fn photo_rating(
        &self,
        target_type: &str,
        target_id: i64,
        user_id: Option<&str>,
    ) -> AppResult<(i64, f64, Option<i32>)> {
        Self::validate_target(target_type, target_id)?;

        let (rating_count, rating_avg) = self.rating_aggregates(target_type, target_id).await?;

        let my_rating = match user_id.filter(|id| !id.is_empty()) {
            Some(uid) => match self.my_reaction(target_type, target_id, uid).await? {
                Some(row) => row.rating.map(|r| r as i32),
                None => None,
            },
            None => None,
        };

        Ok((rating_count, rating_avg, my_rating))
    }

    /// Чтение лайков для gRPC: (count, my_liked).
    pub async fn photo_likes(
        &self,
        target_type: &str,
        target_id: i64,
        user_id: Option<&str>,
    ) -> AppResult<(i64, bool)> {
        Self::validate_target(target_type, target_id)?;

        let likes_count = self.likes_count(target_type, target_id).await?;

        let my_liked = match user_id.filter(|id| !id.is_empty()) {
            Some(uid) => match self.my_reaction(target_type, target_id, uid).await? {
                Some(row) => row.is_liked,
                None => false,
            },
            None => false,
        };

        Ok((likes_count, my_liked))
    }
}
