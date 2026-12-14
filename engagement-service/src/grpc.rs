// gRPC-сервер (tonic): запросы на взятие данных (продакшен-паттерн «больших сайтов» —
// чтение напрямую, запись через очередь). Рейтинг и лайки — независимые RPC.
pub mod pb {
    pub use contracts::engagement::v1::*;
}

use tonic::{Request, Response, Status};

use crate::models::TARGET_TYPE_PHOTO;
use crate::repo::ReactionsRepo;

use pb::{
    engagement_service_server::EngagementService, GetPhotoLikesRequest, GetPhotoLikesResponse,
    GetPhotoRatingRequest, GetPhotoRatingResponse,
};

pub struct EngagementGrpc {
    repo: ReactionsRepo,
}

impl EngagementGrpc {
    pub fn new(repo: ReactionsRepo) -> Self {
        Self { repo }
    }
}

#[tonic::async_trait]
impl EngagementService for EngagementGrpc {
    async fn get_photo_rating(
        &self,
        request: Request<GetPhotoRatingRequest>,
    ) -> Result<Response<GetPhotoRatingResponse>, Status> {
        let req = request.into_inner();

        // Пока фронт присылает photo-таргет; тип передаётся явно для будущих сущностей.
        let target_type = if req.target_type.is_empty() {
            TARGET_TYPE_PHOTO.to_string()
        } else {
            req.target_type
        };

        let (rating_count, rating_avg, my_rating) = self
            .repo
            .photo_rating(&target_type, req.target_id, Some(&req.user_id))
            .await
            .map_err::<Status, _>(|e| e.into())?;

        Ok(Response::new(GetPhotoRatingResponse {
            rating_count,
            rating_avg,
            my_rating,
        }))
    }

    async fn get_photo_likes(
        &self,
        request: Request<GetPhotoLikesRequest>,
    ) -> Result<Response<GetPhotoLikesResponse>, Status> {
        let req = request.into_inner();

        let target_type = if req.target_type.is_empty() {
            TARGET_TYPE_PHOTO.to_string()
        } else {
            req.target_type
        };

        let (likes_count, my_liked) = self
            .repo
            .photo_likes(&target_type, req.target_id, Some(&req.user_id))
            .await
            .map_err::<Status, _>(|e| e.into())?;

        Ok(Response::new(GetPhotoLikesResponse {
            likes_count,
            my_liked,
        }))
    }
}

