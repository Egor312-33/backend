use crate::application::{commands::CommandHandlers, queries::QueryHandlers};
use contracts::engagement::v1::{
    BatchGetVotesRequest, BatchGetVotesResponse, GetRatingRequest, GetRatingResponse,
    GetVotesRequest, GetVotesResponse, RatingType, RemoveRatingRequest, RemoveRatingResponse,
    RemoveVoteRequest, RemoveVoteResponse, SetRatingRequest, SetRatingResponse, SetVoteRequest,
    SetVoteResponse, Target, TargetType, TargetVotes, VoteType,
    engagement_service_server::EngagementService as EngagementApi,
};
use tonic::{Request, Response, Status};

use super::error::to_status;

const MAX_BATCH_SIZE: usize = 1000;
pub struct EngagementGrpc {
    commands: CommandHandlers,
    queries: QueryHandlers,
}

impl EngagementGrpc {
    #[must_use]
    pub fn new(commands: CommandHandlers, queries: QueryHandlers) -> Self {
        Self { commands, queries }
    }
}

fn parse_target(target: Option<Target>) -> Result<(TargetType, String), Status> {
    let target = target.ok_or_else(|| Status::invalid_argument("target обязателен"))?;
    let kind = parse_target_type(target.r#type)?;
    if target.id.is_empty() {
        return Err(Status::invalid_argument("target.id обязателен"));
    }
    Ok((kind, target.id))
}

fn require_user_id(user_id: &str) -> Result<&str, Status> {
    if user_id.is_empty() {
        return Err(Status::invalid_argument("user_id обязателен"));
    }
    Ok(user_id)
}

fn parse_vote(value: i32) -> Result<VoteType, Status> {
    match VoteType::try_from(value) {
        Ok(VoteType::Unspecified) | Err(_) => Err(Status::invalid_argument("vote не указан")),
        Ok(vote) => Ok(vote),
    }
}

fn parse_rating(value: i32) -> Result<RatingType, Status> {
    match RatingType::try_from(value) {
        Ok(RatingType::Unspecified) | Err(_) => Err(Status::invalid_argument("rating не указан")),
        Ok(rating) => Ok(rating),
    }
}

fn parse_target_type(value: i32) -> Result<TargetType, Status> {
    match TargetType::try_from(value) {
        Ok(TargetType::Unspecified) | Err(_) => Err(Status::invalid_argument(
            "target.type не указан или неизвестен",
        )),
        Ok(kind) => Ok(kind),
    }
}

#[tonic::async_trait]
impl EngagementApi for EngagementGrpc {
    async fn get_votes(
        &self,
        request: Request<GetVotesRequest>,
    ) -> Result<Response<GetVotesResponse>, Status> {
        let req = request.into_inner();
        let (kind, id) = parse_target(req.target)?;
        let user_id = req.user_id.as_deref().filter(|v| !v.is_empty());
        let votes = self
            .queries
            .get_votes(kind, &id, user_id)
            .await
            .map_err(to_status)?;
        Ok(Response::new(GetVotesResponse { votes: Some(votes) }))
    }

    async fn get_rating(
        &self,
        request: Request<GetRatingRequest>,
    ) -> Result<Response<GetRatingResponse>, Status> {
        let req = request.into_inner();
        let (kind, id) = parse_target(req.target)?;
        let user_id = req.user_id.as_deref().filter(|v| !v.is_empty());
        let rating = self
            .queries
            .get_rating(kind, &id, user_id)
            .await
            .map_err(to_status)?;
        Ok(Response::new(GetRatingResponse {
            rating: Some(rating),
        }))
    }

    async fn set_vote(
        &self,
        request: Request<SetVoteRequest>,
    ) -> Result<Response<SetVoteResponse>, Status> {
        let req = request.into_inner();
        let (kind, id) = parse_target(req.target)?;
        let user_id = require_user_id(&req.user_id)?;
        let vote = parse_vote(req.vote)?;
        let votes = self
            .commands
            .set_vote(kind, &id, user_id, vote)
            .await
            .map_err(to_status)?;
        Ok(Response::new(SetVoteResponse { votes: Some(votes) }))
    }

    async fn remove_vote(
        &self,
        request: Request<RemoveVoteRequest>,
    ) -> Result<Response<RemoveVoteResponse>, Status> {
        let req = request.into_inner();
        let (kind, id) = parse_target(req.target)?;
        let user_id = require_user_id(&req.user_id)?;
        let votes = self
            .commands
            .remove_vote(kind, &id, user_id)
            .await
            .map_err(to_status)?;
        Ok(Response::new(RemoveVoteResponse { votes: Some(votes) }))
    }

    async fn set_rating(
        &self,
        request: Request<SetRatingRequest>,
    ) -> Result<Response<SetRatingResponse>, Status> {
        let req = request.into_inner();
        let (kind, id) = parse_target(req.target)?;
        let user_id = require_user_id(&req.user_id)?;
        let value = parse_rating(req.rating)?;
        let rating = self
            .commands
            .set_rating(kind, &id, user_id, value)
            .await
            .map_err(to_status)?;
        Ok(Response::new(SetRatingResponse {
            rating: Some(rating),
        }))
    }

    async fn remove_rating(
        &self,
        request: Request<RemoveRatingRequest>,
    ) -> Result<Response<RemoveRatingResponse>, Status> {
        let req = request.into_inner();
        let (kind, id) = parse_target(req.target)?;
        let user_id = require_user_id(&req.user_id)?;
        let rating = self
            .commands
            .remove_rating(kind, &id, user_id)
            .await
            .map_err(to_status)?;
        Ok(Response::new(RemoveRatingResponse {
            rating: Some(rating),
        }))
    }

    async fn batch_get_votes(
        &self,
        request: Request<BatchGetVotesRequest>,
    ) -> Result<Response<BatchGetVotesResponse>, Status> {
        let req = request.into_inner();
        let kind = parse_target_type(req.target_type)?;

        let mut ids = req.target_ids;
        if ids.len() > MAX_BATCH_SIZE {
            return Err(Status::invalid_argument(
                "не больше 1000 target_ids за запрос",
            ));
        }
        if ids.iter().any(|id| id.is_empty()) {
            return Err(Status::invalid_argument(
                "target_ids не должны быть пустыми",
            ));
        }
        ids.sort_unstable();
        ids.dedup();

        if ids.is_empty() {
            return Ok(Response::new(BatchGetVotesResponse { items: Vec::new() }));
        }

        let user_id = req.user_id.as_deref().filter(|v| !v.is_empty());

        let items = self
            .queries
            .batch_get_votes(kind, &ids, user_id)
            .await
            .map_err(to_status)?
            .into_iter()
            .map(|(target_id, votes)| TargetVotes {
                target_id,
                votes: Some(votes),
            })
            .collect();

        Ok(Response::new(BatchGetVotesResponse { items }))
    }
}
