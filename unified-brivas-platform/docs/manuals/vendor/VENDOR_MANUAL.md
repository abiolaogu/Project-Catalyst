# Voice-Switch-IM Vendor/Carrier Partner Manual

## Version 2.0 | Upstream Provider Integration Guide

---

## Table of Contents

1. [Introduction](#introduction)
2. [Interconnection Setup](#interconnection-setup)
3. [Technical Configuration](#technical-configuration)
4. [Rate Management](#rate-management)
5. [Traffic Exchange](#traffic-exchange)
6. [Quality Monitoring](#quality-monitoring)
7. [Billing & Settlement](#billing--settlement)
8. [Troubleshooting](#troubleshooting)
9. [API Integration](#api-integration)
10. [Support](#support)

---

## 1. Introduction

### 1.1 Welcome Vendor Partners

Welcome to the Voice-Switch-IM Vendor Partner Program. As a vendor/carrier partner, you provide wholesale voice termination services to our platform. This manual covers technical integration, rate management, traffic exchange, and settlement procedures.

### 1.2 Partnership Benefits

- **Reliable Traffic**: Consistent, high-quality traffic volumes
- **Transparent Billing**: Real-time CDR access and settlement
- **Quality Feedback**: Detailed ASR/ACD metrics
- **Technical Support**: 24/7 NOC assistance
- **Growth Potential**: Scalable traffic volumes

### 1.3 Partner Types

| Type | Description | Traffic Direction |
|------|-------------|-------------------|
| Termination Vendor | Routes calls to destinations | Outbound to vendor |
| Origination Vendor | Provides DIDs/inbound traffic | Inbound from vendor |
| Bilateral Partner | Both termination and origination | Bidirectional |

---

## 2. Interconnection Setup

### 2.1 Prerequisites

Before interconnection, ensure you have:

- [ ] Signed vendor agreement
- [ ] Completed KYC documentation
- [ ] Provided IP addresses for whitelisting
- [ ] Shared rate deck (if termination vendor)
- [ ] DID inventory list (if origination vendor)
- [ ] Technical contact information

### 2.2 IP Whitelisting

Provide your signaling and media IPs:

```yaml
Signaling IPs:
  Primary: 203.0.113.10
  Secondary: 203.0.113.11

Media IPs (RTP):
  Range: 203.0.113.20-30
  Or CIDR: 203.0.113.0/24

Our IPs (whitelist on your side):
  Signaling: 198.51.100.10, 198.51.100.11
  Media: 198.51.100.20-50
```

### 2.3 Interconnection Checklist

```
Step 1: Documentation
  ☑ Vendor agreement signed
  ☑ NDA executed
  ☑ KYC documents submitted

Step 2: Technical Setup
  ☐ IP addresses exchanged
  ☐ Codec agreement confirmed
  ☐ Authentication method agreed
  ☐ Test account provisioned

Step 3: Rate Exchange
  ☐ Rate deck received
  ☐ Rates imported to system
  ☐ Billing increment confirmed

Step 4: Testing
  ☐ Registration test passed
  ☐ Test calls completed
  ☐ Audio quality verified
  ☐ CDR matching confirmed

Step 5: Production
  ☐ Traffic routing enabled
  ☐ Monitoring configured
  ☐ Escalation contacts confirmed
```

---

## 3. Technical Configuration

### 3.1 SIP Configuration

#### Our Platform Details
```yaml
SIP Proxy:
  Primary: sip.voiceswitch.com:5060
  Secondary: sip2.voiceswitch.com:5060

Transport: UDP, TCP, TLS (port 5061)

Authentication:
  - IP-based (preferred for vendors)
  - Digest authentication (if required)

Supported Codecs:
  Priority 1: G.729 (8 kbps)
  Priority 2: G.711 PCMU (64 kbps)
  Priority 3: G.711 PCMA (64 kbps)

DTMF: RFC 2833 (preferred), SIP INFO
```

#### Sample SIP INVITE
```
INVITE sip:12125551234@your-gateway.com SIP/2.0
Via: SIP/2.0/UDP sip.voiceswitch.com:5060;branch=z9hG4bK776
Max-Forwards: 70
From: "VoiceSwitch" <sip:15551234567@voiceswitch.com>;tag=1928301774
To: <sip:12125551234@your-gateway.com>
Call-ID: a84b4c76e66710@voiceswitch.com
CSeq: 314159 INVITE
Contact: <sip:15551234567@198.51.100.10:5060>
Content-Type: application/sdp
Content-Length: 142

v=0
o=voiceswitch 2890844526 2890844526 IN IP4 198.51.100.20
s=VoIP Call
c=IN IP4 198.51.100.20
t=0 0
m=audio 49170 RTP/AVP 18 0 8 101
a=rtpmap:18 G729/8000
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-16
```

### 3.2 Number Formatting

We send calls in E.164 format:

| Region | Format Sent | Example |
|--------|-------------|---------|
| US/Canada | 1NPANXXXXXX | 12125551234 |
| UK | 44XXXXXXXXXX | 442079460958 |
| Germany | 49XXXXXXXXXX | 493012345678 |
| International | Country + Number | 8613912345678 |

**Request**: Please confirm if you require:
- Leading + sign
- Specific prefix/suffix
- Tech prefix for routing

### 3.3 Capacity Planning

```yaml
Agreed Capacity:
  Max Concurrent Calls: 100
  CPS Limit: 10

Traffic Profile:
  Peak Hours: 14:00-20:00 UTC
  Expected Daily Volume: 50,000 calls
  Primary Destinations: US, UK, Germany

Scaling:
  Request increases via: vendor-support@voiceswitch.com
  Notice period: 48 hours for >25% increase
```

---

## 4. Rate Management

### 4.1 Submitting Rate Decks

Submit rate updates to: rates@voiceswitch.com

#### Required Format (CSV)
```csv
prefix,destination,rate,effective_date,min_duration,increment
1,USA,0.0050,2024-02-01,1,1
1212,USA - New York,0.0055,2024-02-01,1,1
1310,USA - Los Angeles,0.0052,2024-02-01,1,1
44,United Kingdom,0.0080,2024-02-01,1,1
4420,UK - London,0.0075,2024-02-01,1,1
447,UK - Mobile,0.0150,2024-02-01,1,1
```

#### Rate Deck Fields

| Field | Required | Description |
|-------|----------|-------------|
| prefix | Yes | Dialed prefix (E.164 without +) |
| destination | Yes | Destination description |
| rate | Yes | Rate in USD per minute |
| effective_date | Yes | YYYY-MM-DD format |
| min_duration | No | Minimum billable seconds (default: 1) |
| increment | No | Billing increment in seconds (default: 1) |
| end_date | No | Rate expiration date |

### 4.2 Rate Update Process

```
Timeline:
  Day 0: Submit rate deck via email
  Day 1: Acknowledgment from our team
  Day 2-3: Rate review and import
  Day 3: Confirmation of active rates
  Day 4+: New rates in effect

Emergency Updates:
  - For rate increases: 24-hour notice minimum
  - For rate decreases: Immediate upon request
  - Contact: vendor-urgent@voiceswitch.com
```

### 4.3 Viewing Your Rates

Access the vendor portal to view imported rates:

```
┌────────────────────────────────────────────────────────────┐
│  Your Active Rates                      [Export] [History] │
├────────────────────────────────────────────────────────────┤
│  Prefix │ Destination    │ Rate    │ Effective │ Status   │
├─────────┼────────────────┼─────────┼───────────┼──────────┤
│  1      │ USA            │ $0.0050 │ Feb 1     │ ✓ Active │
│  1212   │ USA - NYC      │ $0.0055 │ Feb 1     │ ✓ Active │
│  44     │ UK             │ $0.0080 │ Feb 1     │ ✓ Active │
│  447    │ UK - Mobile    │ $0.0150 │ Feb 1     │ ✓ Active │
│  49     │ Germany        │ $0.0065 │ Jan 15    │ ✓ Active │
└─────────┴────────────────┴─────────┴───────────┴──────────┘

Total destinations: 2,547
Last updated: Feb 1, 2024
```

---

## 5. Traffic Exchange

### 5.1 Traffic Routing

Your routes are activated based on:
- Rate competitiveness
- Quality metrics (ASR, ACD, PDD)
- Capacity availability
- Destination coverage

### 5.2 Traffic Reports

Access real-time and historical traffic data:

```
┌────────────────────────────────────────────────────────────┐
│  Traffic Summary - Last 24 Hours                           │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Total Calls:        12,450                                │
│  Answered:           9,960 (80.0% ASR)                     │
│  Total Minutes:      45,230                                │
│  Average Duration:   4:32 (272 seconds ACD)                │
│                                                            │
│  By Destination:                                           │
│  ──────────────────────────────────────────────────────── │
│  USA           8,500 calls   36,000 mins   82% ASR        │
│  UK            2,100 calls    5,800 mins   78% ASR        │
│  Germany       1,200 calls    2,400 mins   75% ASR        │
│  Other           650 calls    1,030 mins   71% ASR        │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### 5.3 Traffic Commitments

```yaml
Minimum Commitment (if applicable):
  Monthly Minutes: 500,000
  Shortfall Rate: 50% of difference

Maximum Capacity:
  Concurrent Calls: 100
  CPS: 10

Traffic Balancing:
  We aim to distribute traffic evenly among vendors
  Quality and price determine routing priority
```

---

## 6. Quality Monitoring

### 6.1 Quality Metrics

We monitor these metrics for your routes:

| Metric | Target | Action Threshold |
|--------|--------|------------------|
| ASR | >60% | <40% triggers review |
| ACD | >180s | <90s triggers review |
| PDD | <3s | >5s triggers review |
| NER | >95% | <90% triggers review |

### 6.2 Quality Dashboard

```
┌────────────────────────────────────────────────────────────┐
│  Quality Metrics - Your Routes                             │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Overall Health: 🟢 Good                                   │
│                                                            │
│  ASR Trend (7 days):                                       │
│  82% ──────█████████████████████────────── 78%            │
│       Mon  Tue  Wed  Thu  Fri  Sat  Sun                   │
│                                                            │
│  Problem Destinations:                                     │
│  ⚠️ 447 (UK Mobile): ASR dropped to 45% (investigating)   │
│  ⚠️ 8621 (China Shanghai): PDD >6s (carrier issue)        │
│                                                            │
│  Top Performing:                                           │
│  ✓ 1 (USA): 85% ASR, 4:15 ACD                             │
│  ✓ 49 (Germany): 82% ASR, 3:45 ACD                        │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### 6.3 Quality Alerts

Configure alerts for your routes:

```yaml
Alert Configuration:
  Email: noc@your-company.com
  SMS: +1-555-NOC-LINE

  Rules:
    - ASR drops below 50%: Immediate alert
    - ACD drops below 120s: Immediate alert
    - PDD exceeds 5s: Alert after 10 minutes
    - No traffic for 30 minutes: Warning
```

### 6.4 SIP Response Code Analysis

```
Response Code Distribution (Last 24h):
─────────────────────────────────────────
200 OK (Answered):           80.0%  ████████████████
486 Busy Here:               8.5%   █▌
487 Request Terminated:      5.0%   █
480 Temporarily Unavailable: 3.5%   ▌
404 Not Found:               1.5%   ▌
408 Request Timeout:         1.0%   ▌
Other 4xx/5xx:               0.5%

[View Detailed Breakdown]
```

---

## 7. Billing & Settlement

### 7.1 Invoice Cycle

```yaml
Billing Cycle:
  Period: Monthly (1st to last day)
  Invoice Date: 5th of following month
  Payment Terms: NET15
  Currency: USD

Example:
  Traffic Period: January 1-31
  Invoice Date: February 5
  Payment Due: February 20
```

### 7.2 CDR Access

Real-time CDR access via portal or API:

```
┌────────────────────────────────────────────────────────────────┐
│  CDR Export                                                    │
├────────────────────────────────────────────────────────────────┤
│  Date Range: [Jan 1, 2024] to [Jan 31, 2024]                  │
│                                                                │
│  Fields to Include:                                            │
│  ☑ Call ID           ☑ Duration                               │
│  ☑ From Number       ☑ Rate Applied                           │
│  ☑ To Number         ☑ Amount                                 │
│  ☑ Start Time        ☐ SIP Response Codes                     │
│  ☑ Answer Time       ☐ Media Quality Metrics                  │
│  ☑ End Time                                                   │
│                                                                │
│  Format: ○ CSV  ● JSON  ○ XML                                 │
│                                                                │
│  [Generate Export]                                             │
└────────────────────────────────────────────────────────────────┘
```

### 7.3 Invoice Format

```
┌────────────────────────────────────────────────────────────────┐
│                         INVOICE                                │
│                                                                │
│  From: Voice-Switch-IM                                         │
│  To: Your Company Name                                         │
│  Invoice #: VS-2024-0142                                       │
│  Date: February 5, 2024                                        │
│  Due: February 20, 2024                                        │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  Traffic Summary - January 2024                                │
│  ─────────────────────────────────────────────────────────── │
│  Destination      │ Minutes   │ Rate    │ Amount              │
│  ─────────────────┼───────────┼─────────┼──────────────────── │
│  USA              │ 1,200,000 │ $0.0050 │ $6,000.00           │
│  UK - Fixed       │   150,000 │ $0.0080 │ $1,200.00           │
│  UK - Mobile      │    80,000 │ $0.0150 │ $1,200.00           │
│  Germany          │   100,000 │ $0.0065 │ $  650.00           │
│  Other            │    70,000 │ Various │ $  850.00           │
│  ─────────────────┴───────────┴─────────┴──────────────────── │
│                                                                │
│  Total Minutes:     1,600,000                                  │
│  Total Amount Due:  $9,900.00                                  │
│                                                                │
│  Payment Instructions:                                         │
│  Bank: First National Bank                                     │
│  Account: 123456789                                            │
│  Routing: 021000021                                            │
│  Reference: VS-2024-0142                                       │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 7.4 Disputes

```yaml
Dispute Process:
  Deadline: Within 30 days of invoice date
  Submit to: billing-disputes@voiceswitch.com

  Required Information:
    - Invoice number
    - Specific CDRs in dispute
    - Reason for dispute
    - Supporting documentation

  Resolution Timeline:
    - Acknowledgment: 2 business days
    - Investigation: 5-10 business days
    - Resolution: 15 business days maximum
```

---

## 8. Troubleshooting

### 8.1 Common Issues

#### No Calls Arriving

**Check:**
1. IP whitelist status in portal
2. Our IPs whitelisted on your side
3. SIP registration (if applicable)
4. Rate deck is active

**Contact NOC if:**
- IPs are correct but no traffic
- Seeing SIP errors in your logs

#### High Call Failure Rate

**SIP Error Analysis:**
```
4xx Errors (Client Errors):
  401/407: Authentication issue → Check credentials
  403: Forbidden → Check IP ACL
  404: Not Found → Number format issue
  486: Busy → Normal, destination busy

5xx Errors (Server Errors):
  500: Server Error → Contact our NOC
  502: Bad Gateway → Upstream issue
  503: Service Unavailable → Capacity exceeded
```

#### Audio Issues

**One-Way Audio:**
- Check NAT/firewall settings
- Verify RTP ports are open
- Check media IP whitelist

**No Audio:**
- Verify codec negotiation
- Check RTP port range
- Test without firewall

### 8.2 Test Tools

```bash
# SIP OPTIONS test (verify connectivity)
OPTIONS sip:test@sip.voiceswitch.com SIP/2.0

# Test call destinations
Test Numbers:
  Echo test: +1-555-ECHO-TEST
  DTMF test: +1-555-DTMF-TEST
  Quality test: +1-555-QUAL-TEST
```

### 8.3 Escalation Path

```
Level 1: Vendor Portal Ticket
  Response: 4 hours
  For: General inquiries, rate updates

Level 2: NOC Email (vendor-noc@voiceswitch.com)
  Response: 1 hour
  For: Traffic issues, quality problems

Level 3: NOC Phone (+1-800-555-VNOC)
  Response: Immediate
  For: Outages, critical issues

Level 4: Account Manager
  For: Commercial issues, escalations
```

---

## 9. API Integration

### 9.1 Vendor API Access

```yaml
API Endpoint: https://api.voiceswitch.com/vendor/v1
Authentication: Bearer Token
Rate Limit: 1000 requests/minute
```

### 9.2 Available Endpoints

#### Get Traffic Statistics
```bash
GET /vendor/v1/traffic?start=2024-01-01&end=2024-01-31

Response:
{
  "period": {
    "start": "2024-01-01",
    "end": "2024-01-31"
  },
  "summary": {
    "total_calls": 450000,
    "answered_calls": 360000,
    "total_minutes": 1600000,
    "asr": 0.80,
    "acd": 267
  },
  "by_destination": [...]
}
```

#### Get CDRs
```bash
GET /vendor/v1/cdrs?date=2024-01-15&page=1&limit=1000

Response:
{
  "data": [
    {
      "call_id": "abc123",
      "from": "+15551234567",
      "to": "+12125559876",
      "start_time": "2024-01-15T10:30:00Z",
      "duration": 185,
      "rate": 0.005,
      "amount": 0.0154
    }
  ],
  "pagination": {...}
}
```

#### Get Quality Metrics
```bash
GET /vendor/v1/quality?prefix=1&days=7

Response:
{
  "prefix": "1",
  "destination": "USA",
  "metrics": {
    "asr": 0.82,
    "acd": 272,
    "pdd": 2100,
    "ner": 0.96
  },
  "trend": [...]
}
```

### 9.3 Webhooks

Configure webhooks for real-time notifications:

```yaml
Webhook Events:
  - traffic.threshold_reached
  - quality.asr_drop
  - quality.pdd_high
  - billing.invoice_generated
  - system.maintenance_scheduled
```

---

## 10. Support

### 10.1 Contact Information

```
Technical Support (NOC):
  Email: vendor-noc@voiceswitch.com
  Phone: +1-800-555-VNOC
  Hours: 24/7/365

Commercial/Rates:
  Email: vendor-sales@voiceswitch.com
  Phone: +1-800-555-SALE
  Hours: Mon-Fri 9AM-6PM EST

Billing:
  Email: vendor-billing@voiceswitch.com
  Hours: Mon-Fri 9AM-5PM EST
```

### 10.2 Useful Links

| Resource | URL |
|----------|-----|
| Vendor Portal | https://vendor.voiceswitch.com |
| API Documentation | https://docs.voiceswitch.com/vendor-api |
| Status Page | https://status.voiceswitch.com |
| Rate Submission | rates@voiceswitch.com |

### 10.3 Maintenance Windows

```yaml
Scheduled Maintenance:
  Window: Sundays 02:00-06:00 UTC
  Notification: 72 hours advance notice
  Impact: May experience brief interruptions

Emergency Maintenance:
  Notification: Best effort advance notice
  Updates: status.voiceswitch.com
```

---

*Document Version: 2.0*
*Last Updated: 2024*
*Voice-Switch-IM Vendor Partner Program*
