//! Brivas Core - Shared domain types and service infrastructure
//!
//! This crate provides:
//! - Standard service trait all microservices must implement
//! - Common domain types (MessageId, AccountId, etc.)
//! - Error handling utilities
//! - Configuration management
//! - AI-powered channel routing (VAS integration)
//! - VAS-Brivas service bridge

pub mod config;
pub mod domain;
pub mod error;
pub mod service;
pub mod ai_channel_router;
pub mod vas_bridge;

pub use config::ServiceConfig;
pub use domain::*;
pub use error::{BrivasError, Result};
pub use service::{BrivasService, DependencyStatus, HealthStatus, MicroserviceRuntime, ReadinessStatus};
pub use ai_channel_router::{AiChannelRouter, AiRouterConfig, Channel, ConversationContext, VoiceSession, TransferResult};
pub use vas_bridge::{VasBridge, VasServiceConfig, VasMessage, ProcessedMessage, VasHealthStatus};

