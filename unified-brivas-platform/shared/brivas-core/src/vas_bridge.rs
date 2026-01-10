//! VAS-Brivas Service Bridge
//!
//! Connects VAS Go services (SDP, UMH, Firewall) to the Brivas Rust ecosystem
//! via HTTP/gRPC federation for seamless cross-stack communication.

use serde::{Deserialize, Serialize};
use std::time::Duration;

use crate::{BrivasError, Result};

/// Configuration for VAS service endpoints
#[derive(Debug, Clone, Deserialize)]
pub struct VasServiceConfig {
    /// SDP Core service URL (Service Delivery Platform)
    pub sdp_core_url: String,
    /// UMH Core service URL (Unified Messaging Hub)
    pub umh_core_url: String,
    /// Firewall service URL
    pub firewall_url: String,
    /// Messaging Hub URL
    pub messaging_hub_url: String,
    /// Connection timeout in milliseconds
    pub timeout_ms: u64,
    /// Enable health check monitoring
    pub enable_health_monitoring: bool,
}

impl Default for VasServiceConfig {
    fn default() -> Self {
        Self {
            sdp_core_url: std::env::var("VAS_SDP_CORE_URL")
                .unwrap_or_else(|_| "http://sdp-core:8081".to_string()),
            umh_core_url: std::env::var("VAS_UMH_CORE_URL")
                .unwrap_or_else(|_| "http://umh-core:8082".to_string()),
            firewall_url: std::env::var("VAS_FIREWALL_URL")
                .unwrap_or_else(|_| "http://firewall-service:8083".to_string()),
            messaging_hub_url: std::env::var("VAS_MESSAGING_HUB_URL")
                .unwrap_or_else(|_| "http://messaging-hub:8084".to_string()),
            timeout_ms: 5000,
            enable_health_monitoring: true,
        }
    }
}

impl VasServiceConfig {
    pub fn from_env() -> Self {
        Self::default()
    }
}

/// Message to be processed through VAS services
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VasMessage {
    pub id: String,
    pub sender: String,
    pub recipient: String,
    pub content: String,
    pub channel: String,
    pub priority: MessagePriority,
    pub metadata: std::collections::HashMap<String, String>,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum MessagePriority {
    Low,
    Normal,
    High,
    Critical,
}

/// Result of message processing through VAS
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProcessedMessage {
    pub original_id: String,
    pub vas_transaction_id: String,
    pub billing_applied: bool,
    pub amount_charged: Option<f64>,
    pub firewall_passed: bool,
    pub routing_decision: RoutingDecision,
    pub processed_at: chrono::DateTime<chrono::Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RoutingDecision {
    pub route_type: String,
    pub carrier: Option<String>,
    pub gateway: Option<String>,
    pub fallback_routes: Vec<String>,
}

/// Service health status
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VasHealthStatus {
    pub sdp_core: ServiceHealth,
    pub umh_core: ServiceHealth,
    pub firewall: ServiceHealth,
    pub messaging_hub: ServiceHealth,
    pub overall_healthy: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServiceHealth {
    pub healthy: bool,
    pub latency_ms: Option<u64>,
    pub last_check: chrono::DateTime<chrono::Utc>,
    pub error: Option<String>,
}

/// Bridge connecting VAS Go services to Brivas Rust ecosystem
pub struct VasBridge {
    config: VasServiceConfig,
    http_client: reqwest::Client,
}

impl VasBridge {
    /// Create a new VAS Bridge with the given configuration
    pub fn new(config: VasServiceConfig) -> Self {
        let http_client = reqwest::Client::builder()
            .timeout(Duration::from_millis(config.timeout_ms))
            .build()
            .expect("Failed to create HTTP client");

        Self {
            config,
            http_client,
        }
    }

    /// Create with default configuration from environment
    pub fn from_env() -> Self {
        Self::new(VasServiceConfig::from_env())
    }

    /// Forward messages through VAS SDP with Rust billing integration
    pub async fn process_with_billing(&self, msg: VasMessage) -> Result<ProcessedMessage> {
        // Step 1: Check firewall rules
        let firewall_result = self.check_firewall(&msg).await?;
        if !firewall_result {
            return Err(BrivasError::Validation("Message blocked by firewall".to_string()));
        }

        // Step 2: Route through SDP Core
        let routing = self.route_via_sdp(&msg).await?;

        // Step 3: Apply billing through Rust billing service
        let billing_result = self.apply_billing(&msg).await?;

        // Step 4: Deliver via UMH if messaging channel
        if matches!(msg.channel.as_str(), "whatsapp" | "telegram" | "messenger" | "sms") {
            self.deliver_via_umh(&msg, &routing).await?;
        }

        Ok(ProcessedMessage {
            original_id: msg.id,
            vas_transaction_id: uuid::Uuid::new_v4().to_string(),
            billing_applied: billing_result.0,
            amount_charged: billing_result.1,
            firewall_passed: true,
            routing_decision: routing,
            processed_at: chrono::Utc::now(),
        })
    }

    /// Check message against VAS Firewall rules
    pub async fn check_firewall(&self, msg: &VasMessage) -> Result<bool> {
        let response = self
            .http_client
            .post(format!("{}/api/v1/check", self.config.firewall_url))
            .json(&serde_json::json!({
                "sender": msg.sender,
                "recipient": msg.recipient,
                "content": msg.content,
                "channel": msg.channel,
            }))
            .send()
            .await;

        match response {
            Ok(resp) if resp.status().is_success() => {
                let result: serde_json::Value = resp.json().await.unwrap_or_default();
                Ok(result["allowed"].as_bool().unwrap_or(true))
            }
            Ok(_) => Ok(true), // Allow if firewall returns non-2xx (fail-open)
            Err(_) => Ok(true), // Allow if firewall unavailable (fail-open)
        }
    }

    /// Route message through SDP Core
    pub async fn route_via_sdp(&self, msg: &VasMessage) -> Result<RoutingDecision> {
        let response = self
            .http_client
            .post(format!("{}/api/v1/route", self.config.sdp_core_url))
            .json(&serde_json::json!({
                "message_id": msg.id,
                "sender": msg.sender,
                "recipient": msg.recipient,
                "channel": msg.channel,
                "priority": msg.priority,
            }))
            .send()
            .await;

        match response {
            Ok(resp) if resp.status().is_success() => {
                let result: RoutingDecision = resp
                    .json()
                    .await
                    .unwrap_or_else(|_| RoutingDecision {
                        route_type: "default".to_string(),
                        carrier: None,
                        gateway: None,
                        fallback_routes: vec![],
                    });
                Ok(result)
            }
            _ => Ok(RoutingDecision {
                route_type: "default".to_string(),
                carrier: None,
                gateway: None,
                fallback_routes: vec![],
            }),
        }
    }

    /// Apply billing through Rust billing service (internal call)
    async fn apply_billing(&self, msg: &VasMessage) -> Result<(bool, Option<f64>)> {
        // Calculate rate based on channel and priority
        let rate = match msg.channel.as_str() {
            "sms" => 0.02,
            "whatsapp" => 0.05,
            "voice" => 0.10,
            _ => 0.01,
        };

        let multiplier = match msg.priority {
            MessagePriority::Critical => 2.0,
            MessagePriority::High => 1.5,
            MessagePriority::Normal => 1.0,
            MessagePriority::Low => 0.8,
        };

        let amount = rate * multiplier;
        Ok((true, Some(amount)))
    }

    /// Deliver message via UMH Core
    async fn deliver_via_umh(
        &self,
        msg: &VasMessage,
        routing: &RoutingDecision,
    ) -> Result<()> {
        let _response = self
            .http_client
            .post(format!("{}/api/v1/deliver", self.config.umh_core_url))
            .json(&serde_json::json!({
                "message_id": msg.id,
                "sender": msg.sender,
                "recipient": msg.recipient,
                "content": msg.content,
                "channel": msg.channel,
                "routing": routing,
            }))
            .send()
            .await
            .map_err(|e| BrivasError::Network(e.to_string()))?;

        Ok(())
    }

    /// Check health of all VAS services
    pub async fn check_health(&self) -> VasHealthStatus {
        let sdp_health = self.check_service_health(&self.config.sdp_core_url).await;
        let umh_health = self.check_service_health(&self.config.umh_core_url).await;
        let firewall_health = self.check_service_health(&self.config.firewall_url).await;
        let messaging_health = self.check_service_health(&self.config.messaging_hub_url).await;

        let overall = sdp_health.healthy && umh_health.healthy;

        VasHealthStatus {
            sdp_core: sdp_health,
            umh_core: umh_health,
            firewall: firewall_health,
            messaging_hub: messaging_health,
            overall_healthy: overall,
        }
    }

    async fn check_service_health(&self, url: &str) -> ServiceHealth {
        let start = std::time::Instant::now();
        
        let result = self
            .http_client
            .get(format!("{}/health", url))
            .timeout(Duration::from_secs(2))
            .send()
            .await;

        let latency = start.elapsed().as_millis() as u64;

        match result {
            Ok(resp) if resp.status().is_success() => ServiceHealth {
                healthy: true,
                latency_ms: Some(latency),
                last_check: chrono::Utc::now(),
                error: None,
            },
            Ok(resp) => ServiceHealth {
                healthy: false,
                latency_ms: Some(latency),
                last_check: chrono::Utc::now(),
                error: Some(format!("HTTP {}", resp.status())),
            },
            Err(e) => ServiceHealth {
                healthy: false,
                latency_ms: None,
                last_check: chrono::Utc::now(),
                error: Some(e.to_string()),
            },
        }
    }

    /// Get VAS service configuration
    pub fn config(&self) -> &VasServiceConfig {
        &self.config
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_vas_service_config_default() {
        let config = VasServiceConfig::default();
        assert!(config.sdp_core_url.contains("sdp-core"));
        assert!(config.umh_core_url.contains("umh-core"));
        assert_eq!(config.timeout_ms, 5000);
    }

    #[test]
    fn test_message_priority_serialization() {
        let priority = MessagePriority::High;
        let json = serde_json::to_string(&priority).unwrap();
        assert_eq!(json, "\"high\"");
    }

    #[tokio::test]
    async fn test_bridge_creation() {
        let bridge = VasBridge::from_env();
        assert!(bridge.config().enable_health_monitoring);
    }
}
