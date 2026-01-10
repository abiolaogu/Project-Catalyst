# Voice-Switch-IM Administrator Manual

## Version 2.0 | Enterprise VoIP Platform

---

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [System Architecture](#system-architecture)
4. [Dashboard Overview](#dashboard-overview)
5. [Carrier Management](#carrier-management)
6. [Route Configuration](#route-configuration)
7. [User & Account Management](#user--account-management)
8. [Billing Administration](#billing-administration)
9. [Security Configuration](#security-configuration)
10. [Monitoring & Analytics](#monitoring--analytics)
11. [System Maintenance](#system-maintenance)
12. [Troubleshooting](#troubleshooting)
13. [API Reference](#api-reference)

---

## 1. Introduction

### 1.1 Purpose
This manual provides comprehensive guidance for system administrators managing the Voice-Switch-IM platform. As an administrator, you have full access to all system features including carrier management, routing configuration, user administration, billing setup, and security controls.

### 1.2 Scope
This document covers:
- Platform administration and configuration
- Carrier and route management
- User and account provisioning
- Billing system administration
- Security and fraud prevention
- Monitoring and troubleshooting

### 1.3 Prerequisites
- Understanding of VoIP/SIP protocols
- Familiarity with telecom billing concepts
- Basic knowledge of network administration
- Access credentials with Administrator role

---

## 2. Getting Started

### 2.1 Accessing the Admin Portal

1. Open your web browser and navigate to:
   ```
   https://your-domain.com/admin
   ```

2. Enter your administrator credentials:
   - Username: Your assigned admin email
   - Password: Your secure password
   - MFA Code: If two-factor authentication is enabled

3. Click **Sign In** to access the dashboard

### 2.2 Initial System Setup

#### Step 1: Configure System Settings
Navigate to **Settings > System Configuration**

| Setting | Description | Default |
|---------|-------------|---------|
| Company Name | Your organization name | - |
| Time Zone | System-wide time zone | UTC |
| Currency | Primary billing currency | USD |
| Date Format | Display format for dates | YYYY-MM-DD |
| Session Timeout | Admin session timeout | 30 minutes |

#### Step 2: Set Up Email Notifications
Navigate to **Settings > Notifications**

```yaml
SMTP Configuration:
  Host: smtp.your-provider.com
  Port: 587
  Security: TLS
  Username: notifications@your-domain.com
  Password: ********
  From Address: no-reply@your-domain.com
```

#### Step 3: Configure Database Connections
Navigate to **Settings > Database**

- Primary Database: PostgreSQL/YugabyteDB
- Cache Layer: DragonflyDB/Redis
- Analytics: kdb+ (optional)

### 2.3 Admin Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│  VOICE-SWITCH-IM          [Search]    [Notifications] [User]│
├─────────────┬───────────────────────────────────────────────┤
│             │                                               │
│  Dashboard  │   Network Overview                            │
│  Carriers   │   ┌──────────┬──────────┬──────────┐         │
│  Routes     │   │ Active   │ Total    │ Calls    │         │
│  Accounts   │   │ Carriers │ Routes   │ Today    │         │
│  Billing    │   │    12    │    156   │  45,230  │         │
│  CDRs       │   └──────────┴──────────┴──────────┘         │
│  Analytics  │                                               │
│  Security   │   [Traffic Graph]                             │
│  Settings   │                                               │
│             │                                               │
└─────────────┴───────────────────────────────────────────────┘
```

---

## 3. System Architecture

### 3.1 Component Overview

```
                     ┌─────────────────┐
                     │  Load Balancer  │
                     └────────┬────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
        ┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
        │  API      │  │  API      │  │  API      │
        │  Server 1 │  │  Server 2 │  │  Server N │
        └─────┬─────┘  └─────┬─────┘  └─────┬─────┘
              │               │               │
              └───────────────┼───────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
  ┌─────▼─────┐        ┌─────▼─────┐        ┌─────▼─────┐
  │ PostgreSQL│        │  Redis    │        │   kdb+    │
  │ (Primary) │        │  (Cache)  │        │(Analytics)│
  └───────────┘        └───────────┘        └───────────┘
```

### 3.2 Service Ports

| Service | Port | Protocol | Purpose |
|---------|------|----------|---------|
| API Server | 8080 | HTTP/HTTPS | REST API |
| PostgreSQL | 5432 | TCP | Primary database |
| Redis | 6379 | TCP | Caching |
| kdb+ Gateway | 5010 | TCP | Analytics queries |
| Prometheus | 9090 | HTTP | Metrics |
| Grafana | 3000 | HTTP | Dashboards |

---

## 4. Dashboard Overview

### 4.1 Key Performance Indicators (KPIs)

#### Real-Time Metrics
- **Active Calls**: Current concurrent calls
- **CPS (Calls Per Second)**: Call attempt rate
- **ASR (Answer Seizure Ratio)**: Call success rate (target: >50%)
- **ACD (Average Call Duration)**: Mean call length
- **PDD (Post Dial Delay)**: Time to connect (target: <3s)

#### Financial Metrics
- **Revenue Today**: Total billed amount
- **Cost Today**: Carrier costs
- **Margin**: Revenue - Cost
- **Outstanding Balance**: Unpaid invoices

### 4.2 Traffic Graphs

The dashboard displays real-time traffic visualization:

```
Calls Per Hour (Last 24h)
    │
3000├────────────────────────────────────
    │                    ████
2500├──────────────────██████████────────
    │                ████████████████
2000├────────────████████████████████────
    │          ██████████████████████████
1500├────────██████████████████████████──
    │      ████████████████████████████
1000├────████████████████████████████────
    │  ████████████████████████████
 500├████████████████████████████────────
    │████████████████████████████
   0└────┬────┬────┬────┬────┬────┬────┬─
        0    4    8   12   16   20   24
```

---

## 5. Carrier Management

### 5.1 Adding a New Carrier

Navigate to **Carriers > Add New Carrier**

#### Basic Information
```
Name:           Carrier ABC
IP Address:     203.0.113.50
Port:           5060
Transport:      UDP | TCP | TLS
Protocol:       SIP | H.323
Status:         ACTIVE
```

#### Authentication Settings
```
Authentication Method:
  ○ None (IP-based)
  ● Digest Authentication
  ○ Certificate-based (TLS)

Username:       carrier_abc
Password:       ********
Realm:          sip.carrier-abc.com
```

#### Capacity Settings
```
Max Concurrent Calls:    500
CPS Limit:               50
Failover Threshold:      3
Retry Interval:          30 seconds
```

#### Codec Configuration
```
Codec Priority:
  1. G.729      ☑ Enabled
  2. G.711 PCMU ☑ Enabled
  3. G.711 PCMA ☑ Enabled
  4. G.722      ☐ Disabled
  5. OPUS       ☐ Disabled

DTMF Mode:
  ● RFC 2833
  ○ SIP INFO
  ○ In-band
```

### 5.2 Carrier Status Management

| Status | Description | Actions |
|--------|-------------|---------|
| ACTIVE | Carrier accepting traffic | Route calls |
| INACTIVE | Manually disabled | No traffic |
| SUSPENDED | Payment/compliance issue | No traffic |
| TESTING | Under evaluation | Test calls only |

### 5.3 Carrier Performance Monitoring

```sql
-- View carrier statistics
GET /api/v1/carriers/{id}/stats?start_date=2024-01-01&end_date=2024-01-31

Response:
{
  "carrier_id": "uuid",
  "period": {
    "start": "2024-01-01",
    "end": "2024-01-31"
  },
  "metrics": {
    "attempts": 125000,
    "answered": 100000,
    "asr": 0.80,
    "acd": 185,
    "avg_pdd": 2100,
    "revenue": 15000.00,
    "cost": 10000.00,
    "margin": 5000.00
  }
}
```

---

## 6. Route Configuration

### 6.1 Routing Concepts

#### Route Priority
Routes are evaluated in priority order (1 = highest):
```
Priority 1: Premium carriers (best quality)
Priority 2: Standard carriers
Priority 3: Budget carriers
Priority 4: Failover carriers
```

#### Routing Algorithms

| Algorithm | Description | Use Case |
|-----------|-------------|----------|
| LCR | Least Cost Routing | Cost optimization |
| QUALITY | Quality-based | Premium traffic |
| PRIORITY | Static priority | Guaranteed paths |
| WEIGHT | Weighted distribution | Load balancing |
| ROUND_ROBIN | Sequential rotation | Equal distribution |
| FAILOVER | Backup activation | High availability |

### 6.2 Creating Routes

Navigate to **Routes > Add New Route**

```yaml
Route Configuration:
  Name: US Mobile Premium
  Prefix: 1310        # Los Angeles mobile
  Carrier: Carrier ABC
  Priority: 1
  Rate: 0.025 USD/min

  Scheduling:
    Effective From: 2024-01-01
    Expires: 2024-12-31
    Time Restrictions:
      - Weekdays: 09:00-18:00
      - Weekend: All day
```

### 6.3 Least Cost Routing (LCR)

LCR calculates optimal routes using weighted scoring:

```
Score = (1 - Cost_Weight) * Quality_Score + Cost_Weight * Cost_Score

Where:
- Quality_Score = ASR * 0.4 + (1 - PDD/5000) * 0.3 + ACD_Factor * 0.3
- Cost_Score = 1 - (Rate / Max_Rate)
- Cost_Weight = System configuration (default: 0.7)
```

### 6.4 Route Testing

Before activating routes, test them:

```bash
# CLI Test
./voiceswitch route test --prefix 13105551234 --debug

# Expected Output
Testing route for prefix: 13105551234
Matching routes found: 3
  1. US Mobile Premium (Carrier ABC) - Score: 0.85
  2. US National (Carrier XYZ) - Score: 0.72
  3. US Failover (Carrier DEF) - Score: 0.60
Selected route: US Mobile Premium
```

---

## 7. User & Account Management

### 7.1 Account Types

| Type | Description | Typical Use |
|------|-------------|-------------|
| CUSTOMER | End subscriber | Individual users |
| VENDOR | Upstream provider | Carrier interconnects |
| RESELLER | Wholesale partner | Sub-accounts |
| RETAIL | Direct customers | Business accounts |

### 7.2 Creating Accounts

Navigate to **Accounts > Create New**

```yaml
Account Information:
  Type: RESELLER
  Company Name: ABC Telecom
  Email: admin@abctelecom.com
  Phone: +1-555-0100

Billing Configuration:
  Billing Type: POSTPAID
  Credit Limit: 10000.00 USD
  Payment Terms: NET30
  Tax Exempt: No

Technical Settings:
  Max Concurrent Calls: 200
  CPS Limit: 20
  IP Whitelist:
    - 198.51.100.0/24
    - 203.0.113.0/24
```

### 7.3 Account Hierarchy

```
                    ┌─────────────┐
                    │   Master    │
                    │   Account   │
                    └──────┬──────┘
                           │
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
    │  Reseller   │ │  Reseller   │ │  Reseller   │
    │  Account A  │ │  Account B  │ │  Account C  │
    └──────┬──────┘ └──────┬──────┘ └─────────────┘
           │               │
    ┌──────┴──────┐ ┌──────┴──────┐
    │   Retail    │ │   Retail    │
    │  Sub-accts  │ │  Sub-accts  │
    └─────────────┘ └─────────────┘
```

### 7.4 User Roles & Permissions

| Role | Carriers | Routes | Billing | Users | Settings |
|------|----------|--------|---------|-------|----------|
| Super Admin | Full | Full | Full | Full | Full |
| Admin | Full | Full | View | Manage | Limited |
| Billing Admin | View | View | Full | None | None |
| NOC Operator | View | Manage | None | None | None |
| Read Only | View | View | View | None | None |

---

## 8. Billing Administration

### 8.1 Rate Plan Management

Navigate to **Billing > Rate Plans**

#### Creating a Rate Plan
```yaml
Rate Plan Details:
  Name: Premium US Plan
  Currency: USD
  Billing Increment: 6 seconds
  Minimum Duration: 6 seconds
  Connection Fee: 0.00

Rates:
  - Prefix: 1       Rate: 0.015  # USA general
  - Prefix: 1212    Rate: 0.018  # NYC
  - Prefix: 1310    Rate: 0.020  # LA
  - Prefix: 1800    Rate: 0.000  # Toll-free
```

### 8.2 Invoice Generation

Navigate to **Billing > Invoices > Generate**

```
Invoice Settings:
  Account:        All accounts
  Period:         2024-01-01 to 2024-01-31
  Due Date:       2024-02-15

  Include:
    ☑ Voice calls
    ☑ SMS charges
    ☑ Monthly fees
    ☑ Tax calculation

  Output:
    ● Generate draft
    ○ Generate and send
```

### 8.3 Payment Processing

```
Payment Methods:
  - Credit Card (Stripe)
  - ACH Transfer
  - Wire Transfer
  - PayPal

Auto-Pay Settings:
  ☑ Enable automatic payments
  Threshold: Balance > $100
  Preferred Method: Credit Card
```

### 8.4 Credit Management

| Action | Trigger | System Response |
|--------|---------|-----------------|
| Warning | 80% credit used | Email notification |
| Alert | 90% credit used | Email + SMS |
| Suspend | 100% credit used | Block outbound calls |
| Terminate | 30 days overdue | Full suspension |

---

## 9. Security Configuration

### 9.1 IP Access Control

Navigate to **Security > IP ACLs**

```yaml
Whitelist Rules:
  - Name: Office Network
    CIDR: 192.168.1.0/24
    Action: ALLOW

  - Name: VPN Gateway
    CIDR: 10.0.0.1/32
    Action: ALLOW

Blacklist Rules:
  - Name: Known Bad Actor
    CIDR: 185.234.0.0/16
    Action: DENY
    Reason: Fraud attempts detected
```

### 9.2 Fraud Detection Rules

Navigate to **Security > Fraud Prevention**

```yaml
Rule: High Volume Alert
  Type: VOLUME
  Threshold: 1000 calls/hour
  Action: ALERT
  Severity: MEDIUM

Rule: Expensive Destination Block
  Type: DESTINATION
  Prefixes: [881, 882, 883]  # Satellite/IRIDIUM
  Action: BLOCK
  Severity: HIGH

Rule: Velocity Check
  Type: VELOCITY
  Threshold: 100 calls/minute
  Window: 5 minutes
  Action: LIMIT
  Severity: HIGH
```

### 9.3 Session Border Controller (SBC) Settings

```yaml
Topology Hiding:
  Strip Via Headers: Yes
  Replace Contact: Yes
  Anonymize From: Yes

NAT Traversal:
  RTP Proxy Mode: AUTO
  STUN Server: stun.l.google.com:19302

DoS Protection:
  Registration Flood Threshold: 100/sec
  Call Flood Threshold: 500/sec
  Ban Duration: 3600 seconds
```

### 9.4 Audit Logging

All administrative actions are logged:

```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "user": "admin@example.com",
  "action": "CARRIER_UPDATE",
  "resource": "carrier:uuid-12345",
  "changes": {
    "status": {
      "old": "ACTIVE",
      "new": "SUSPENDED"
    }
  },
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0..."
}
```

---

## 10. Monitoring & Analytics

### 10.1 Real-Time Monitoring

Navigate to **Analytics > Real-Time**

```
Active Call Monitoring:
┌──────────────────────────────────────────────────────────────┐
│ Call ID      │ From          │ To            │ Duration │ Status │
├──────────────┼───────────────┼───────────────┼──────────┼────────┤
│ call-001     │ +12125551234  │ +442071234567 │ 05:23    │ Active │
│ call-002     │ +14155559876  │ +33123456789  │ 02:15    │ Active │
│ call-003     │ +18005551212  │ +491234567890 │ 00:45    │ Active │
└──────────────┴───────────────┴───────────────┴──────────┴────────┘

Total Active: 156  │  CPS: 12.5  │  ASR: 68%  │  ACD: 180s
```

### 10.2 kdb+ Analytics

Access advanced time-series analytics:

```bash
# Traffic Statistics (last 60 minutes)
GET /api/v1/kdb/traffic?minutes=60

# Carrier Performance
GET /api/v1/kdb/carriers

# QoS Metrics
GET /api/v1/kdb/qos/carrier-uuid

# Fraud Alerts
GET /api/v1/kdb/fraud/alerts
```

### 10.3 Alerting Configuration

Navigate to **Settings > Alerts**

```yaml
Alert Rules:
  - Name: ASR Drop Alert
    Metric: asr
    Condition: < 0.40
    Duration: 5 minutes
    Severity: CRITICAL
    Notify: [ops@example.com, sms:+15551234567]

  - Name: High PDD Warning
    Metric: avg_pdd
    Condition: > 5000
    Duration: 10 minutes
    Severity: WARNING
    Notify: [noc@example.com]
```

### 10.4 Reports

Navigate to **Analytics > Reports**

| Report Type | Description | Schedule |
|-------------|-------------|----------|
| Daily Traffic | Call volumes, ASR, ACD | Daily 6:00 AM |
| Revenue Summary | Billing totals by account | Daily 8:00 AM |
| Carrier Performance | Per-carrier metrics | Weekly Monday |
| Fraud Summary | Blocked calls, alerts | Daily 7:00 AM |
| CDR Export | Full call details | On demand |

---

## 11. System Maintenance

### 11.1 Backup Procedures

```bash
# Database backup (automated daily)
pg_dump -h localhost -U postgres voice_switch > backup_$(date +%Y%m%d).sql

# Configuration backup
tar -czf config_backup_$(date +%Y%m%d).tar.gz /etc/voiceswitch/

# Verify backup integrity
pg_restore --list backup_20240115.sql
```

### 11.2 Database Maintenance

```sql
-- Vacuum and analyze (run weekly)
VACUUM ANALYZE carriers;
VACUUM ANALYZE cdrs;
VACUUM ANALYZE accounts;

-- Check table sizes
SELECT relname, pg_size_pretty(pg_total_relation_size(relid))
FROM pg_catalog.pg_statio_user_tables
ORDER BY pg_total_relation_size(relid) DESC;

-- Archive old CDRs (monthly)
INSERT INTO cdrs_archive SELECT * FROM cdrs WHERE created_at < NOW() - INTERVAL '90 days';
DELETE FROM cdrs WHERE created_at < NOW() - INTERVAL '90 days';
```

### 11.3 Log Management

```yaml
Log Rotation:
  Path: /var/log/voiceswitch/
  Retention: 30 days
  Compression: gzip
  Max Size: 100MB

Log Levels:
  Production: INFO
  Debug: DEBUG (temporary only)

Export to SIEM:
  Format: JSON
  Destination: syslog://siem.example.com:514
```

### 11.4 Health Checks

```bash
# API Health
curl -s http://localhost:8080/health | jq

# Readiness (includes dependency checks)
curl -s http://localhost:8080/ready | jq

# Expected Response
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "checks": {
    "database": "ok",
    "cache": "ok",
    "kdb": "ok"
  }
}
```

---

## 12. Troubleshooting

### 12.1 Common Issues

#### Issue: High Call Failure Rate

**Symptoms:**
- ASR below 40%
- Customer complaints

**Diagnostic Steps:**
1. Check carrier status in dashboard
2. Review SIP error codes in CDRs
3. Verify carrier IP connectivity
4. Check rate plan configuration

**Resolution:**
```bash
# Check carrier connectivity
ping -c 5 203.0.113.50

# Test SIP OPTIONS
sipgrep -d eth0 OPTIONS

# Review recent failures
SELECT sip_code, COUNT(*)
FROM cdrs
WHERE created_at > NOW() - INTERVAL '1 hour'
AND sip_code >= 400
GROUP BY sip_code
ORDER BY COUNT(*) DESC;
```

#### Issue: Billing Discrepancy

**Diagnostic Steps:**
1. Compare CDR totals vs. invoice
2. Check rate plan effective dates
3. Verify timezone settings
4. Review rounding rules

**Resolution:**
```sql
-- Verify CDR billing calculation
SELECT
  call_id,
  duration_seconds,
  rate_per_min,
  (duration_seconds / 60.0) * rate_per_min AS calculated,
  billed_amount
FROM cdrs
WHERE account_id = 'xxx'
AND ABS((duration_seconds / 60.0) * rate_per_min - billed_amount) > 0.01;
```

#### Issue: System Performance Degradation

**Diagnostic Steps:**
1. Check system resources (CPU, memory, disk)
2. Review database query performance
3. Check cache hit rates
4. Analyze API response times

**Resolution:**
```bash
# Check system resources
htop

# Database slow queries
SELECT * FROM pg_stat_activity WHERE state = 'active';

# Cache statistics
redis-cli INFO stats

# API metrics
curl -s http://localhost:8080/metrics | grep http_request_duration
```

### 12.2 Error Code Reference

| SIP Code | Meaning | Action |
|----------|---------|--------|
| 401 | Unauthorized | Check authentication |
| 403 | Forbidden | Check IP ACL/permissions |
| 404 | Not Found | Verify route exists |
| 480 | Temporarily Unavailable | Carrier issues |
| 486 | Busy Here | Normal - user busy |
| 487 | Request Terminated | Call cancelled |
| 500 | Server Error | Check server logs |
| 503 | Service Unavailable | Carrier overloaded |

---

## 13. API Reference

### 13.1 Authentication

All API requests require authentication:

```bash
# Header-based authentication
curl -H "Authorization: Bearer <token>" \
     https://api.example.com/api/v1/carriers
```

### 13.2 Core Endpoints

#### Carriers
```
GET    /api/v1/carriers              # List all carriers
POST   /api/v1/carriers              # Create carrier
GET    /api/v1/carriers/:id          # Get carrier
PUT    /api/v1/carriers/:id          # Update carrier
DELETE /api/v1/carriers/:id          # Delete carrier
GET    /api/v1/carriers/:id/stats    # Get statistics
GET    /api/v1/carriers/summary      # Dashboard summary
```

#### Routes
```
GET    /api/v1/routes                # List routes
POST   /api/v1/routes                # Create route
DELETE /api/v1/routes/:id            # Delete route
```

#### Analytics
```
GET    /api/v1/kdb/health            # kdb+ connection status
GET    /api/v1/kdb/traffic           # Traffic statistics
GET    /api/v1/kdb/carriers          # Carrier metrics
GET    /api/v1/kdb/carriers/:id      # Single carrier metrics
GET    /api/v1/kdb/destinations      # Destination analytics
GET    /api/v1/kdb/qos/:carrierId    # QoS metrics
GET    /api/v1/kdb/fraud/alerts      # Fraud alerts
```

### 13.3 Response Formats

```json
// Success Response
{
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156
  }
}

// Error Response
{
  "error": {
    "code": "CARRIER_NOT_FOUND",
    "message": "Carrier with ID xxx not found",
    "details": { ... }
  }
}
```

---

## Appendix A: Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + K` | Global search |
| `G + D` | Go to Dashboard |
| `G + C` | Go to Carriers |
| `G + R` | Go to Routes |
| `G + A` | Go to Analytics |
| `?` | Show help |

---

## Appendix B: Glossary

| Term | Definition |
|------|------------|
| ASR | Answer Seizure Ratio - percentage of answered calls |
| ACD | Average Call Duration - mean call length in seconds |
| CDR | Call Detail Record - detailed call information |
| CPS | Calls Per Second - call attempt rate |
| LCR | Least Cost Routing - cost-optimized routing |
| PDD | Post Dial Delay - time to connect |
| SBC | Session Border Controller - security gateway |

---

## Support

For technical support:
- Email: support@voiceswitch.example.com
- Phone: +1-800-VOIP-HELP
- Portal: https://support.voiceswitch.example.com

---

*Document Version: 2.0*
*Last Updated: 2024*
*Voice-Switch-IM Enterprise VoIP Platform*
