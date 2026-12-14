use application::engagement::EngagementService;
use contracts::engagement::v1::{
    engagement_service_server::EngagementService as EngagementApi, GetPhotoLikesRequest,
    GetPhotoLikesResponse, GetPhotoRatingRequest, GetPhotoRatingResponse,
};
use tonic::{Request, Response, Status};

use super::error::to_status;

pub struct EngagementGrpc {
    service: EngagementService,
}

impl EngagementGrpc {
    #[must_use]
    pub fn new(service: EngagementService) -> Self {
        Self { service }
    }
}
fn parse_target_id(id: i64) -> Result<i64, Status> {
    if id <= 0 {
        return Err(Status::invalid_argument(
            "target_id должен быть положительным",
        ));
    }

    Ok(id)
}
fn parse_user_id(user_id: &str) -> Option<&str> {
    (!user_id.is_empty()).then_some(user_id)
}

fn to_proto_likes(likes: LikesResult) -> GetPhotoLikesResponse {
    GetPhotoLikesResponse {
        likes_count: likes.count,
        my_liked: likes.liked,
    }
}

async fn get_photo_likes(
    &self,
    request: Request<GetPhotoLikesRequest>,
) -> Result<Response<GetPhotoLikesResponse>, Status> {
    let req = request.into_inner();

    let target_id = parse_target_id(req.target_id)?;
    let user_id = parse_user_id(&req.user_id);

    let likes = self
        .service
        .get_likes(req.target_type, target_id, user_id)
        .await
        .map_err(to_status)?;

    Ok(Response::new(to_proto_likes(likes)))
}

#[tonic::async_trait]
impl EngagementApi for EngagementGrpc {
    async fn get_photo_likes(
        &self,
        request: Request<GetPhotoLikesRequest>,
    ) -> Result<Response<GetPhotoLikesResponse>, Status> {
        let req = request.into_inner();

        let target_id = parse_target_id(req.target_id)?;
        let user_id = parse_user_id(&req.user_id);

        let likes = self
            .service
            .get_likes(req.target_type, target_id, user_id)
            .await
            .map_err(to_status)?;

        Ok(Response::new(to_proto_likes(likes)))
    }

    async fn get_photo_rating(
        &self,
        _request: Request<GetPhotoRatingRequest>,
    ) -> Result<Response<GetPhotoRatingResponse>, Status> {
        Err(Status::unimplemented("следующий шаг"))
    }
}