use std::sync::Arc;

use contracts::engagement::v1::{RatingSummary, RatingType, TargetType, VoteType, VotesSummary};

use crate::application::{error::ApplicationResult, ports::WriteModel};
use crate::domain::rules;

#[derive(Clone)]
pub struct CommandHandlers {
    write: Arc<dyn WriteModel>,
}

impl CommandHandlers {
    pub fn new(write: Arc<dyn WriteModel>) -> Self {
        Self { write }
    }

    pub async fn set_vote(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
        vote: VoteType,
    ) -> ApplicationResult<VotesSummary> {
        rules::check_vote(kind, vote)?;
        self.write.set_vote(kind, id, user_id, vote).await
    }

    pub async fn remove_vote(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
    ) -> ApplicationResult<VotesSummary> {
        self.write.remove_vote(kind, id, user_id).await
    }

    pub async fn set_rating(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
        rating: RatingType,
    ) -> ApplicationResult<RatingSummary> {
        rules::check_rating(kind)?;
        self.write.set_rating(kind, id, user_id, rating).await
    }

    pub async fn remove_rating(
        &self,
        kind: TargetType,
        id: &str,
        user_id: &str,
    ) -> ApplicationResult<RatingSummary> {
        self.write.remove_rating(kind, id, user_id).await
    }
}
