use crate::application::error::ApplicationError;
use tonic::Status;

pub fn to_status(error: ApplicationError) -> Status {
    match error {
        ApplicationError::Domain(e) => Status::invalid_argument(e.to_string()),
        ApplicationError::Unavailable(details) => {
            tracing::error!(%details, "unavailable");
            Status::unavailable("сервис временно недоступен")
        }
        ApplicationError::Internal(details) => {
            tracing::error!(%details, "internal error");
            Status::internal("внутренняя ошибка")
        }
    }
}
