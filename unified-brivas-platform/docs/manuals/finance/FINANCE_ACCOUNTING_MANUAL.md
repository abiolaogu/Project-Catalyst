# Voice-Switch-IM: Finance & Accounting Manual

> **Audience**: Finance Team, Accountants, Revenue Managers
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: Billing System Overview (30 min)

### Learning Objectives
- Understand billing architecture
- Navigate financial reports
- Access key data sources

### Billing Flow
```
Call Completed → CDR Generated → Real-time Rating → 
Account Charged → Invoice Generated → Payment Processed
```

### Key Data Sources

| Source | Data | Access |
|--------|------|--------|
| **YugabyteDB** | Accounts, Invoices, Payments | Admin Portal |
| **ClickHouse** | CDRs, Usage Analytics | Grafana |
| **Reports API** | Financial Reports | REST/CSV Export |

---

## Module 2: Revenue Operations (1 hr)

### Rate Plan Management

1. **Access Rate Plans**
   ```
   Admin Portal → Billing → Rate Plans
   ```

2. **Rate Structure**
   | Field | Description |
   |-------|-------------|
   | **Prefix** | Destination (e.g., "1234" for Nigeria) |
   | **Rate** | Cost per minute/second |
   | **Connection Fee** | One-time call setup fee |
   | **Billing Increment** | 1/6/30/60 second blocks |

3. **Margin Calculation**
   ```
   Margin = Revenue (Sell Rate) - Cost (Buy Rate)
   
   Example:
   - Sell Rate: $0.025/min
   - Buy Rate: $0.015/min
   - Margin: $0.010/min (40%)
   ```

---

## Module 3: Invoice Management (45 min)

### Invoice Generation

1. **Manual Generation**
   ```
   Billing → Invoices → Generate New
   - Select Account
   - Choose Billing Period
   - Preview Line Items
   - Confirm & Send
   ```

2. **Automatic Generation**
   - Runs monthly on billing cycle date
   - Includes: Call charges, DID fees, Features
   - Sent via email + portal

### Invoice Line Items

| Type | Description |
|------|-------------|
| **Usage** | Per-call charges from CDRs |
| **DID** | Monthly number rental |
| **Features** | Voicemail, recording, etc. |
| **Support** | Premium support plans |

---

## Module 4: Vendor Reconciliation (1 hr)

### Process Overview

1. **Receive Vendor Invoice**
   ```
   Billing → Vendor Invoices → Upload
   - Attach PDF
   - Enter total amount
   - Select carrier
   ```

2. **Match Against CDRs**
   ```
   System calculates expected cost from our CDRs
   Flags discrepancies > threshold (default 2%)
   ```

3. **Dispute Workflow**
   | Status | Action |
   |--------|--------|
   | **Matched** | Approve for payment |
   | **Discrepancy** | Review CDR details |
   | **Disputed** | Contact vendor |

---

## Module 5: Financial Reports (45 min)

### Available Reports

| Report | Description | Frequency |
|--------|-------------|-----------|
| **Revenue Summary** | Total revenue by period | Daily/Monthly |
| **Margin Analysis** | Profit by destination | Weekly |
| **Aging Report** | Outstanding invoices | Weekly |
| **Carrier Cost** | Per-carrier expenses | Monthly |

### Export Options
- CSV for Excel/Sheets
- PDF for records
- API for BI integration

---

## Key Metrics Dashboard

| Metric | Description | Target |
|--------|-------------|--------|
| **Net Revenue** | Revenue - Cost | Growing |
| **Average Margin** | Margin % | >35% |
| **DSO** | Days Sales Outstanding | <30 days |
| **Bad Debt** | Unpaid invoices | <2% |

---

*For payment gateway integration, contact platform-finance@company.com*
