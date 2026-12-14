use crate::error::DomainError;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TargetKind {
    Photo,
}

impl TargetKind {
    pub fn as_str(&self) -> &'static str {
        match self {
            TargetKind::Photo => "photo",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Target {
    kind: TargetKind,
    id: i64,
}

impl Target {
    pub fn new(kind: String, id: i64) -> Result<Self, DomainError> {
        let kind = match kind.as_str() {
            "" | "photo" => TargetKind::Photo,
            _ => return Err(DomainError::InvalidTarget(kind)),
        };
        Ok(Self { kind, id })
    }

    pub fn kind(&self) -> TargetKind {
        self.kind
    }

    pub fn id(&self) -> i64 {
        self.id
    }
}
