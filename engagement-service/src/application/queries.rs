use crate::application::error::ApplicationResult;
use crate::application::ports::ReadModel;
use contracts::engagement::v1::{RatingSummary, TargetType, VotesSummary};
use std::sync::Arc;

#[derive(Clone)]
pub struct QueryHandlers {
    read: Arc<dyn ReadModel>,
}

impl QueryHandlers {
    pub fn new(read: Arc<dyn ReadModel>) -> Self {
        Self { read }
    }

    pub async fn get_votes(
        &self,
        target_type: TargetType,
        target_id: &str,
        user_id: Option<&str>,
    ) -> ApplicationResult<VotesSummary> {
        self.read.votes(target_type, target_id, user_id).await
    }

    pub async fn get_rating(
        &self,
        target_type: TargetType,
        target_id: &str,
        user_id: Option<&str>,
    ) -> ApplicationResult<RatingSummary> {
        self.read.rating(target_type, target_id, user_id).await
    }

    pub async fn batch_get_votes(
        &self,
        target_type: TargetType,
        target_ids: &[String],
        user_id: Option<&str>,
    ) -> ApplicationResult<Vec<(String, VotesSummary)>> {
        self.read
            .batch_votes(target_type, target_ids, user_id)
            .await
    }
}
