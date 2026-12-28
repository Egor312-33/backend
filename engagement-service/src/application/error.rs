use crate::domain::error::DomainError;

pub type ApplicationResult<T> = Result<T, ApplicationError>;

#[derive(Debug, thiserror::Error)]
pub enum ApplicationError {
    #[error(transparent)]
    Domain(#[from] DomainError),
    #[error("сервис временно недоступен")]
    Unavailable(String),
    #[error("внутренняя ошибка")]
    Internal(String),
}

impl ApplicationError {
    pub fn is_retryable(&self) -> bool {
        matches!(self, ApplicationError::Unavailable(_))
    }
}
