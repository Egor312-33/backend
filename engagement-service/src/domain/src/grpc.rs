use crate::error::DomainError;

pub struct Target {
    pub kind: String,
    pub id: i64,
}

impl Target {
    pub fn new(kind: String, id: i64) -> Result<Self, DomainError> {
        match kind.as_str() {
            "" | "photo" => Ok(Self {
                kind: "photo".to_string(),
                id,
            }),
            _ => Err(DomainError::InvalidTarget(kind)),
        }
    }
}
