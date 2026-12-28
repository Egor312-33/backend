use async_trait::async_trait;
use sqlx::{PgPool, Row};

use contracts::engagement::v1::{RatingSummary, RatingType, TargetType, VoteType, VotesSummary};

use crate::application::{
    error::{ApplicationError, ApplicationResult},
    ports::{ReadModel, WriteModel},
};

fn db_err(e: sqlx::Error) -> ApplicationError {
    match e {
        sqlx::Error::PoolTimedOut | sqlx::Error::Io(_) => {
            ApplicationError::Unavailable(e.to_string())
        }
        _ => ApplicationError::Internal(e.to_string()),
    }
}

fn db_label(proto_name: &str, prefix: &str) -> String {
    proto_name
        .strip_prefix(prefix)
        .unwrap_or(proto_name)
        .to_ascii_lowercase()
}

fn vote_from_db(value: Option<String>) -> ApplicationResult<Option<i32>> {
    value
        .map(|v| {
            VoteType::from_str_name(&format!("VOTE_TYPE_{}", v.to_ascii_uppercase()))
                .map(|t| t as i32)
                .ok_or_else(|| {
                    ApplicationError::Internal(format!("неизвестный vote_type в БД: {v}"))
                })
        })
        .transpose()
}

#[derive(Clone)]
pub struct PgReadModel {
    pool: PgPool,
}

impl PgReadModel {
    #[must_use]
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

#[async_trait]
impl ReadModel for PgReadModel {
    async fn votes(
        &self,
        target_type: TargetType,
        target_id: &str,
        user_id: Option<&str>,
    ) -> ApplicationResult<VotesSummary> {
        let kind_db: &str = &db_label(target_type.as_str_name(), "TARGET_TYPE_");

        let row = sqlx::query(
            "SELECT likes_count, dislikes_count \
             FROM engagement_counters \
             WHERE target_type = $1::engagement_target_type AND target_id = $2",
        )
        .bind(kind_db)
        .bind(target_id)
        .fetch_optional(&self.pool)
        .await
        .map_err(db_err)?;

        let (likes_count, dislikes_count) = match row {
            Some(row) => (
                row.get::<i64, _>("likes_count"),
                row.get::<i64, _>("dislikes_count"),
            ),
            None => (0, 0),
        };

        let my_vote = match user_id {
            Some(user_id) => {
                let value: Option<String> = sqlx::query_scalar(
                    "SELECT vote_type::text \
                     FROM engagement_votes \
                     WHERE target_type = $1::engagement_target_type \
                       AND target_id = $2 \
                       AND user_id = $3",
                )
                .bind(kind_db)
                .bind(target_id)
                .bind(user_id)
                .fetch_optional(&self.pool)
                .await
                .map_err(db_err)?;

                value
                    .map(|v| {
                        VoteType::from_str_name(&format!("VOTE_TYPE_{}", v.to_ascii_uppercase()))
                            .map(|t| t as i32)
                            .ok_or_else(|| {
                                ApplicationError::Internal(format!(
                                    "неизвестный vote_type в БД: {v}"
                                ))
                            })
                    })
                    .transpose()?
            }
            None => None,
        };

        Ok(VotesSummary {
            likes_count,
            dislikes_count,
            my_vote,
        })
    }

    async fn rating(
        &self,
        target_type: TargetType,
        target_id: &str,
        user_id: Option<&str>,
    ) -> ApplicationResult<RatingSummary> {
        let kind_db: &str = &db_label(target_type.as_str_name(), "TARGET_TYPE_");

        let row = sqlx::query(
            "SELECT poor_count, normal_count, good_count, excellent_count \
             FROM engagement_counters \
             WHERE target_type = $1::engagement_target_type AND target_id = $2",
        )
        .bind(kind_db)
        .bind(target_id)
        .fetch_optional(&self.pool)
        .await
        .map_err(db_err)?;

        let (poor_count, normal_count, good_count, excellent_count) = match row {
            Some(row) => (
                row.get::<i64, _>("poor_count"),
                row.get::<i64, _>("normal_count"),
                row.get::<i64, _>("good_count"),
                row.get::<i64, _>("excellent_count"),
            ),
            None => (0, 0, 0, 0),
        };

        let my_rating = match user_id {
            Some(user_id) => {
                let value: Option<String> = sqlx::query_scalar(
                    "SELECT reaction_type::text \
                     FROM engagement_ratings \
                     WHERE target_type = $1::engagement_target_type \
                       AND target_id = $2 \
                       AND user_id = $3",
                )
                .bind(kind_db)
                .bind(target_id)
                .bind(user_id)
                .fetch_optional(&self.pool)
                .await
                .map_err(db_err)?;

                value
                    .map(|v| {
                        RatingType::from_str_name(&format!(
                            "RATING_TYPE_{}",
                            v.to_ascii_uppercase()
                        ))
                        .map(|t| t as i32)
                        .ok_or_else(|| {
                            ApplicationError::Internal(format!(
                                "неизвестный reaction_type в БД: {v}"
                            ))
                        })
                    })
                    .transpose()?
            }
            None => None,
        };

        Ok(RatingSummary {
            poor_count,
            normal_count,
            good_count,
            excellent_count,
            my_rating,
        })
    }

    async fn batch_votes(
        &self,
        target_type: TargetType,
        target_ids: &[String],
        user_id: Option<&str>,
    ) -> ApplicationResult<Vec<(String, VotesSummary)>> {
        let kind_db: &str = &db_label(target_type.as_str_name(), "TARGET_TYPE_");

        let rows = sqlx::query(
            "SELECT ids.id AS target_id, \
                COALESCE(c.likes_count, 0) AS likes_count, \
                COALESCE(c.dislikes_count, 0) AS dislikes_count, \
                v.vote_type::text AS my_vote \
         FROM unnest($2::text[]) AS ids(id) \
         LEFT JOIN engagement_counters c \
           ON c.target_type = $1::engagement_target_type AND c.target_id = ids.id \
         LEFT JOIN engagement_votes v \
           ON v.target_type = $1::engagement_target_type AND v.target_id = ids.id \
          AND v.user_id = $3",
        )
        .bind(kind_db)
        .bind(target_ids)
        .bind(user_id)
        .fetch_all(&self.pool)
        .await
        .map_err(db_err)?;

        rows.into_iter()
            .map(|row| {
                let votes = VotesSummary {
                    likes_count: row.get("likes_count"),
                    dislikes_count: row.get("dislikes_count"),
                    my_vote: vote_from_db(row.get("my_vote"))?,
                };
                Ok((row.get("target_id"), votes))
            })
            .collect()
    }
}

#[derive(Clone)]
pub struct PgWriteModel {
    pool: PgPool,
}

impl PgWriteModel {
    #[must_use]
    pub fn new(pool: PgPool) -> Self {
        Self { pool }
    }
}

#[async_trait]
impl WriteModel for PgWriteModel {
    async fn set_vote(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
        vote: VoteType,
    ) -> ApplicationResult<VotesSummary> {
        let kind_db: &str = &db_label(kind.as_str_name(), "TARGET_TYPE_");
        let vote_db: &str = &db_label(vote.as_str_name(), "VOTE_TYPE_");

        let mut tx = self.pool.begin().await.map_err(db_err)?;

        sqlx::query(
            "INSERT INTO engagement_counters (target_type, target_id) \
             VALUES ($1::engagement_target_type, $2) \
             ON CONFLICT DO NOTHING",
        )
        .bind(kind_db)
        .bind(id)
        .execute(&mut *tx)
        .await
        .map_err(db_err)?;

        let counter_row = sqlx::query(
            "SELECT likes_count, dislikes_count \
             FROM engagement_counters \
             WHERE target_type = $1::engagement_target_type AND target_id = $2 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .fetch_one(&mut *tx)
        .await
        .map_err(db_err)?;

        let old: Option<String> = sqlx::query_scalar(
            "SELECT vote_type::text \
             FROM engagement_votes \
             WHERE target_type = $1::engagement_target_type \
               AND target_id = $2 \
               AND user_id = $3 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(db_err)?;

        let (like_delta, dislike_delta): (i64, i64) = match (old.as_deref(), vote_db) {
            (Some("like"), "like") | (Some("dislike"), "dislike") => (0, 0),
            (Some("like"), "dislike") => (-1, 1),
            (Some("dislike"), "like") => (1, -1),
            (None, "like") => (1, 0),
            (None, "dislike") => (0, 1),
            _ => (0, 0),
        };

        if old.as_deref() != Some(vote_db) {
            sqlx::query(
                "INSERT INTO engagement_votes \
                    (id, target_type, target_id, user_id, vote_type) \
                 VALUES \
                    (md5(random()::text || clock_timestamp()::text), \
                     $1::engagement_target_type, $2, $3, $4::engagement_vote_type) \
                 ON CONFLICT (target_type, target_id, user_id) \
                 DO UPDATE SET \
                    vote_type = EXCLUDED.vote_type, \
                    updated_at = NOW()",
            )
            .bind(kind_db)
            .bind(id)
            .bind(user_id)
            .bind(vote_db)
            .execute(&mut *tx)
            .await
            .map_err(db_err)?;

            let updated = sqlx::query(
                "UPDATE engagement_counters \
                 SET likes_count = likes_count + $3, \
                     dislikes_count = dislikes_count + $4, \
                     updated_at = NOW() \
                 WHERE target_type = $1::engagement_target_type AND target_id = $2 \
                 RETURNING likes_count, dislikes_count",
            )
            .bind(kind_db)
            .bind(id)
            .bind(like_delta)
            .bind(dislike_delta)
            .fetch_one(&mut *tx)
            .await
            .map_err(db_err)?;

            tx.commit().await.map_err(db_err)?;

            Ok(VotesSummary {
                likes_count: updated.get("likes_count"),
                dislikes_count: updated.get("dislikes_count"),
                my_vote: Some(vote as i32),
            })
        } else {
            tx.commit().await.map_err(db_err)?;

            Ok(VotesSummary {
                likes_count: counter_row.get("likes_count"),
                dislikes_count: counter_row.get("dislikes_count"),
                my_vote: Some(vote as i32),
            })
        }
    }

    async fn remove_vote(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
    ) -> ApplicationResult<VotesSummary> {
        let kind_db: &str = &db_label(kind.as_str_name(), "TARGET_TYPE_");

        let mut tx = self.pool.begin().await.map_err(db_err)?;

        sqlx::query(
            "INSERT INTO engagement_counters (target_type, target_id) \
             VALUES ($1::engagement_target_type, $2) \
             ON CONFLICT DO NOTHING",
        )
        .bind(kind_db)
        .bind(id)
        .execute(&mut *tx)
        .await
        .map_err(db_err)?;

        let counter_row = sqlx::query(
            "SELECT likes_count, dislikes_count \
             FROM engagement_counters \
             WHERE target_type = $1::engagement_target_type AND target_id = $2 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .fetch_one(&mut *tx)
        .await
        .map_err(db_err)?;

        let old: Option<String> = sqlx::query_scalar(
            "SELECT vote_type::text \
             FROM engagement_votes \
             WHERE target_type = $1::engagement_target_type \
               AND target_id = $2 \
               AND user_id = $3 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(db_err)?;

        let (like_delta, dislike_delta): (i64, i64) = match old.as_deref() {
            Some("like") => (-1, 0),
            Some("dislike") => (0, -1),
            _ => (0, 0),
        };

        if old.is_some() {
            sqlx::query(
                "DELETE FROM engagement_votes \
                 WHERE target_type = $1::engagement_target_type \
                   AND target_id = $2 \
                   AND user_id = $3",
            )
            .bind(kind_db)
            .bind(id)
            .bind(user_id)
            .execute(&mut *tx)
            .await
            .map_err(db_err)?;

            let updated = sqlx::query(
                "UPDATE engagement_counters \
                 SET likes_count = likes_count + $3, \
                     dislikes_count = dislikes_count + $4, \
                     updated_at = NOW() \
                 WHERE target_type = $1::engagement_target_type AND target_id = $2 \
                 RETURNING likes_count, dislikes_count",
            )
            .bind(kind_db)
            .bind(id)
            .bind(like_delta)
            .bind(dislike_delta)
            .fetch_one(&mut *tx)
            .await
            .map_err(db_err)?;

            tx.commit().await.map_err(db_err)?;

            Ok(VotesSummary {
                likes_count: updated.get("likes_count"),
                dislikes_count: updated.get("dislikes_count"),
                my_vote: None,
            })
        } else {
            tx.commit().await.map_err(db_err)?;

            Ok(VotesSummary {
                likes_count: counter_row.get("likes_count"),
                dislikes_count: counter_row.get("dislikes_count"),
                my_vote: None,
            })
        }
    }

    async fn set_rating(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
        rating: RatingType,
    ) -> ApplicationResult<RatingSummary> {
        let kind_db: &str = &db_label(kind.as_str_name(), "TARGET_TYPE_");
        let rating_db: &str = &db_label(rating.as_str_name(), "RATING_TYPE_");

        let mut tx = self.pool.begin().await.map_err(db_err)?;

        sqlx::query(
            "INSERT INTO engagement_counters (target_type, target_id) \
             VALUES ($1::engagement_target_type, $2) \
             ON CONFLICT DO NOTHING",
        )
        .bind(kind_db)
        .bind(id)
        .execute(&mut *tx)
        .await
        .map_err(db_err)?;

        let counter_row = sqlx::query(
            "SELECT poor_count, normal_count, good_count, excellent_count \
             FROM engagement_counters \
             WHERE target_type = $1::engagement_target_type AND target_id = $2 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .fetch_one(&mut *tx)
        .await
        .map_err(db_err)?;

        let old: Option<String> = sqlx::query_scalar(
            "SELECT reaction_type::text \
             FROM engagement_ratings \
             WHERE target_type = $1::engagement_target_type \
               AND target_id = $2 \
               AND user_id = $3 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(db_err)?;

        let mut deltas = [0_i64; 4]; // poor, normal, good, excellent

        if let Some(old) = old.as_deref() {
            match old {
                "poor" => deltas[0] -= 1,
                "normal" => deltas[1] -= 1,
                "good" => deltas[2] -= 1,
                "excellent" => deltas[3] -= 1,
                _ => {}
            }
        }

        match rating_db {
            "poor" => deltas[0] += 1,
            "normal" => deltas[1] += 1,
            "good" => deltas[2] += 1,
            "excellent" => deltas[3] += 1,
            _ => {}
        }

        if old.as_deref() != Some(rating_db) {
            sqlx::query(
                "INSERT INTO engagement_ratings \
                    (id, target_type, target_id, user_id, reaction_type) \
                 VALUES \
                    (md5(random()::text || clock_timestamp()::text), \
                     $1::engagement_target_type, $2, $3, $4::engagement_reaction_type) \
                 ON CONFLICT (target_type, target_id, user_id) \
                 DO UPDATE SET \
                    reaction_type = EXCLUDED.reaction_type, \
                    updated_at = NOW()",
            )
            .bind(kind_db)
            .bind(id)
            .bind(user_id)
            .bind(rating_db)
            .execute(&mut *tx)
            .await
            .map_err(db_err)?;

            let updated = sqlx::query(
                "UPDATE engagement_counters \
                 SET poor_count = poor_count + $3, \
                     normal_count = normal_count + $4, \
                     good_count = good_count + $5, \
                     excellent_count = excellent_count + $6, \
                     updated_at = NOW() \
                 WHERE target_type = $1::engagement_target_type AND target_id = $2 \
                 RETURNING poor_count, normal_count, good_count, excellent_count",
            )
            .bind(kind_db)
            .bind(id)
            .bind(deltas[0])
            .bind(deltas[1])
            .bind(deltas[2])
            .bind(deltas[3])
            .fetch_one(&mut *tx)
            .await
            .map_err(db_err)?;

            tx.commit().await.map_err(db_err)?;

            Ok(RatingSummary {
                poor_count: updated.get("poor_count"),
                normal_count: updated.get("normal_count"),
                good_count: updated.get("good_count"),
                excellent_count: updated.get("excellent_count"),
                my_rating: Some(rating as i32),
            })
        } else {
            tx.commit().await.map_err(db_err)?;

            Ok(RatingSummary {
                poor_count: counter_row.get("poor_count"),
                normal_count: counter_row.get("normal_count"),
                good_count: counter_row.get("good_count"),
                excellent_count: counter_row.get("excellent_count"),
                my_rating: Some(rating as i32),
            })
        }
    }

    async fn remove_rating(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
    ) -> ApplicationResult<RatingSummary> {
        let kind_db: &str = &db_label(kind.as_str_name(), "TARGET_TYPE_");

        let mut tx = self.pool.begin().await.map_err(db_err)?;

        sqlx::query(
            "INSERT INTO engagement_counters (target_type, target_id) \
             VALUES ($1::engagement_target_type, $2) \
             ON CONFLICT DO NOTHING",
        )
        .bind(kind_db)
        .bind(id)
        .execute(&mut *tx)
        .await
        .map_err(db_err)?;

        let counter_row = sqlx::query(
            "SELECT poor_count, normal_count, good_count, excellent_count \
             FROM engagement_counters \
             WHERE target_type = $1::engagement_target_type AND target_id = $2 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .fetch_one(&mut *tx)
        .await
        .map_err(db_err)?;

        let old: Option<String> = sqlx::query_scalar(
            "SELECT reaction_type::text \
             FROM engagement_ratings \
             WHERE target_type = $1::engagement_target_type \
               AND target_id = $2 \
               AND user_id = $3 \
             FOR UPDATE",
        )
        .bind(kind_db)
        .bind(id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await
        .map_err(db_err)?;

        let mut deltas = [0_i64; 4];

        if let Some(old) = old.as_deref() {
            match old {
                "poor" => deltas[0] -= 1,
                "normal" => deltas[1] -= 1,
                "good" => deltas[2] -= 1,
                "excellent" => deltas[3] -= 1,
                _ => {}
            }
        }

        if old.is_some() {
            sqlx::query(
                "DELETE FROM engagement_ratings \
                 WHERE target_type = $1::engagement_target_type \
                   AND target_id = $2 \
                   AND user_id = $3",
            )
            .bind(kind_db)
            .bind(id)
            .bind(user_id)
            .execute(&mut *tx)
            .await
            .map_err(db_err)?;

            let updated = sqlx::query(
                "UPDATE engagement_counters \
                 SET poor_count = poor_count + $3, \
                     normal_count = normal_count + $4, \
                     good_count = good_count + $5, \
                     excellent_count = excellent_count + $6, \
                     updated_at = NOW() \
                 WHERE target_type = $1::engagement_target_type AND target_id = $2 \
                 RETURNING poor_count, normal_count, good_count, excellent_count",
            )
            .bind(kind_db)
            .bind(id)
            .bind(deltas[0])
            .bind(deltas[1])
            .bind(deltas[2])
            .bind(deltas[3])
            .fetch_one(&mut *tx)
            .await
            .map_err(db_err)?;

            tx.commit().await.map_err(db_err)?;

            Ok(RatingSummary {
                poor_count: updated.get("poor_count"),
                normal_count: updated.get("normal_count"),
                good_count: updated.get("good_count"),
                excellent_count: updated.get("excellent_count"),
                my_rating: None,
            })
        } else {
            tx.commit().await.map_err(db_err)?;

            Ok(RatingSummary {
                poor_count: counter_row.get("poor_count"),
                normal_count: counter_row.get("normal_count"),
                good_count: counter_row.get("good_count"),
                excellent_count: counter_row.get("excellent_count"),
                my_rating: None,
            })
        }
    }
}
