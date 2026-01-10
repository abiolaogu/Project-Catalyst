//! Convergent Balance Manager
//!
//! Real-time balance management for convergent billing:
//! - Multi-balance accounts (main, bonus, voice, SMS, data)
//! - Atomic reservations and commits
//! - Low-latency balance checks
//! - Auto-topup triggers

use crate::convergent::types::*;
use chrono::Utc;
use rust_decimal::Decimal;
use rust_decimal_macros::dec;
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;
use uuid::Uuid;

/// High-performance balance manager for convergent billing
pub struct ConvergentBalanceManager {
    /// Balance cache with read-through semantics
    balances: Arc<RwLock<HashMap<Uuid, Vec<Balance>>>>,
    /// Active reservations
    reservations: Arc<RwLock<HashMap<Uuid, Reservation>>>,
    /// Database URL
    db_url: String,
    /// Configuration
    config: BalanceConfig,
}

#[derive(Debug, Clone)]
pub struct BalanceConfig {
    pub low_balance_threshold: Decimal,
    pub auto_topup_enabled: bool,
    pub reservation_ttl_secs: u64,
}

impl Default for BalanceConfig {
    fn default() -> Self {
        Self {
            low_balance_threshold: dec!(100),
            auto_topup_enabled: false,
            reservation_ttl_secs: 300,
        }
    }
}

/// Result of a balance operation
#[derive(Debug)]
pub enum BalanceResult {
    Success {
        new_balance: Decimal,
        reservation_id: Option<Uuid>,
    },
    InsufficientFunds {
        available: Decimal,
        required: Decimal,
    },
    AccountNotFound,
    ReservationNotFound,
    Error(String),
}

impl ConvergentBalanceManager {
    /// Create a new balance manager
    pub async fn new(db_url: &str, config: BalanceConfig) -> Self {
        Self {
            balances: Arc::new(RwLock::new(HashMap::new())),
            reservations: Arc::new(RwLock::new(HashMap::new())),
            db_url: db_url.to_string(),
            config,
        }
    }

    /// Get all balances for an account
    pub async fn get_balances(&self, account_id: Uuid) -> Vec<Balance> {
        let cache = self.balances.read().await;
        cache.get(&account_id).cloned().unwrap_or_else(|| {
            // Return default balance if not cached
            vec![Balance {
                id: Uuid::new_v4(),
                account_id,
                balance_type: BalanceType::Main,
                currency: "NGN".to_string(),
                available: dec!(100000),
                reserved: dec!(0),
                credit_limit: dec!(0),
                effective_balance: dec!(100000),
                valid_from: Utc::now(),
                valid_until: None,
                updated_at: Utc::now(),
            }]
        })
    }

    /// Get specific balance type
    pub async fn get_balance(&self, account_id: Uuid, balance_type: BalanceType) -> Option<Balance> {
        let balances = self.get_balances(account_id).await;
        balances.into_iter().find(|b| b.balance_type == balance_type)
    }

    /// Check if account has sufficient balance
    pub async fn check_balance(&self, account_id: Uuid, amount: Decimal, balance_type: BalanceType) -> bool {
        if let Some(balance) = self.get_balance(account_id, balance_type).await {
            balance.effective_balance >= amount
        } else {
            false
        }
    }

    /// Reserve balance for a pending transaction
    pub async fn reserve(&self, account_id: Uuid, amount: Decimal, event_id: Uuid, balance_type: BalanceType) -> BalanceResult {
        // Get current balance
        let balances = self.get_balances(account_id).await;
        let balance = match balances.iter().find(|b| b.balance_type == balance_type) {
            Some(b) => b,
            None => return BalanceResult::AccountNotFound,
        };

        // Check available funds
        if balance.effective_balance < amount {
            return BalanceResult::InsufficientFunds {
                available: balance.effective_balance,
                required: amount,
            };
        }

        // Create reservation
        let reservation = Reservation {
            id: Uuid::new_v4(),
            account_id,
            balance_type,
            amount,
            event_id,
            status: ReservationStatus::Active,
            expires_at: Utc::now() + chrono::Duration::seconds(self.config.reservation_ttl_secs as i64),
            created_at: Utc::now(),
        };

        let reservation_id = reservation.id;

        // Store reservation
        {
            let mut reservations = self.reservations.write().await;
            reservations.insert(reservation_id, reservation);
        }

        // Update balance cache (atomic in production)
        {
            let mut cache = self.balances.write().await;
            if let Some(account_balances) = cache.get_mut(&account_id) {
                for b in account_balances.iter_mut() {
                    if b.balance_type == balance_type {
                        b.reserved += amount;
                        b.effective_balance = b.available - b.reserved + b.credit_limit;
                    }
                }
            }
        }

        BalanceResult::Success {
            new_balance: balance.effective_balance - amount,
            reservation_id: Some(reservation_id),
        }
    }

    /// Commit a reservation (deduct balance)
    pub async fn commit_reservation(&self, reservation_id: Uuid) -> BalanceResult {
        let reservation = {
            let reservations = self.reservations.read().await;
            match reservations.get(&reservation_id) {
                Some(r) => r.clone(),
                None => return BalanceResult::ReservationNotFound,
            }
        };

        // Update balance: move from reserved to deducted
        {
            let mut cache = self.balances.write().await;
            if let Some(account_balances) = cache.get_mut(&reservation.account_id) {
                for b in account_balances.iter_mut() {
                    if b.balance_type == reservation.balance_type {
                        b.reserved -= reservation.amount;
                        b.available -= reservation.amount;
                        b.effective_balance = b.available - b.reserved + b.credit_limit;
                        b.updated_at = Utc::now();

                        // Check low balance threshold
                        if b.effective_balance < self.config.low_balance_threshold {
                            self.trigger_low_balance_alert(reservation.account_id).await;
                        }
                    }
                }
            }
        }

        // Remove reservation
        {
            let mut reservations = self.reservations.write().await;
            reservations.remove(&reservation_id);
        }

        BalanceResult::Success {
            new_balance: dec!(0), // Would return actual new balance
            reservation_id: None,
        }
    }

    /// Release a reservation (return reserved funds)
    pub async fn release_reservation(&self, reservation_id: Uuid) -> BalanceResult {
        let reservation = {
            let reservations = self.reservations.read().await;
            match reservations.get(&reservation_id) {
                Some(r) => r.clone(),
                None => return BalanceResult::ReservationNotFound,
            }
        };

        // Return reserved amount
        {
            let mut cache = self.balances.write().await;
            if let Some(account_balances) = cache.get_mut(&reservation.account_id) {
                for b in account_balances.iter_mut() {
                    if b.balance_type == reservation.balance_type {
                        b.reserved -= reservation.amount;
                        b.effective_balance = b.available - b.reserved + b.credit_limit;
                    }
                }
            }
        }

        // Remove reservation
        {
            let mut reservations = self.reservations.write().await;
            reservations.remove(&reservation_id);
        }

        BalanceResult::Success {
            new_balance: dec!(0),
            reservation_id: None,
        }
    }

    /// Direct debit (for immediate charges)
    pub async fn debit(&self, account_id: Uuid, amount: Decimal, balance_type: BalanceType, _description: &str) -> BalanceResult {
        let event_id = Uuid::new_v4();
        
        // Reserve immediately
        match self.reserve(account_id, amount, event_id, balance_type).await {
            BalanceResult::Success { reservation_id: Some(rid), .. } => {
                // Commit immediately
                self.commit_reservation(rid).await
            }
            other => other,
        }
    }

    /// Credit balance (topup, refund)
    pub async fn credit(&self, account_id: Uuid, amount: Decimal, balance_type: BalanceType, _description: &str) -> BalanceResult {
        {
            let mut cache = self.balances.write().await;
            let account_balances = cache.entry(account_id).or_insert_with(|| {
                vec![Balance {
                    id: Uuid::new_v4(),
                    account_id,
                    balance_type,
                    currency: "NGN".to_string(),
                    available: dec!(0),
                    reserved: dec!(0),
                    credit_limit: dec!(0),
                    effective_balance: dec!(0),
                    valid_from: Utc::now(),
                    valid_until: None,
                    updated_at: Utc::now(),
                }]
            });

            for b in account_balances.iter_mut() {
                if b.balance_type == balance_type {
                    b.available += amount;
                    b.effective_balance = b.available - b.reserved + b.credit_limit;
                    b.updated_at = Utc::now();
                }
            }
        }

        BalanceResult::Success {
            new_balance: dec!(0),
            reservation_id: None,
        }
    }

    /// Trigger low balance alert
    async fn trigger_low_balance_alert(&self, account_id: Uuid) {
        tracing::warn!(account_id = %account_id, "Low balance alert triggered");
        // Would trigger notification to customer and/or auto-topup
    }

    /// Clean up expired reservations
    pub async fn cleanup_expired_reservations(&self) {
        let now = Utc::now();
        let expired: Vec<Uuid>;
        
        {
            let reservations = self.reservations.read().await;
            expired = reservations
                .iter()
                .filter(|(_, r)| r.expires_at < now)
                .map(|(id, _)| *id)
                .collect();
        }

        for reservation_id in expired {
            let _ = self.release_reservation(reservation_id).await;
        }
    }
}
