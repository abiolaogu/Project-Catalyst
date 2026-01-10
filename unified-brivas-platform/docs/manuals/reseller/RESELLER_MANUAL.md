# Voice-Switch-IM Reseller Manual

## Version 2.0 | Wholesale Partner Guide

---

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [Dashboard Overview](#dashboard-overview)
4. [Sub-Account Management](#sub-account-management)
5. [Rate Plans & Pricing](#rate-plans--pricing)
6. [Route Management](#route-management)
7. [Billing & Invoicing](#billing--invoicing)
8. [Reports & Analytics](#reports--analytics)
9. [White-Label Options](#white-label-options)
10. [API Integration](#api-integration)
11. [Support & Resources](#support--resources)

---

## 1. Introduction

### 1.1 Welcome to Voice-Switch-IM Reseller Program

As a Voice-Switch-IM reseller, you have the ability to create and manage your own customer base while leveraging our enterprise-grade infrastructure. This manual provides comprehensive guidance on managing your reseller account and sub-accounts.

### 1.2 Reseller Benefits

- **Competitive Wholesale Rates**: Access tier-1 carrier rates
- **White-Label Portal**: Brand the platform as your own
- **Flexible Billing**: Set your own pricing and margins
- **Sub-Account Management**: Full control over your customers
- **Real-Time Analytics**: Monitor your business performance
- **API Access**: Integrate with your existing systems

### 1.3 Account Structure

```
                    ┌─────────────────┐
                    │  Your Reseller  │
                    │    Account      │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
   ┌─────▼─────┐       ┌─────▼─────┐       ┌─────▼─────┐
   │ Customer  │       │ Customer  │       │ Customer  │
   │ Account A │       │ Account B │       │ Account C │
   └───────────┘       └───────────┘       └───────────┘
```

---

## 2. Getting Started

### 2.1 Accessing Your Reseller Portal

1. Navigate to your dedicated portal URL:
   ```
   https://[your-brand].voiceswitch.com/portal
   ```

2. Log in with your reseller credentials:
   - Email: your-email@company.com
   - Password: Your secure password

3. Complete initial setup wizard (first login only)

### 2.2 Initial Configuration

#### Step 1: Company Profile
```yaml
Company Information:
  Legal Name: ABC Telecommunications LLC
  Trading Name: ABC Telecom
  Address: 123 Business Street, Suite 100
  City: New York
  Country: United States
  Tax ID: 12-3456789

Contact Information:
  Primary Contact: John Smith
  Email: john@abctelecom.com
  Phone: +1-555-0100
  Support Email: support@abctelecom.com
```

#### Step 2: Billing Preferences
```yaml
Billing Settings:
  Currency: USD
  Invoice Frequency: Monthly
  Payment Terms: NET15
  Auto-Pay: Enabled
  Credit Card: **** **** **** 4242
```

#### Step 3: Technical Configuration
```yaml
Technical Settings:
  Primary IP: 203.0.113.100
  Backup IP: 203.0.113.101
  Signaling Protocol: SIP/UDP
  Codec Preference: G.729, G.711
  Max Concurrent Calls: 500
```

---

## 3. Dashboard Overview

### 3.1 Reseller Dashboard Layout

```
┌──────────────────────────────────────────────────────────────────┐
│  ABC TELECOM - Reseller Portal              [Notifications] [▼]  │
├─────────────┬────────────────────────────────────────────────────┤
│             │                                                    │
│  Dashboard  │   Business Overview                                │
│  Customers  │   ┌──────────┬──────────┬──────────┬──────────┐   │
│  Rate Plans │   │ Active   │ Revenue  │ Margin   │ Minutes  │   │
│  Routes     │   │ Customers│ (MTD)    │ (MTD)    │ (MTD)    │   │
│  CDRs       │   │    47    │ $12,450  │ $3,200   │ 458,230  │   │
│  Invoices   │   └──────────┴──────────┴──────────┴──────────┘   │
│  Reports    │                                                    │
│  Settings   │   [Revenue Trend Graph]                            │
│             │                                                    │
│  Balance    │   Top Customers          Recent Activity           │
│  $5,230.00  │   1. Customer A  $2,100  • New signup: Cust X     │
│             │   2. Customer B  $1,850  • Invoice paid: Cust Y   │
│  ──────────│   3. Customer C  $1,200  • Support ticket: #1234  │
│  Credit     │                                                    │
│  $10,000    │                                                    │
└─────────────┴────────────────────────────────────────────────────┘
```

### 3.2 Key Metrics Explained

| Metric | Description | Target |
|--------|-------------|--------|
| Active Customers | Customers with traffic this month | Growth |
| Revenue (MTD) | Total billed to customers | Maximize |
| Margin (MTD) | Revenue minus your costs | 20-30% |
| Minutes (MTD) | Total call minutes | Growth |
| ASR | Answer success rate | >50% |
| ACD | Average call duration | >120s |

---

## 4. Sub-Account Management

### 4.1 Creating a New Customer

Navigate to **Customers > Add New Customer**

#### Basic Information
```yaml
Account Type: RETAIL
Company Name: XYZ Corp
Contact Name: Jane Doe
Email: jane@xyzcorp.com
Phone: +1-555-0200

Billing Type: PREPAID
Initial Credit: $100.00

Technical:
  Authentication: IP-based
  IP Address: 198.51.100.50
  Max Channels: 10
  CPS Limit: 5
```

#### Assign Rate Plan
```
Available Rate Plans:
  ○ Basic US Plan       - $0.015/min
  ● Standard US Plan    - $0.012/min (your markup: $0.003)
  ○ Premium US Plan     - $0.010/min
  ○ International Plan  - Variable
```

### 4.2 Customer Status Management

| Status | Description | Can Make Calls? |
|--------|-------------|-----------------|
| ACTIVE | Normal operation | Yes |
| SUSPENDED | Manually paused | No |
| LOW_BALANCE | Below threshold | Yes (limited) |
| NO_CREDIT | Zero or negative | No |
| PENDING | Awaiting approval | No |

### 4.3 Customer Actions

```
Customer: XYZ Corp
┌────────────────────────────────────────┐
│  Actions                               │
│  ─────────────────────────────────────│
│  📊 View Statistics                    │
│  💰 Add Credit                         │
│  📄 Generate Invoice                   │
│  🔧 Edit Settings                      │
│  📞 View CDRs                          │
│  ⏸️  Suspend Account                    │
│  🔑 Reset Credentials                  │
│  📧 Send Welcome Email                 │
│  🗑️  Delete Account                    │
└────────────────────────────────────────┘
```

### 4.4 Bulk Operations

```yaml
Bulk Import Customers:
  File Format: CSV
  Required Fields:
    - company_name
    - email
    - ip_address
    - rate_plan

  Optional Fields:
    - contact_name
    - phone
    - initial_credit
    - max_channels

Example CSV:
  company_name,email,ip_address,rate_plan
  "ABC Inc",abc@example.com,198.51.100.1,standard_us
  "DEF LLC",def@example.com,198.51.100.2,basic_us
```

---

## 5. Rate Plans & Pricing

### 5.1 Understanding Rate Plans

As a reseller, you have two types of rates:

1. **Buy Rates**: What you pay us (wholesale)
2. **Sell Rates**: What you charge customers (retail)
3. **Margin**: Sell Rate - Buy Rate = Your Profit

### 5.2 Creating Custom Rate Plans

Navigate to **Rate Plans > Create New**

```yaml
Plan Details:
  Name: My Premium US Plan
  Description: Best rates for high-volume US traffic
  Currency: USD
  Default Billing Increment: 6 seconds

Rate Configuration:
  ┌────────┬───────────┬───────────┬────────┐
  │ Prefix │ Buy Rate  │ Sell Rate │ Margin │
  ├────────┼───────────┼───────────┼────────┤
  │ 1      │ $0.0080   │ $0.0120   │ 50%    │
  │ 1212   │ $0.0090   │ $0.0130   │ 44%    │
  │ 1310   │ $0.0085   │ $0.0125   │ 47%    │
  │ 1800   │ $0.0000   │ $0.0000   │ -      │
  └────────┴───────────┴───────────┴────────┘
```

### 5.3 Rate Plan Templates

```
Available Templates:
  📋 US Domestic        - All US prefixes
  📋 US + Canada        - North America
  📋 International      - Worldwide coverage
  📋 Premium Only       - Tier-1 destinations

  [Use Template] [Create Custom]
```

### 5.4 Margin Calculator

```
┌─────────────────────────────────────────────┐
│  Margin Calculator                          │
│  ─────────────────────────────────────────│
│  Buy Rate:      $0.0080 /min               │
│  Target Margin: [    25    ] %             │
│  ─────────────────────────────────────────│
│  Calculated Sell Rate: $0.0107 /min        │
│                                             │
│  Monthly Estimate (100,000 mins):          │
│    Revenue:  $1,070.00                     │
│    Cost:     $  800.00                     │
│    Profit:   $  270.00                     │
│                                             │
│  [Apply Rate] [Recalculate]                │
└─────────────────────────────────────────────┘
```

---

## 6. Route Management

### 6.1 Available Routes

View routes available to you from the platform:

```
┌─────────────────────────────────────────────────────────────┐
│  Available Routes                                           │
├────────┬───────────────┬─────────┬─────────┬───────────────┤
│ Prefix │ Destination   │ Rate    │ Quality │ Status        │
├────────┼───────────────┼─────────┼─────────┼───────────────┤
│ 1      │ USA General   │ $0.0080 │ ★★★★☆  │ ✓ Available   │
│ 1212   │ USA - NYC     │ $0.0090 │ ★★★★★  │ ✓ Available   │
│ 44     │ UK            │ $0.0150 │ ★★★★☆  │ ✓ Available   │
│ 49     │ Germany       │ $0.0120 │ ★★★★★  │ ✓ Available   │
│ 86     │ China         │ $0.0250 │ ★★★☆☆  │ ⚠ Limited     │
└────────┴───────────────┴─────────┴─────────┴───────────────┘
```

### 6.2 Route Quality Metrics

| Rating | ASR | ACD | PDD | Description |
|--------|-----|-----|-----|-------------|
| ★★★★★ | >70% | >180s | <2s | Premium quality |
| ★★★★☆ | >60% | >150s | <3s | High quality |
| ★★★☆☆ | >50% | >120s | <4s | Standard |
| ★★☆☆☆ | >40% | >90s | <5s | Economy |
| ★☆☆☆☆ | >30% | >60s | <6s | Budget |

### 6.3 Custom Routing (Advanced)

If enabled for your account, configure custom routing:

```yaml
Custom Route Configuration:
  Prefix: 1310
  Primary Route: Premium US (Carrier A)
  Failover Route: Standard US (Carrier B)

  Rules:
    - Time: 09:00-18:00 → Premium US
    - Time: 18:00-09:00 → Standard US
    - Volume: >1000 calls/hour → Load balance 50/50
```

---

## 7. Billing & Invoicing

### 7.1 Your Invoice (Platform to You)

Navigate to **Billing > My Invoices**

```
┌────────────────────────────────────────────────────────────┐
│  Invoice #INV-2024-0142                                    │
│  Period: January 1-31, 2024                                │
├────────────────────────────────────────────────────────────┤
│  Description              Quantity    Rate      Amount     │
├────────────────────────────────────────────────────────────┤
│  Voice Minutes - US       125,000     $0.008    $1,000.00 │
│  Voice Minutes - UK        15,000     $0.015    $  225.00 │
│  Voice Minutes - Germany   10,000     $0.012    $  120.00 │
│  Monthly Platform Fee           1     $99.00    $   99.00 │
├────────────────────────────────────────────────────────────┤
│                                  Subtotal:      $1,444.00 │
│                                  Tax (0%):      $    0.00 │
│                                  TOTAL:         $1,444.00 │
├────────────────────────────────────────────────────────────┤
│  [Pay Now]  [Download PDF]  [Dispute]                     │
└────────────────────────────────────────────────────────────┘
```

### 7.2 Customer Invoicing (You to Customers)

Navigate to **Invoices > Generate**

```yaml
Generate Invoice:
  Customer: Select customer or "All Customers"
  Period: January 2024

  Options:
    ☑ Include call detail
    ☑ Include taxes
    ☐ Apply pending credits

  Output:
    ● Generate and email
    ○ Generate draft only

  [Generate Invoice]
```

### 7.3 Payment Collection

```
Payment Methods for Your Customers:
  ☑ Credit Card (via Stripe)
  ☑ PayPal
  ☑ Bank Transfer
  ☐ Cryptocurrency

Auto-Billing:
  ☑ Enable automatic charging
  Threshold: When balance < $20
  Amount: Top-up to $100
```

### 7.4 Commission & Payouts

Track your earnings:

```
┌────────────────────────────────────────────────────────────┐
│  Earnings Summary - January 2024                           │
├────────────────────────────────────────────────────────────┤
│  Customer Revenue:                          $15,230.00     │
│  Your Cost (Platform charges):              $12,184.00     │
│  ─────────────────────────────────────────────────────── │
│  Gross Margin:                              $ 3,046.00     │
│  Platform Fee:                              $    99.00     │
│  ─────────────────────────────────────────────────────── │
│  Net Profit:                                $ 2,947.00     │
│                                                            │
│  Margin Percentage: 19.4%                                  │
└────────────────────────────────────────────────────────────┘
```

---

## 8. Reports & Analytics

### 8.1 Standard Reports

| Report | Description | Frequency |
|--------|-------------|-----------|
| Traffic Summary | Call volumes by customer | Daily |
| Revenue Report | Billing totals | Daily/Weekly |
| Margin Analysis | Profitability by destination | Weekly |
| Customer Activity | Active vs inactive | Monthly |
| Quality Report | ASR/ACD by route | Weekly |

### 8.2 Custom Report Builder

Navigate to **Reports > Custom Reports**

```yaml
Report Configuration:
  Name: High-Value Customer Analysis

  Metrics:
    ☑ Total Minutes
    ☑ Revenue
    ☑ Margin
    ☑ ASR
    ☐ ACD

  Group By: Customer
  Filter: Revenue > $500
  Sort: Revenue (Descending)
  Period: Last 30 days

  Schedule:
    ○ One-time
    ● Recurring: Weekly (Monday)

  Delivery:
    ☑ Email to: reports@mycompany.com
    ☑ Include CSV attachment
```

### 8.3 Dashboard Widgets

Customize your dashboard:

```
Available Widgets:
  📊 Revenue Trend (Line Chart)
  📈 Customer Growth (Bar Chart)
  🥧 Traffic by Destination (Pie Chart)
  📋 Top 10 Customers (Table)
  🚨 Low Balance Alerts (List)
  📞 Active Calls (Real-time)
  💹 Margin Tracker (Gauge)
```

---

## 9. White-Label Options

### 9.1 Branding Configuration

Navigate to **Settings > White-Label**

```yaml
Branding:
  Company Name: ABC Telecom
  Logo: [Upload] abc-logo.png (200x50px)
  Favicon: [Upload] favicon.ico

  Colors:
    Primary: #2563EB
    Secondary: #1E40AF
    Accent: #10B981

  Custom Domain:
    Portal URL: portal.abctelecom.com
    API URL: api.abctelecom.com

  Email Templates:
    From Name: ABC Telecom
    From Email: noreply@abctelecom.com
    Reply-To: support@abctelecom.com
```

### 9.2 Custom Portal Features

```
Portal Customization:
  ☑ Hide "Powered by Voice-Switch" branding
  ☑ Custom login page
  ☑ Custom terms of service URL
  ☑ Custom privacy policy URL
  ☐ Custom documentation (Premium)
  ☐ Custom mobile app branding (Enterprise)
```

### 9.3 Customer-Facing Portal

Your customers see your branded portal:

```
┌──────────────────────────────────────────────────────────────┐
│  [ABC TELECOM LOGO]                                          │
│                                                              │
│  Welcome to ABC Telecom Customer Portal                      │
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Account Balance: $245.00                               ││
│  │  Minutes Used (MTD): 12,450                             ││
│  │  Active Since: January 2024                             ││
│  └─────────────────────────────────────────────────────────┘│
│                                                              │
│  Quick Actions:                                              │
│    [Add Credit]  [View CDRs]  [Download Rates]              │
│                                                              │
│  Need help? support@abctelecom.com                          │
└──────────────────────────────────────────────────────────────┘
```

---

## 10. API Integration

### 10.1 API Overview

Integrate Voice-Switch-IM with your systems:

```
Base URL: https://api.voiceswitch.com/reseller/v1
Authentication: Bearer Token
Rate Limit: 1000 requests/minute
```

### 10.2 Authentication

```bash
# Get access token
curl -X POST https://api.voiceswitch.com/auth/token \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": "your-client-id",
    "client_secret": "your-client-secret"
  }'

# Response
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

### 10.3 Common API Operations

#### List Customers
```bash
GET /reseller/v1/customers

Response:
{
  "data": [
    {
      "id": "cust-001",
      "company_name": "XYZ Corp",
      "status": "ACTIVE",
      "balance": 245.00,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "total": 47
  }
}
```

#### Create Customer
```bash
POST /reseller/v1/customers
{
  "company_name": "New Customer Inc",
  "email": "admin@newcustomer.com",
  "billing_type": "PREPAID",
  "rate_plan_id": "plan-standard-us",
  "technical": {
    "ip_address": "198.51.100.100",
    "max_channels": 10
  }
}
```

#### Add Credit
```bash
POST /reseller/v1/customers/{id}/credit
{
  "amount": 100.00,
  "currency": "USD",
  "reference": "Payment received"
}
```

#### Get CDRs
```bash
GET /reseller/v1/cdrs?customer_id=cust-001&start=2024-01-01&end=2024-01-31
```

### 10.4 Webhooks

Configure webhooks for real-time notifications:

```yaml
Webhook Configuration:
  URL: https://your-system.com/webhooks/voiceswitch
  Secret: webhook_secret_key_here

  Events:
    ☑ customer.created
    ☑ customer.updated
    ☑ customer.low_balance
    ☑ customer.no_credit
    ☑ payment.received
    ☑ invoice.generated
    ☐ cdr.created (high volume)
```

---

## 11. Support & Resources

### 11.1 Getting Help

| Channel | Use For | Response Time |
|---------|---------|---------------|
| Email | General inquiries | 24 hours |
| Portal Ticket | Technical issues | 4 hours |
| Phone | Urgent issues | Immediate |
| Live Chat | Quick questions | Immediate |

### 11.2 Contact Information

```
Reseller Support:
  Email: reseller-support@voiceswitch.com
  Phone: +1-800-555-VOIP
  Hours: 24/7

Account Manager:
  Name: [Your assigned manager]
  Email: am@voiceswitch.com
  Direct: +1-555-xxx-xxxx
```

### 11.3 Training Resources

| Resource | Description | Access |
|----------|-------------|--------|
| Video Tutorials | Step-by-step guides | Portal |
| Knowledge Base | Searchable articles | Portal |
| Webinars | Monthly live training | Register |
| API Documentation | Technical reference | docs.voiceswitch.com |

### 11.4 Best Practices

**Customer Onboarding**
1. Verify customer identity
2. Test connectivity before activation
3. Start with conservative limits
4. Monitor first 30 days closely

**Pricing Strategy**
1. Research competitor rates
2. Maintain minimum 15% margin
3. Offer volume discounts for loyalty
4. Review rates quarterly

**Retention**
1. Regular check-ins with top customers
2. Proactive quality monitoring
3. Quick issue resolution
4. Loyalty rewards program

---

## Quick Reference Card

### Common Tasks

| Task | Navigation |
|------|------------|
| Add customer | Customers > Add New |
| Top up credit | Customers > [Customer] > Add Credit |
| Generate invoice | Invoices > Generate |
| View CDRs | CDRs > Search |
| Create rate plan | Rate Plans > Create |
| Check my balance | Dashboard (sidebar) |

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + N` | New customer |
| `Ctrl + F` | Search |
| `Ctrl + R` | Refresh data |
| `?` | Help |

---

*Document Version: 2.0*
*Last Updated: 2024*
*Voice-Switch-IM Reseller Program*
