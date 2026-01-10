//! API Handlers for Voice/IVR endpoints
//!
//! Implementation of Flash Call, IVR, and Campaign APIs.

use axum::{
    extract::{State},
    http::StatusCode,
    response::IntoResponse,
    Json,
};
use serde::{Deserialize};

use crate::flash_call::{FlashCallRequest, FlashCallService};
use crate::ivr::IvrEngine;

#[derive(Clone)]
pub struct AppState {
    pub flash_call: FlashCallService,
    pub ivr: IvrEngine,
}

// =============================================================================
// Health Handlers
// =============================================================================

pub async fn health_check() -> impl IntoResponse {
    (StatusCode::OK, Json(serde_json::json!({ "status": "healthy" })))
}

pub async fn ready_check() -> impl IntoResponse {
    (StatusCode::OK, Json(serde_json::json!({ "status": "ready" })))
}

// =============================================================================
// Flash Call Handlers
// =============================================================================

pub async fn initiate_flash_call(
    State(state): State<AppState>,
    Json(req): Json<FlashCallRequest>,
) -> impl IntoResponse {
    match state.flash_call.initiate(req).await {
        Ok(res) => (StatusCode::OK, Json(serde_json::json!(res))),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({ "error": e.to_string() }))),
    }
}

#[derive(Deserialize)]
pub struct VerifyOtpRequest {
    pub request_id: String,
    pub otp: String,
}

pub async fn verify_flash_call(
    State(state): State<AppState>,
    Json(req): Json<VerifyOtpRequest>,
) -> impl IntoResponse {
    match state.flash_call.verify_otp(&req.request_id, &req.otp).await {
        Ok(res) => (StatusCode::OK, Json(serde_json::json!(res))),
        Err(e) => (StatusCode::BAD_REQUEST, Json(serde_json::json!({ "error": e.to_string() }))),
    }
}

// =============================================================================
// IVR Handlers
// =============================================================================

/*
   Note: IVR Flow creation usually happens via a more complex builder or UI.
   Here we provide basic listing and triggering.
*/

pub async fn list_ivr_flows(
    State(state): State<AppState>,
) -> impl IntoResponse {
    let flows = state.ivr.list_flows();
    (StatusCode::OK, Json(serde_json::json!({ "flows": flows })))
}

#[derive(Deserialize)]
pub struct TriggerIvrRequest {
    pub call_id: String,
    pub flow_id: String,
}

pub async fn trigger_ivr_flow(
    State(state): State<AppState>,
    Json(req): Json<TriggerIvrRequest>,
) -> impl IntoResponse {
    match state.ivr.start_session(&req.call_id, &req.flow_id).await {
        Ok(session_id) => (StatusCode::OK, Json(serde_json::json!({ "session_id": session_id }))),
        Err(e) => (StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({ "error": e.to_string() }))),
    }
}
