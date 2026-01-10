//! Time-Series Analytics SDK for Brivas Platform
//!
//! Provides a unified client for communicating with QuestDB for real-time
//! analytics, fraud detection, CDR processing, and traffic monitoring.
//!
//! # Why QuestDB over kdb+?
//! - Fully open-source (no memory/thread limits like kdb+ Community)
//! - 1.4M+ inserts/sec performance
//! - SQL-compatible (easier integration)
//! - Built-in InfluxDB line protocol support
//! - Native Rust client support

mod client;
mod error;
mod types;

pub use client::TimeSeriesClient;
pub use error::{TimeSeriesError, Result};
pub use types::*;

/// Re-export for convenience
pub mod prelude {
    pub use super::{TimeSeriesClient, TimeSeriesError, Result};
    pub use super::types::*;
}

/// Configuration for the time-series analytics backend
#[derive(Clone, Debug)]
pub struct TimeSeriesConfig {
    /// QuestDB HTTP endpoint for queries
    pub http_endpoint: String,
    /// QuestDB ILP endpoint for high-throughput inserts
    pub ilp_endpoint: String,
    /// Connection pool size
    pub pool_size: usize,
    /// Enable TLS
    pub tls_enabled: bool,
}

impl Default for TimeSeriesConfig {
    fn default() -> Self {
        Self {
            http_endpoint: "http://localhost:9000".to_string(),
            ilp_endpoint: "localhost:9009".to_string(),
            pool_size: 10,
            tls_enabled: false,
        }
    }
}

impl TimeSeriesConfig {
    /// Create config from environment variables
    pub fn from_env() -> Self {
        Self {
            http_endpoint: std::env::var("QUESTDB_HTTP_ENDPOINT")
                .unwrap_or_else(|_| "http://questdb:9000".to_string()),
            ilp_endpoint: std::env::var("QUESTDB_ILP_ENDPOINT")
                .unwrap_or_else(|_| "questdb:9009".to_string()),
            pool_size: std::env::var("QUESTDB_POOL_SIZE")
                .unwrap_or_else(|_| "10".to_string())
                .parse()
                .unwrap_or(10),
            tls_enabled: std::env::var("QUESTDB_TLS_ENABLED")
                .map(|v| v == "true")
                .unwrap_or(false),
        }
    }
}
