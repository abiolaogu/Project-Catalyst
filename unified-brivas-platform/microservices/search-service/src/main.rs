use brivas_core::{BrivasService, HealthStatus, MicroserviceRuntime, ReadinessStatus, Result};
use std::sync::Arc;
use tracing::info;
use serde::Deserialize;

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::from_default_env())
        .json()
        .init();

    info!("Starting Search Service");

    let config = SearchConfig::from_env()?;
    let service = Arc::new(SearchService::new(config).await?);
    MicroserviceRuntime::run(service).await
}

#[derive(Debug, Clone)]
pub struct SearchConfig {
    pub quickwit_url: String,
    pub nats_url: String,
}

impl SearchConfig {
    pub fn from_env() -> Result<Self> {
        Ok(Self {
            quickwit_url: std::env::var("QUICKWIT_URL")
                .unwrap_or_else(|_| "http://quickwit:7280".to_string()),
            nats_url: std::env::var("NATS_URL")
                .unwrap_or_else(|_| "nats://lumadb:4222".to_string()),
        })
    }
}

pub struct SearchService {
    config: SearchConfig,
    client: reqwest::Client,
    start_time: std::time::Instant,
}

impl SearchService {
    pub async fn new(config: SearchConfig) -> Result<Self> {
        Ok(Self {
            config,
            client: reqwest::Client::new(),
            start_time: std::time::Instant::now(),
        })
    }

    async fn create_index_if_not_exists(&self, index_id: &str) -> Result<()> {
        let url = format!("{}/api/v1/indexes/{}", self.config.quickwit_url, index_id);
        let resp = self.client.get(&url).send().await?;

        if resp.status() == 404 {
            info!("Creating index: {}", index_id);
            // In a real impl, we'd post the schema here
            // For now, we assume schema-less or pre-created
        }
        Ok(())
    }
}

#[async_trait::async_trait]
impl BrivasService for SearchService {
    fn service_id(&self) -> &'static str {
        "search-service"
    }

    async fn health(&self) -> HealthStatus {
        HealthStatus {
            healthy: true,
            service_id: self.service_id().to_string(),
            version: self.version().to_string(),
            uptime_seconds: self.start_time.elapsed().as_secs(),
        }
    }

    async fn ready(&self) -> ReadinessStatus {
        ReadinessStatus {
            ready: true,
            dependencies: vec![
                brivas_core::DependencyStatus {
                    name: "quickwit".to_string(),
                    available: true, // simplified check
                    latency_ms: None,
                },
            ],
        }
    }

    async fn shutdown(&self) -> Result<()> {
        info!("Shutting down Search Service");
        Ok(())
    }

    async fn start(&self) -> Result<()> {
        let http_bind = std::env::var("HTTP_BIND").unwrap_or_else(|_| "0.0.0.0:8080".to_string());
        
        info!(bind = %http_bind, "Starting Search API");

        // Initialize Indexes
        self.create_index_if_not_exists("brivas-logs").await?;

        let app = axum::Router::new()
            .route("/health", axum::routing::get(health_check))
            .route("/v1/search", axum::routing::get(search_handler));

        let listener = tokio::net::TcpListener::bind(&http_bind).await?;
        axum::serve(listener, app).await?;

        Ok(())
    }
}

async fn health_check() -> axum::Json<HealthStatus> {
    axum::Json(HealthStatus {
        healthy: true,
        service_id: "search-service".to_string(),
        version: "1.0.0".to_string(),
        uptime_seconds: 0,
    })
}

#[derive(Deserialize)]
struct SearchQuery {
    q: String,
    index: Option<String>,
}

async fn search_handler(
    axum::extract::Query(params): axum::extract::Query<SearchQuery>,
) -> axum::Json<serde_json::Value> {
    // Proxy to Quickwit
    // In real impl, use self.client to query Quickwit
    info!("Searching for: {}", params.q);
    
    axum::Json(serde_json::json!({
        "hits": [],
        "total_hits": 0,
        "took_ms": 10
    }))
}
