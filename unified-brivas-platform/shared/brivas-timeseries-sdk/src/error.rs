//! Error types for time-series SDK

use thiserror::Error;

pub type Result<T> = std::result::Result<T, TimeSeriesError>;

/// Time-series client errors
#[derive(Debug, Error)]
pub enum TimeSeriesError {
    #[error("Connection error: {0}")]
    Connection(String),

    #[error("Query error: {0}")]
    Query(String),

    #[error("Write error: {0}")]
    Write(String),

    #[error("Parse error: {0}")]
    Parse(String),

    #[error("Configuration error: {0}")]
    Config(String),
}
