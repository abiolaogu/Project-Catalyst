//! AI-Powered Channel Router
//!
//! Enables seamless cross-channel escalation (e.g., WhatsApp → Voice) with
//! AI-preserved context via Dify integration.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;

use crate::{BrivasError, Result};

/// Supported communication channels
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Channel {
    Sms,
    Whatsapp,
    Telegram,
    Messenger,
    Voice,
    Ussd,
    Rcs,
    Web,
}

impl std::fmt::Display for Channel {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Channel::Sms => write!(f, "sms"),
            Channel::Whatsapp => write!(f, "whatsapp"),
            Channel::Telegram => write!(f, "telegram"),
            Channel::Messenger => write!(f, "messenger"),
            Channel::Voice => write!(f, "voice"),
            Channel::Ussd => write!(f, "ussd"),
            Channel::Rcs => write!(f, "rcs"),
            Channel::Web => write!(f, "web"),
        }
    }
}

/// Conversation context preserved across channel switches
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ConversationContext {
    pub conversation_id: String,
    pub customer_id: String,
    pub current_channel: Channel,
    pub message_history: Vec<ContextMessage>,
    pub ai_summary: Option<String>,
    pub sentiment_score: Option<f32>,
    pub intent: Option<String>,
    pub metadata: HashMap<String, String>,
    pub created_at: chrono::DateTime<chrono::Utc>,
    pub updated_at: chrono::DateTime<chrono::Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContextMessage {
    pub role: String,
    pub content: String,
    pub channel: Channel,
    pub timestamp: chrono::DateTime<chrono::Utc>,
}

/// Voice session created from channel escalation
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VoiceSession {
    pub session_id: String,
    pub from_conversation_id: String,
    pub caller_id: String,
    pub destination: String,
    pub context_summary: String,
    pub ivr_flow_id: Option<String>,
    pub created_at: chrono::DateTime<chrono::Utc>,
}

/// Result of channel transfer
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TransferResult {
    pub success: bool,
    pub new_conversation_id: String,
    pub from_channel: Channel,
    pub to_channel: Channel,
    pub context_preserved: bool,
    pub ai_handoff_summary: Option<String>,
}

/// Configuration for AI Channel Router
#[derive(Debug, Clone, Deserialize)]
pub struct AiRouterConfig {
    pub dify_api_url: String,
    pub dify_api_key: String,
    pub voice_switch_url: String,
    pub context_ttl_seconds: u64,
    pub enable_sentiment_analysis: bool,
    pub enable_auto_escalation: bool,
    pub escalation_sentiment_threshold: f32,
}

impl Default for AiRouterConfig {
    fn default() -> Self {
        Self {
            dify_api_url: std::env::var("DIFY_API_URL")
                .unwrap_or_else(|_| "http://dify-orchestrator:3050".to_string()),
            dify_api_key: std::env::var("DIFY_API_KEY").unwrap_or_default(),
            voice_switch_url: std::env::var("VOICE_SWITCH_URL")
                .unwrap_or_else(|_| "http://voice-switch:3060".to_string()),
            context_ttl_seconds: 3600,
            enable_sentiment_analysis: true,
            enable_auto_escalation: true,
            escalation_sentiment_threshold: -0.5,
        }
    }
}

/// AI-powered channel routing with context preservation
pub struct AiChannelRouter {
    config: AiRouterConfig,
    context_store: Arc<RwLock<HashMap<String, ConversationContext>>>,
    http_client: reqwest::Client,
}

impl AiChannelRouter {
    /// Create a new AI Channel Router
    pub fn new(config: AiRouterConfig) -> Self {
        Self {
            config,
            context_store: Arc::new(RwLock::new(HashMap::new())),
            http_client: reqwest::Client::new(),
        }
    }

    /// Create with default configuration from environment
    pub fn from_env() -> Self {
        Self::new(AiRouterConfig::default())
    }

    /// Store or update conversation context
    pub async fn store_context(&self, context: ConversationContext) -> Result<()> {
        let mut store = self.context_store.write().await;
        store.insert(context.conversation_id.clone(), context);
        Ok(())
    }

    /// Retrieve conversation context
    pub async fn get_context(&self, conversation_id: &str) -> Result<ConversationContext> {
        let store = self.context_store.read().await;
        store
            .get(conversation_id)
            .cloned()
            .ok_or_else(|| BrivasError::NotFound(format!("Context not found: {}", conversation_id)))
    }

    /// Add message to conversation context
    pub async fn add_message(
        &self,
        conversation_id: &str,
        role: &str,
        content: &str,
        channel: Channel,
    ) -> Result<()> {
        let mut store = self.context_store.write().await;
        if let Some(context) = store.get_mut(conversation_id) {
            context.message_history.push(ContextMessage {
                role: role.to_string(),
                content: content.to_string(),
                channel,
                timestamp: chrono::Utc::now(),
            });
            context.updated_at = chrono::Utc::now();
        }
        Ok(())
    }

    /// Escalate from messaging channel to voice with AI context handoff
    pub async fn escalate_to_voice(&self, conversation_id: &str) -> Result<VoiceSession> {
        let context = self.get_context(conversation_id).await?;
        
        // Generate AI summary of conversation for voice agent
        let ai_summary = self.generate_context_summary(&context).await?;
        
        // Create voice session via Voice Switch
        let voice_session = VoiceSession {
            session_id: uuid::Uuid::new_v4().to_string(),
            from_conversation_id: conversation_id.to_string(),
            caller_id: context.customer_id.clone(),
            destination: context.metadata.get("phone_number")
                .cloned()
                .unwrap_or_else(|| "unknown".to_string()),
            context_summary: ai_summary,
            ivr_flow_id: None,
            created_at: chrono::Utc::now(),
        };

        // Initiate voice call via Voice Switch API
        self.initiate_voice_session(&voice_session).await?;

        Ok(voice_session)
    }

    /// Transfer context across channel switches
    pub async fn transfer_context(
        &self,
        from: Channel,
        to: Channel,
        conversation_id: &str,
    ) -> Result<TransferResult> {
        let mut context = self.get_context(conversation_id).await?;
        
        // Generate AI handoff summary
        let handoff_summary = self.generate_handoff_summary(&context, from, to).await?;
        
        // Update context with new channel
        let new_conversation_id = uuid::Uuid::new_v4().to_string();
        context.current_channel = to;
        context.ai_summary = Some(handoff_summary.clone());
        context.updated_at = chrono::Utc::now();
        
        // Store updated context
        self.store_context(context).await?;

        Ok(TransferResult {
            success: true,
            new_conversation_id,
            from_channel: from,
            to_channel: to,
            context_preserved: true,
            ai_handoff_summary: Some(handoff_summary),
        })
    }

    /// Analyze sentiment and determine if escalation is needed
    pub async fn should_escalate(&self, conversation_id: &str) -> Result<bool> {
        if !self.config.enable_auto_escalation {
            return Ok(false);
        }

        let context = self.get_context(conversation_id).await?;
        
        if let Some(sentiment) = context.sentiment_score {
            return Ok(sentiment < self.config.escalation_sentiment_threshold);
        }

        Ok(false)
    }

    /// Get recommended next channel based on conversation analysis
    pub async fn recommend_channel(&self, conversation_id: &str) -> Result<Channel> {
        let context = self.get_context(conversation_id).await?;

        // AI-powered channel recommendation logic
        if let Some(intent) = &context.intent {
            match intent.as_str() {
                "urgent_support" | "complaint" => return Ok(Channel::Voice),
                "transaction" | "payment" => return Ok(Channel::Ussd),
                "notification" => return Ok(Channel::Sms),
                _ => {}
            }
        }

        // Check sentiment for escalation
        if self.should_escalate(conversation_id).await? {
            return Ok(Channel::Voice);
        }

        Ok(context.current_channel)
    }

    // =========================================================================
    // Private Helper Methods
    // =========================================================================

    async fn generate_context_summary(&self, context: &ConversationContext) -> Result<String> {
        // Call Dify AI to generate conversation summary
        let messages: Vec<String> = context
            .message_history
            .iter()
            .map(|m| format!("{}: {}", m.role, m.content))
            .collect();

        let prompt = format!(
            "Summarize this customer conversation for a voice agent handoff. \
             Include key issues, customer sentiment, and any unresolved matters:\n\n{}",
            messages.join("\n")
        );

        self.call_dify_completion(&prompt).await
    }

    async fn generate_handoff_summary(
        &self,
        context: &ConversationContext,
        from: Channel,
        to: Channel,
    ) -> Result<String> {
        let prompt = format!(
            "Customer is switching from {} to {}. \
             Provide a brief handoff context for the new channel agent:\n\n\
             Previous messages: {:?}\n\
             Customer ID: {}\n\
             Detected intent: {:?}",
            from, to, context.message_history, context.customer_id, context.intent
        );

        self.call_dify_completion(&prompt).await
    }

    async fn call_dify_completion(&self, prompt: &str) -> Result<String> {
        // Call Dify AI API for text completion
        let response = self
            .http_client
            .post(format!("{}/v1/completion-messages", self.config.dify_api_url))
            .header("Authorization", format!("Bearer {}", self.config.dify_api_key))
            .json(&serde_json::json!({
                "inputs": {},
                "query": prompt,
                "response_mode": "blocking",
                "user": "channel-router"
            }))
            .send()
            .await
            .map_err(|e| BrivasError::Network(e.to_string()))?;

        if !response.status().is_success() {
            // Fallback to basic summary if Dify unavailable
            return Ok("Customer conversation requires attention. See message history for details.".to_string());
        }

        let result: serde_json::Value = response
            .json()
            .await
            .map_err(|e| BrivasError::Network(e.to_string()))?;

        Ok(result["answer"].as_str().unwrap_or("Summary unavailable").to_string())
    }

    async fn initiate_voice_session(&self, session: &VoiceSession) -> Result<()> {
        // Call Voice Switch API to initiate outbound call
        let response = self
            .http_client
            .post(format!("{}/api/v1/calls/outbound", self.config.voice_switch_url))
            .json(&serde_json::json!({
                "session_id": session.session_id,
                "from_conversation": session.from_conversation_id,
                "destination": session.destination,
                "context_summary": session.context_summary,
                "ivr_flow_id": session.ivr_flow_id,
            }))
            .send()
            .await
            .map_err(|e| BrivasError::Network(e.to_string()))?;

        if !response.status().is_success() {
            return Err(BrivasError::Internal("Failed to initiate voice session".to_string()));
        }

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_store_and_retrieve_context() {
        let router = AiChannelRouter::from_env();
        
        let context = ConversationContext {
            conversation_id: "test-123".to_string(),
            customer_id: "cust-456".to_string(),
            current_channel: Channel::Whatsapp,
            message_history: vec![],
            ai_summary: None,
            sentiment_score: None,
            intent: None,
            metadata: HashMap::new(),
            created_at: chrono::Utc::now(),
            updated_at: chrono::Utc::now(),
        };

        router.store_context(context.clone()).await.unwrap();
        let retrieved = router.get_context("test-123").await.unwrap();
        
        assert_eq!(retrieved.conversation_id, "test-123");
        assert_eq!(retrieved.current_channel, Channel::Whatsapp);
    }

    #[test]
    fn test_channel_display() {
        assert_eq!(Channel::Whatsapp.to_string(), "whatsapp");
        assert_eq!(Channel::Voice.to_string(), "voice");
        assert_eq!(Channel::Sms.to_string(), "sms");
    }
}
