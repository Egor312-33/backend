use std::sync::Arc;

use async_trait::async_trait;
use domain::target::Target;

use crate::error::ApplicationResult;

pub struct Likes {
    pub count: i64,
    pub liked: bool,
}

#[async_trait]
pub trait ReadModel: Send + Sync {
    async fn likes(&self, target: &Target, user_id: Option<&str>) -> ApplicationResult<Likes>;
}

#[derive(Clone)]
pub struct QueryHandlers {
    read: Arc<dyn ReadModel>,
}

impl QueryHandlers {
    pub fn new(read: Arc<dyn ReadModel>) -> Self {
        Self { read }
    }

    pub async fn get_likes(
        &self,
        target_type: String,
        target_id: i64,
        user_id: Option<&str>,
    ) -> ApplicationResult<Likes> {
        let target = Target::new(target_type, target_id)?;
        self.read.likes(&target, user_id).await
    }
}