#[derive(Debug, thiserror::Error)]
pub enum DomainError {
    #[error("неправильный таргет: {0}")]
    InvalidTarget(String),

    #[error("ошибка валидации: {0}")]
    ValidationFailed(String),
}
