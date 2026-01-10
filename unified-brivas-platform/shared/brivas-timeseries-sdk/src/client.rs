//! Time-series analytics client for QuestDB
//!
//! Provides high-performance access to QuestDB for:
//! - Real-time CDR ingestion (1M+ records/sec)
//! - Fraud detection queries
//! - Traffic analytics
//! - QoS monitoring

use crate::{TimeSeriesConfig, TimeSeriesError, Result};
use std::sync::Arc;
use tokio::sync::RwLock;

/// High-performance time-series client for QuestDB
#[derive(Clone)]
pub struct TimeSeriesClient {
    config: TimeSeriesConfig,
    http_client: reqwest::Client,
    connected: Arc<RwLock<bool>>,
}

impl TimeSeriesClient {
    /// Create a new time-series client
    pub async fn new(config: TimeSeriesConfig) -> Result<Self> {
        let http_client = reqwest::Client::builder()
            .pool_max_idle_per_host(config.pool_size)
            .timeout(std::time::Duration::from_secs(30))
            .build()
            .map_err(|e| TimeSeriesError::Connection(e.to_string()))?;

        Ok(Self {
            config,
            http_client,
            connected: Arc::new(RwLock::new(true)),
        })
    }

    /// Create client from environment
    pub async fn from_env() -> Result<Self> {
        Self::new(TimeSeriesConfig::from_env()).await
    }

    /// Check if connected
    pub async fn is_connected(&self) -> bool {
        *self.connected.read().await
    }

    /// Execute a SQL query and return results as JSON
    pub async fn query(&self, sql: &str) -> Result<serde_json::Value> {
        let url = format!("{}/exec", self.config.http_endpoint);
        
        let response = self.http_client
            .get(&url)
            .query(&[("query", sql)])
            .send()
            .await
            .map_err(|e| TimeSeriesError::Query(e.to_string()))?;

        if !response.status().is_success() {
            return Err(TimeSeriesError::Query(format!(
                "Query failed with status: {}",
                response.status()
            )));
        }

        response.json().await
            .map_err(|e| TimeSeriesError::Parse(e.to_string()))
    }

    /// Insert CDR records using ILP (InfluxDB Line Protocol)
    pub async fn insert_cdr(&self, cdr: &CdrRecord) -> Result<()> {
        let line = format!(
            "cdr,account_id={},carrier={},direction={} \
            caller=\"{}\",callee=\"{}\",duration={},cost={},disposition=\"{}\" {}",
            cdr.account_id,
            cdr.carrier,
            cdr.direction,
            cdr.caller,
            cdr.callee,
            cdr.duration_seconds,
            cdr.cost,
            cdr.disposition,
            cdr.timestamp.timestamp_nanos_opt().unwrap_or(0)
        );

        self.send_ilp(&line).await
    }

    /// Batch insert CDR records for high throughput
    pub async fn insert_cdrs_batch(&self, cdrs: &[CdrRecord]) -> Result<()> {
        let lines: Vec<String> = cdrs.iter().map(|cdr| {
            format!(
                "cdr,account_id={},carrier={},direction={} \
                caller=\"{}\",callee=\"{}\",duration={},cost={},disposition=\"{}\" {}",
                cdr.account_id,
                cdr.carrier,
                cdr.direction,
                cdr.caller,
                cdr.callee,
                cdr.duration_seconds,
                cdr.cost,
                cdr.disposition,
                cdr.timestamp.timestamp_nanos_opt().unwrap_or(0)
            )
        }).collect();

        self.send_ilp(&lines.join("\n")).await
    }

    /// Get real-time traffic statistics
    pub async fn get_traffic_stats(&self, minutes: i32) -> Result<TrafficStats> {
        let sql = format!(
            "SELECT 
                count() as total_calls,
                sum(duration) as total_duration,
                avg(duration) as avg_duration,
                sum(cost) as total_cost,
                count() FILTER (WHERE disposition = 'ANSWERED') as answered,
                count() FILTER (WHERE disposition != 'ANSWERED') as failed
            FROM cdr
            WHERE timestamp > dateadd('m', -{}, now())",
            minutes
        );

        let result = self.query(&sql).await?;
        
        // Parse result into TrafficStats
        let dataset = result.get("dataset")
            .and_then(|d| d.as_array())
            .and_then(|a| a.first())
            .and_then(|r| r.as_array());

        if let Some(row) = dataset {
            Ok(TrafficStats {
                total_calls: row.get(0).and_then(|v| v.as_i64()).unwrap_or(0) as i32,
                total_duration: row.get(1).and_then(|v| v.as_i64()).unwrap_or(0) as i32,
                avg_duration: row.get(2).and_then(|v| v.as_f64()).unwrap_or(0.0),
                total_cost: row.get(3).and_then(|v| v.as_f64()).unwrap_or(0.0),
                answered: row.get(4).and_then(|v| v.as_i64()).unwrap_or(0) as i32,
                failed: row.get(5).and_then(|v| v.as_i64()).unwrap_or(0) as i32,
            })
        } else {
            Ok(TrafficStats::default())
        }
    }

    /// Get carrier performance metrics
    pub async fn get_carrier_stats(&self, carrier: &str, minutes: i32) -> Result<CarrierStats> {
        let sql = format!(
            "SELECT 
                count() as total_calls,
                count() FILTER (WHERE disposition = 'ANSWERED') * 100.0 / count() as asr,
                avg(duration) FILTER (WHERE disposition = 'ANSWERED') as acd,
                avg(pdd) as avg_pdd
            FROM cdr
            WHERE carrier = '{}' AND timestamp > dateadd('m', -{}, now())",
            carrier, minutes
        );

        let result = self.query(&sql).await?;
        
        let dataset = result.get("dataset")
            .and_then(|d| d.as_array())
            .and_then(|a| a.first())
            .and_then(|r| r.as_array());

        if let Some(row) = dataset {
            Ok(CarrierStats {
                carrier: carrier.to_string(),
                total_calls: row.get(0).and_then(|v| v.as_i64()).unwrap_or(0) as i32,
                asr: row.get(1).and_then(|v| v.as_f64()).unwrap_or(0.0),
                acd: row.get(2).and_then(|v| v.as_f64()).unwrap_or(0.0),
                avg_pdd: row.get(3).and_then(|v| v.as_f64()).unwrap_or(0.0),
            })
        } else {
            Ok(CarrierStats::default_for(carrier))
        }
    }

    /// Detect potential fraud patterns
    pub async fn detect_fraud(&self, threshold_cps: i32, window_minutes: i32) -> Result<Vec<FraudAlert>> {
        let sql = format!(
            "SELECT 
                account_id,
                caller,
                count() as calls,
                count() / {} as cps,
                sum(cost) as total_cost
            FROM cdr
            WHERE timestamp > dateadd('m', -{}, now())
            GROUP BY account_id, caller
            HAVING count() / {} > {}
            ORDER BY calls DESC
            LIMIT 100",
            window_minutes * 60,
            window_minutes,
            window_minutes * 60,
            threshold_cps
        );

        let result = self.query(&sql).await?;
        
        let mut alerts = Vec::new();
        if let Some(dataset) = result.get("dataset").and_then(|d| d.as_array()) {
            for row in dataset {
                if let Some(arr) = row.as_array() {
                    alerts.push(FraudAlert {
                        account_id: arr.get(0).and_then(|v| v.as_str()).unwrap_or("").to_string(),
                        caller: arr.get(1).and_then(|v| v.as_str()).unwrap_or("").to_string(),
                        total_calls: arr.get(2).and_then(|v| v.as_i64()).unwrap_or(0) as i32,
                        calls_per_second: arr.get(3).and_then(|v| v.as_f64()).unwrap_or(0.0),
                        total_cost: arr.get(4).and_then(|v| v.as_f64()).unwrap_or(0.0),
                        alert_type: "HIGH_CPS".to_string(),
                    });
                }
            }
        }

        Ok(alerts)
    }

    /// Get active calls count
    pub async fn get_active_calls(&self) -> Result<i32> {
        let sql = "SELECT count() FROM active_calls";
        let result = self.query(sql).await?;

        Ok(result.get("dataset")
            .and_then(|d| d.as_array())
            .and_then(|a| a.first())
            .and_then(|r| r.as_array())
            .and_then(|a| a.first())
            .and_then(|v| v.as_i64())
            .unwrap_or(0) as i32)
    }

    /// Send data using InfluxDB Line Protocol
    async fn send_ilp(&self, data: &str) -> Result<()> {
        use tokio::net::TcpStream;
        use tokio::io::AsyncWriteExt;

        let mut stream = TcpStream::connect(&self.config.ilp_endpoint)
            .await
            .map_err(|e| TimeSeriesError::Connection(e.to_string()))?;

        stream.write_all(data.as_bytes())
            .await
            .map_err(|e| TimeSeriesError::Write(e.to_string()))?;

        stream.write_all(b"\n")
            .await
            .map_err(|e| TimeSeriesError::Write(e.to_string()))?;

        Ok(())
    }
}

/// CDR record for time-series storage
#[derive(Debug, Clone)]
pub struct CdrRecord {
    pub account_id: String,
    pub carrier: String,
    pub direction: String,
    pub caller: String,
    pub callee: String,
    pub duration_seconds: i32,
    pub cost: f64,
    pub disposition: String,
    pub timestamp: chrono::DateTime<chrono::Utc>,
}

/// Real-time traffic statistics
#[derive(Debug, Clone, Default)]
pub struct TrafficStats {
    pub total_calls: i32,
    pub total_duration: i32,
    pub avg_duration: f64,
    pub total_cost: f64,
    pub answered: i32,
    pub failed: i32,
}

/// Carrier performance metrics
#[derive(Debug, Clone)]
pub struct CarrierStats {
    pub carrier: String,
    pub total_calls: i32,
    pub asr: f64,  // Answer-Seizure Ratio
    pub acd: f64,  // Average Call Duration
    pub avg_pdd: f64,  // Post-Dial Delay
}

impl CarrierStats {
    pub fn default_for(carrier: &str) -> Self {
        Self {
            carrier: carrier.to_string(),
            total_calls: 0,
            asr: 0.0,
            acd: 0.0,
            avg_pdd: 0.0,
        }
    }
}

/// Fraud detection alert
#[derive(Debug, Clone)]
pub struct FraudAlert {
    pub account_id: String,
    pub caller: String,
    pub total_calls: i32,
    pub calls_per_second: f64,
    pub total_cost: f64,
    pub alert_type: String,
}
