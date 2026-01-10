//! Type definitions for time-series SDK

use serde::{Deserialize, Serialize};

/// Query result from QuestDB
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QueryResult {
    pub columns: Vec<ColumnDef>,
    pub dataset: Vec<Vec<serde_json::Value>>,
    pub count: i64,
}

/// Column definition
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ColumnDef {
    pub name: String,
    #[serde(rename = "type")]
    pub col_type: String,
}

/// Time-series data point
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DataPoint {
    pub timestamp: i64,
    pub value: f64,
    pub tags: std::collections::HashMap<String, String>,
}
