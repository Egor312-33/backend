#[derive(Debug, thiserror::Error)]
pub enum DomainError {
    #[error("дизлайк для этого объекта недоступен")]
    DislikeNotAllowed,
    #[error("комментарии нельзя оценивать")]
    RatingNotAllowed,
}
