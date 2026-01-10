//! Convergent Billing Types
//!
//! World-class convergent billing data structures supporting:
//! - Voice (local, long-distance, international, toll-free)
//! - SMS (local, international, premium, A2P)
//! - USSD (session-based, menu interactions)
//! - Data (prepaid, postpaid, quota-based)
//! - VAS (content, subscriptions, one-time purchases)
//! - Any custom billable service
//!
//! Performance Target: 1M+ ratings/second

use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use std::collections::HashMap;

// =============================================================================
// CORE BILLABLE EVENTS
// =============================================================================

/// Universal Billable Event - the core unit of all billing
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BillableEvent {
    pub id: Uuid,
    pub event_type: BillableEventType,
    pub account_id: Uuid,
    pub subscriber_id: Option<String>,  // MSISDN, SIP URI, Account ID
    pub timestamp: DateTime<Utc>,
    pub end_timestamp: Option<DateTime<Utc>>,
    pub quantity: BillableQuantity,
    pub source: String,
    pub destination: String,
    pub carrier_id: Option<Uuid>,
    pub pop_id: String,
    pub session_id: Option<String>,
    pub correlation_id: Option<String>,
    pub metadata: HashMap<String, serde_json::Value>,
    pub rated: Option<RatedEvent>,
    pub status: EventStatus,
}

/// All billable event types across convergent services
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BillableEventType {
    // Voice Services
    VoiceLocal,
    VoiceLongDistance,
    VoiceInternational,
    VoiceTollFree,
    VoicePremium,
    VoiceCallback,
    VoiceConference,
    VoiceIvr,
    
    // SMS Services
    SmsLocal,
    SmsInternational,
    SmsPremium,
    SmsA2P,           // Application-to-Person
    SmsP2A,           // Person-to-Application
    SmsBulk,
    SmsFlash,
    
    // USSD Services
    UssdSession,
    UssdMenuInteraction,
    UssdPush,
    UssdCallback,
    
    // Data Services
    DataMobile,
    DataRoaming,
    DataWifi,
    DataBundle,
    DataPayAsYouGo,
    
    // Messaging Services
    RcsMessage,
    WhatsAppMessage,
    TelegramMessage,
    ViberMessage,
    
    // VAS Services
    ContentDownload,
    Subscription,
    SubscriptionRenewal,
    MobilePayment,
    Topup,
    Transfer,
    
    // Custom/Other
    Custom(u32),  // For extensibility
}

/// Billable quantity supporting multiple units
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BillableQuantity {
    pub value: Decimal,
    pub unit: BillingUnit,
}

/// All possible billing units
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum BillingUnit {
    // Time-based
    Seconds,
    Minutes,
    Hours,
    
    // Message-based
    Messages,
    Segments,       // For long SMS
    Characters,
    
    // Data-based
    Bytes,
    Kilobytes,
    Megabytes,
    Gigabytes,
    
    // Session-based
    Sessions,
    Interactions,
    
    // Currency/credit
    Units,          // Generic billable units
    Credits,        // Platform credits
}

/// Rated event result
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RatedEvent {
    pub gross_amount: Decimal,
    pub discount_amount: Decimal,
    pub tax_amount: Decimal,
    pub net_amount: Decimal,
    pub currency: String,
    pub rate_plan_id: Uuid,
    pub rate_id: Uuid,
    pub rated_at: DateTime<Utc>,
    pub rating_details: RatingDetails,
}

/// Detailed rating breakdown
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RatingDetails {
    pub unit_rate: Decimal,
    pub rated_units: Decimal,
    pub minimum_charge: Decimal,
    pub connection_fee: Decimal,
    pub surcharges: Vec<Surcharge>,
    pub discounts: Vec<Discount>,
    pub taxes: Vec<Tax>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Surcharge {
    pub name: String,
    pub amount: Decimal,
    pub percentage: Option<Decimal>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Discount {
    pub name: String,
    pub discount_type: DiscountType,
    pub value: Decimal,
    pub applied_amount: Decimal,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum DiscountType {
    Percentage,
    FixedAmount,
    VolumeDiscount,
    LoyaltyDiscount,
    PromotionalDiscount,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Tax {
    pub name: String,
    pub rate: Decimal,
    pub amount: Decimal,
    pub jurisdiction: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum EventStatus {
    Pending,
    Rated,
    Authorized,
    Charged,
    Failed,
    Disputed,
    Refunded,
    Cancelled,
}

// =============================================================================
// RATE PLANS & TARIFFS
// =============================================================================

/// Comprehensive rate plan supporting all service types
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RatePlan {
    pub id: Uuid,
    pub name: String,
    pub description: String,
    pub plan_type: RatePlanType,
    pub currency: String,
    pub valid_from: DateTime<Utc>,
    pub valid_until: Option<DateTime<Utc>>,
    pub priority: i32,
    pub tariffs: Vec<Tariff>,
    pub bundles: Vec<Bundle>,
    pub discounts: Vec<PlanDiscount>,
    pub taxes: Vec<TaxRule>,
    pub metadata: HashMap<String, serde_json::Value>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RatePlanType {
    Prepaid,
    Postpaid,
    Hybrid,
    Enterprise,
    Wholesale,
    Revenue_Share,
}

/// Tariff definition for specific service/destination
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Tariff {
    pub id: Uuid,
    pub name: String,
    pub event_types: Vec<BillableEventType>,
    pub destination_pattern: Option<String>,  // Regex for matching destinations
    pub time_of_day: Option<TimeOfDayRule>,
    pub day_of_week: Option<Vec<u8>>,         // 0=Sunday, 6=Saturday
    
    // Pricing
    pub unit_rate: Decimal,
    pub billing_unit: BillingUnit,
    pub billing_increment: u32,               // Minimum billable units (e.g., 6-second billing)
    pub minimum_charge: Decimal,
    pub connection_fee: Decimal,
    pub maximum_charge: Option<Decimal>,
    
    pub priority: i32,
    pub valid_from: DateTime<Utc>,
    pub valid_until: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TimeOfDayRule {
    pub start_hour: u8,
    pub end_hour: u8,
    pub time_zone: String,
}

/// Service bundle (e.g., 500 SMS + 1GB data + 100 min voice)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Bundle {
    pub id: Uuid,
    pub name: String,
    pub price: Decimal,
    pub currency: String,
    pub validity_days: u32,
    pub allowances: Vec<BundleAllowance>,
    pub rollover_enabled: bool,
    pub auto_renew: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BundleAllowance {
    pub event_type: BillableEventType,
    pub quantity: Decimal,
    pub unit: BillingUnit,
    pub used: Decimal,
    pub remaining: Decimal,
    pub destination_pattern: Option<String>,  // e.g., "local_only", "international"
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PlanDiscount {
    pub id: Uuid,
    pub name: String,
    pub discount_type: DiscountType,
    pub value: Decimal,
    pub conditions: DiscountConditions,
    pub valid_from: DateTime<Utc>,
    pub valid_until: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DiscountConditions {
    pub minimum_spend: Option<Decimal>,
    pub minimum_volume: Option<u64>,
    pub event_types: Option<Vec<BillableEventType>>,
    pub time_of_day: Option<TimeOfDayRule>,
    pub loyalty_days: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TaxRule {
    pub id: Uuid,
    pub name: String,
    pub tax_type: TaxType,
    pub rate: Decimal,
    pub jurisdiction: String,
    pub event_types: Option<Vec<BillableEventType>>,
    pub inclusive: bool,  // Tax included in price or added on top
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum TaxType {
    VAT,
    GST,
    ServiceTax,
    WHTax,
    ExciseDuty,
    Custom,
}

// =============================================================================
// ACCOUNTS & BALANCES
// =============================================================================

/// Convergent account supporting multiple services
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Account {
    pub id: Uuid,
    pub external_id: String,
    pub account_type: AccountType,
    pub billing_type: BillingType,
    pub status: AccountStatus,
    pub name: String,
    pub currency: String,
    pub rate_plan_id: Uuid,
    pub credit_limit: Decimal,
    pub created_at: DateTime<Utc>,
    pub metadata: HashMap<String, serde_json::Value>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum AccountType {
    Individual,
    Business,
    Enterprise,
    Reseller,
    Carrier,
    Internal,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum BillingType {
    Prepaid,
    Postpaid,
    Hybrid,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum AccountStatus {
    Active,
    Suspended,
    Barred,
    Closed,
    PendingActivation,
}

/// Multi-currency, multi-purpose balance
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Balance {
    pub id: Uuid,
    pub account_id: Uuid,
    pub balance_type: BalanceType,
    pub currency: String,
    pub available: Decimal,
    pub reserved: Decimal,
    pub credit_limit: Decimal,
    pub effective_balance: Decimal,  // available - reserved + credit_limit
    pub valid_from: DateTime<Utc>,
    pub valid_until: Option<DateTime<Utc>>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum BalanceType {
    Main,           // Primary monetary balance
    Bonus,          // Promotional balance
    Voice,          // Voice minutes balance
    Sms,            // SMS balance
    Data,           // Data balance
    Loyalty,        // Loyalty points
    Commission,     // Reseller commission
    Custom(u32),    // Extensible
}

/// Real-time reservation for prepaid charging
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Reservation {
    pub id: Uuid,
    pub account_id: Uuid,
    pub balance_type: BalanceType,
    pub amount: Decimal,
    pub event_id: Uuid,
    pub status: ReservationStatus,
    pub expires_at: DateTime<Utc>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ReservationStatus {
    Active,
    Committed,
    Released,
    Expired,
}

// =============================================================================
// INVOICING
// =============================================================================

/// Comprehensive invoice
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Invoice {
    pub id: Uuid,
    pub invoice_number: String,
    pub account_id: Uuid,
    pub billing_period_start: DateTime<Utc>,
    pub billing_period_end: DateTime<Utc>,
    
    // Amounts
    pub subtotal: Decimal,
    pub discount_total: Decimal,
    pub tax_total: Decimal,
    pub total: Decimal,
    pub currency: String,
    
    // Status
    pub status: InvoiceStatus,
    pub due_date: DateTime<Utc>,
    pub paid_amount: Decimal,
    pub outstanding: Decimal,
    
    // Details
    pub line_items: Vec<InvoiceLineItem>,
    pub payments: Vec<PaymentRecord>,
    
    pub created_at: DateTime<Utc>,
    pub finalized_at: Option<DateTime<Utc>>,
    pub pdf_url: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum InvoiceStatus {
    Draft,
    Finalized,
    Sent,
    PartiallyPaid,
    Paid,
    Overdue,
    Cancelled,
    WrittenOff,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InvoiceLineItem {
    pub id: Uuid,
    pub event_type: BillableEventType,
    pub description: String,
    pub quantity: Decimal,
    pub unit: BillingUnit,
    pub unit_rate: Decimal,
    pub gross_amount: Decimal,
    pub discount_amount: Decimal,
    pub tax_amount: Decimal,
    pub net_amount: Decimal,
    pub period_start: DateTime<Utc>,
    pub period_end: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaymentRecord {
    pub id: Uuid,
    pub amount: Decimal,
    pub currency: String,
    pub payment_method: PaymentMethod,
    pub reference: String,
    pub status: PaymentStatus,
    pub paid_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PaymentMethod {
    BankTransfer,
    CreditCard,
    DebitCard,
    MobileMoney,
    USSD,
    WalletBalance,
    Commission,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PaymentStatus {
    Pending,
    Completed,
    Failed,
    Refunded,
}

// =============================================================================
// RATING ENGINE INTERFACES
// =============================================================================

/// Real-time rating request
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RatingRequest {
    pub event: BillableEvent,
    pub rating_mode: RatingMode,
    pub reserve_balance: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RatingMode {
    Online,     // Real-time, synchronous
    Offline,    // Batch, asynchronous
    Simulation, // Pricing preview
}

/// Real-time rating response
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RatingResponse {
    pub event_id: Uuid,
    pub success: bool,
    pub rated_event: Option<RatedEvent>,
    pub reservation_id: Option<Uuid>,
    pub error: Option<RatingError>,
    pub processing_time_us: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RatingError {
    pub code: RatingErrorCode,
    pub message: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RatingErrorCode {
    InsufficientBalance,
    AccountSuspended,
    RatePlanNotFound,
    TariffNotFound,
    InvalidDestination,
    QuotaExceeded,
    ServiceNotAllowed,
    SystemError,
}

// =============================================================================
// MEDIATION & CDR
// =============================================================================

/// Raw CDR from network elements
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RawCdr {
    pub id: Uuid,
    pub source_system: String,
    pub raw_data: serde_json::Value,
    pub received_at: DateTime<Utc>,
    pub processed_at: Option<DateTime<Utc>>,
    pub status: CdrStatus,
    pub billable_event_id: Option<Uuid>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum CdrStatus {
    Received,
    Validated,
    Enriched,
    Rated,
    Billed,
    Rejected,
    Duplicate,
}

// =============================================================================
// ANALYTICS & REPORTING
// =============================================================================

/// Revenue summary by service type
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RevenueSummary {
    pub period_start: DateTime<Utc>,
    pub period_end: DateTime<Utc>,
    pub currency: String,
    pub total_revenue: Decimal,
    pub by_service: HashMap<BillableEventType, Decimal>,
    pub by_account_type: HashMap<AccountType, Decimal>,
    pub event_count: u64,
}

/// Usage summary for an account
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UsageSummary {
    pub account_id: Uuid,
    pub period_start: DateTime<Utc>,
    pub period_end: DateTime<Utc>,
    pub usage_by_type: HashMap<BillableEventType, UsageDetail>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UsageDetail {
    pub quantity: Decimal,
    pub unit: BillingUnit,
    pub amount: Decimal,
    pub currency: String,
    pub event_count: u64,
}
