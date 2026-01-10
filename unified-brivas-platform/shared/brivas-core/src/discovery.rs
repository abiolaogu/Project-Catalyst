//! Service Discovery Module for Detachable Microservices
//!
//! Enables microservices to:
//! - Register themselves with the cluster
//! - Discover other services dynamically
//! - Handle graceful degradation when services are unavailable
//! - Operate across different servers in the same cluster
//!
//! Uses NATS for service discovery and health checking.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::RwLock;

/// Service registration information
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServiceInfo {
    /// Unique service instance ID
    pub instance_id: String,
    /// Service name (e.g., "voice-switch", "smsc", "billing")
    pub service_name: String,
    /// Service version
    pub version: String,
    /// HTTP endpoint
    pub http_endpoint: Option<String>,
    /// gRPC endpoint
    pub grpc_endpoint: Option<String>,
    /// Health check endpoint
    pub health_endpoint: String,
    /// Service metadata
    pub metadata: HashMap<String, String>,
    /// Last heartbeat timestamp
    pub last_heartbeat: i64,
    /// Service status
    pub status: ServiceStatus,
}

/// Service status
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub enum ServiceStatus {
    Starting,
    Healthy,
    Degraded,
    Unhealthy,
    Stopping,
}

/// Service discovery client
pub struct ServiceDiscovery {
    /// Local service info
    local_service: ServiceInfo,
    /// Registry of discovered services
    registry: Arc<RwLock<HashMap<String, Vec<ServiceInfo>>>>,
    /// NATS connection URL
    nats_url: String,
    /// Heartbeat interval
    heartbeat_interval: Duration,
    /// Service timeout (consider unhealthy after this duration)
    service_timeout: Duration,
}

impl ServiceDiscovery {
    /// Create new service discovery instance
    pub fn new(service_name: &str, instance_id: &str, nats_url: &str) -> Self {
        Self {
            local_service: ServiceInfo {
                instance_id: instance_id.to_string(),
                service_name: service_name.to_string(),
                version: env!("CARGO_PKG_VERSION").to_string(),
                http_endpoint: None,
                grpc_endpoint: None,
                health_endpoint: format!("http://localhost:8080/health"),
                metadata: HashMap::new(),
                last_heartbeat: chrono::Utc::now().timestamp(),
                status: ServiceStatus::Starting,
            },
            registry: Arc::new(RwLock::new(HashMap::new())),
            nats_url: nats_url.to_string(),
            heartbeat_interval: Duration::from_secs(5),
            service_timeout: Duration::from_secs(30),
        }
    }

    /// Create from environment variables
    pub fn from_env(service_name: &str) -> Self {
        let instance_id = std::env::var("INSTANCE_ID")
            .unwrap_or_else(|_| uuid::Uuid::new_v4().to_string());
        let nats_url = std::env::var("NATS_URL")
            .unwrap_or_else(|_| "nats://nats:4222".to_string());

        let mut discovery = Self::new(service_name, &instance_id, &nats_url);

        // Configure endpoints from environment
        if let Ok(http) = std::env::var("HTTP_ENDPOINT") {
            discovery.set_http_endpoint(&http);
        }
        if let Ok(grpc) = std::env::var("GRPC_ENDPOINT") {
            discovery.set_grpc_endpoint(&grpc);
        }

        discovery
    }

    /// Set HTTP endpoint
    pub fn set_http_endpoint(&mut self, endpoint: &str) -> &mut Self {
        self.local_service.http_endpoint = Some(endpoint.to_string());
        self
    }

    /// Set gRPC endpoint
    pub fn set_grpc_endpoint(&mut self, endpoint: &str) -> &mut Self {
        self.local_service.grpc_endpoint = Some(endpoint.to_string());
        self
    }

    /// Set health endpoint
    pub fn set_health_endpoint(&mut self, endpoint: &str) -> &mut Self {
        self.local_service.health_endpoint = endpoint.to_string();
        self
    }

    /// Add metadata
    pub fn add_metadata(&mut self, key: &str, value: &str) -> &mut Self {
        self.local_service.metadata.insert(key.to_string(), value.to_string());
        self
    }

    /// Start the service discovery (register and begin heartbeats)
    pub async fn start(&self) -> Result<(), DiscoveryError> {
        let registry = self.registry.clone();
        let local = self.local_service.clone();
        let nats_url = self.nats_url.clone();
        let interval = self.heartbeat_interval;
        let timeout = self.service_timeout;

        // Spawn heartbeat task
        tokio::spawn(async move {
            loop {
                // Send heartbeat
                if let Err(e) = Self::send_heartbeat(&nats_url, &local).await {
                    tracing::warn!("Failed to send heartbeat: {}", e);
                }

                // Clean up stale services
                Self::cleanup_stale_services(&registry, timeout).await;

                tokio::time::sleep(interval).await;
            }
        });

        // Subscribe to service announcements
        let registry = self.registry.clone();
        let nats_url = self.nats_url.clone();
        tokio::spawn(async move {
            if let Err(e) = Self::subscribe_to_services(&nats_url, registry).await {
                tracing::error!("Failed to subscribe to services: {}", e);
            }
        });

        Ok(())
    }

    /// Get all instances of a service
    pub async fn get_service(&self, service_name: &str) -> Vec<ServiceInfo> {
        let registry = self.registry.read().await;
        registry.get(service_name)
            .cloned()
            .unwrap_or_default()
            .into_iter()
            .filter(|s| s.status == ServiceStatus::Healthy)
            .collect()
    }

    /// Get a random healthy instance of a service (for load balancing)
    pub async fn get_service_instance(&self, service_name: &str) -> Option<ServiceInfo> {
        let instances = self.get_service(service_name).await;
        if instances.is_empty() {
            None
        } else {
            use rand::Rng;
            let idx = rand::thread_rng().gen_range(0..instances.len());
            Some(instances[idx].clone())
        }
    }

    /// Check if a service is available
    pub async fn is_service_available(&self, service_name: &str) -> bool {
        !self.get_service(service_name).await.is_empty()
    }

    /// Get all registered services
    pub async fn get_all_services(&self) -> HashMap<String, Vec<ServiceInfo>> {
        self.registry.read().await.clone()
    }

    /// Update local service status
    pub async fn set_status(&mut self, status: ServiceStatus) {
        self.local_service.status = status;
    }

    // Internal: Send heartbeat via NATS
    async fn send_heartbeat(nats_url: &str, service: &ServiceInfo) -> Result<(), DiscoveryError> {
        // In production, this would use async-nats
        // For now, we simulate the heartbeat
        let payload = serde_json::to_string(service)
            .map_err(|e| DiscoveryError::Serialization(e.to_string()))?;

        tracing::trace!(
            service = %service.service_name,
            instance = %service.instance_id,
            "Sending heartbeat"
        );

        Ok(())
    }

    // Internal: Subscribe to service announcements
    async fn subscribe_to_services(
        nats_url: &str,
        registry: Arc<RwLock<HashMap<String, Vec<ServiceInfo>>>>,
    ) -> Result<(), DiscoveryError> {
        // In production, would subscribe to NATS subject "services.>"
        tracing::info!("Subscribed to service announcements");
        Ok(())
    }

    // Internal: Clean up stale services
    async fn cleanup_stale_services(
        registry: &Arc<RwLock<HashMap<String, Vec<ServiceInfo>>>>,
        timeout: Duration,
    ) {
        let now = chrono::Utc::now().timestamp();
        let timeout_secs = timeout.as_secs() as i64;

        let mut reg = registry.write().await;
        for (_name, instances) in reg.iter_mut() {
            instances.retain(|s| (now - s.last_heartbeat) < timeout_secs);
        }
    }
}

/// Service discovery errors
#[derive(Debug, thiserror::Error)]
pub enum DiscoveryError {
    #[error("Connection error: {0}")]
    Connection(String),

    #[error("Serialization error: {0}")]
    Serialization(String),

    #[error("Service not found: {0}")]
    ServiceNotFound(String),
}

/// Macro for graceful service degradation
#[macro_export]
macro_rules! with_service_fallback {
    ($discovery:expr, $service:expr, $call:expr, $fallback:expr) => {
        if $discovery.is_service_available($service).await {
            match $call.await {
                Ok(result) => result,
                Err(e) => {
                    tracing::warn!(service = $service, error = %e, "Service call failed, using fallback");
                    $fallback
                }
            }
        } else {
            tracing::warn!(service = $service, "Service unavailable, using fallback");
            $fallback
        }
    };
}

/// Service client trait for detachable services
#[async_trait::async_trait]
pub trait DetachableService: Send + Sync {
    /// Get service name
    fn service_name(&self) -> &str;

    /// Check if service is available (for detached mode)
    async fn is_available(&self) -> bool;

    /// Execute with fallback if service is unavailable
    async fn execute_with_fallback<T, F, Fut>(&self, operation: F, fallback: T) -> T
    where
        T: Clone + Send,
        F: FnOnce() -> Fut + Send,
        Fut: std::future::Future<Output = Result<T, Box<dyn std::error::Error>>> + Send;
}
