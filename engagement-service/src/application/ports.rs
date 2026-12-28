use async_trait::async_trait;
use contracts::engagement::v1::{RatingSummary, RatingType, TargetType, VoteType, VotesSummary};

use crate::application::error::ApplicationResult;

#[async_trait]
pub trait ReadModel: Send + Sync {
    async fn votes(
        &self,
        target_type: TargetType,
        target_id: &str,
        user_id: Option<&str>,
    ) -> ApplicationResult<VotesSummary>;

    async fn rating(
        &self,
        target_type: TargetType,
        target_id: &str,
        user_id: Option<&str>,
    ) -> ApplicationResult<RatingSummary>;

    async fn batch_votes(
        &self,
        target_type: TargetType,
        target_ids: &[String],
        user_id: Option<&str>,
    ) -> ApplicationResult<Vec<(String, VotesSummary)>>;
}

#[async_trait]
pub trait WriteModel: Send + Sync {
    async fn set_vote(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
        vote: VoteType,
    ) -> ApplicationResult<VotesSummary>;

    async fn remove_vote(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
    ) -> ApplicationResult<VotesSummary>;

    async fn set_rating(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
        rating: RatingType,
    ) -> ApplicationResult<RatingSummary>;

    async fn remove_rating(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
    ) -> ApplicationResult<RatingSummary>;
}
