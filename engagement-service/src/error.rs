use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("БД недоступна: {0}")]
    DbUnavailable(#[source] sqlx::Error),
    #[error("ошибка БД: {0}")]
    Database(#[source] sqlx::Error),
    #[error("неправильный таргет: {0}")]
    InvalidTarget(String),
}

impl From<AppError> for tonic::Status {
    fn from(value: AppError) -> Self {
        match value {
            AppError::InvalidTarget(_) => tonic::Status::invalid_argument(value.to_string()),
            _ => {
                tracing::error!(error = %value, "внутренняя ошибка");
                tonic::Status::internal("внутренняя ошибка сервиса")
            }
        }
    }
}

pub type AppResult<T> = Result<T, AppError>;
