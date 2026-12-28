use contracts::engagement::v1::{TargetType, VoteType};

use super::error::DomainError;

pub fn check_vote(kind: TargetType, vote: VoteType) -> Result<(), DomainError> {
    let dislike_allowed = matches!(kind, TargetType::Video | TargetType::Comment);
    if vote == VoteType::Dislike && !dislike_allowed {
        return Err(DomainError::DislikeNotAllowed);
    }
    Ok(())
}

pub fn check_rating(kind: TargetType) -> Result<(), DomainError> {
    if kind == TargetType::Comment {
        return Err(DomainError::RatingNotAllowed);
    }
    Ok(())
}
