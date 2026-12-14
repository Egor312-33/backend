use application::error::ApplicationError;

pub type InfraResult<T> = Result<T, InfrastructureError>;

#[derive(Debug, thiserror::Error)]
pub enum InfrastructureError {
    #[error("БД недоступна")]
    DbUnavailable(#[source] sqlx::Error),

    #[error("ошибка БД")]
    Database(#[source] sqlx::Error),
}

impl From<sqlx::Error> for InfrastructureError {
    fn from(e: sqlx::Error) -> Self {
        if matches!(
            e,
            sqlx::Error::PoolTimedOut
                | sqlx::Error::PoolClosed
                | sqlx::Error::Io(_)
                | sqlx::Error::Tls(_)
        ) {
            InfrastructureError::DbUnavailable(e)
        } else {
            InfrastructureError::Database(e)
        }
    }
}

impl From<InfrastructureError> for ApplicationError {
    fn from(value: InfrastructureError) -> Self {
        match value {
            InfrastructureError::DbUnavailable(inner) => Self::Unavailable(inner.to_string()),
            InfrastructureError::Database(inner) => Self::Internal(inner.to_string()),
        }
    }
}
