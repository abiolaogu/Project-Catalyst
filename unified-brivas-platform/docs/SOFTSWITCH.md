# Voice-Switch-IM Softswitch Documentation

## Overview

Voice-Switch-IM implements a comprehensive Class 4/5 softswitch with enterprise-grade features comparable to industry solutions like Yeti Switch, Sippy Softswitch, and SipHub. This document details the architecture, features, and API endpoints.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Voice-Switch-IM                             │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Routing    │  │   Billing    │  │     SBC      │          │
│  │   Engine     │  │   Service    │  │   Service    │          │
│  │  (LCR/QoS)   │  │  (OCS/OFCS)  │  │ (Security)   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │     PBX      │  │     CDR      │  │  SIP Trunk   │          │
│  │   Service    │  │   Service    │  │   Service    │          │
│  │ (IVR/Queue)  │  │ (Reporting)  │  │    (DID)     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
├─────────────────────────────────────────────────────────────────┤
│                     YugabyteDB + DragonflyDB                    │
└─────────────────────────────────────────────────────────────────┘
```

## Class 4 Features (Wholesale/Transit)

### Routing Engine

The routing engine supports multiple routing algorithms:

| Algorithm | Description |
|-----------|-------------|
| LCR (Least Cost Routing) | Routes based on lowest cost with quality weighting |
| Quality-Based | Routes based on ASR, ACD, and PDD metrics |
| Priority | Routes based on static priority assignments |
| Weight | Weighted random distribution |
| Round Robin | Sequential distribution across carriers |
| Failover | Primary route with automatic failover |
| Time-Based | Routes based on time of day/week |

#### LCR Scoring Formula

```
Score = (CostWeight × CostScore) + (ASRWeight × ASRScore) +
        (ACDWeight × ACDScore) + (LatencyWeight × LatencyScore)
```

Default weights: Cost=0.4, ASR=0.3, ACD=0.2, Latency=0.1

### Carrier Management

- Multiple gateway support (primary/secondary)
- Authentication types: IP-based, Digest, Registration
- Concurrent call limits
- Calls-per-second (CPS) rate limiting
- Tech prefix support
- Codec negotiation
- Real-time statistics tracking

### Rate Management

- Prefix-based rate lookup (longest prefix match)
- Effective date/expiry support
- Connection fees
- Minimum charge
- Billing increments (1s, 6s, 30s, 60s)
- Grace period handling

## Class 5 Features (Retail/PBX)

### IVR (Interactive Voice Response)

- Multi-level menu support
- DTMF digit collection
- Timeout handling
- Invalid input retry
- Actions: Transfer, Queue, Voicemail, Submenu

### Call Queuing

Queue strategies:
- Ring All
- Round Robin
- Least Recent
- Fewest Calls
- Random
- Skill-Based

Features:
- Position announcements
- Estimated wait time
- Priority queuing
- Agent login/logout
- Wrapup time
- Statistics tracking

### Conferencing

- Moderator/participant roles
- Mute/unmute participants
- Conference locking
- Recording support
- Max participant limits
- Real-time state tracking

### Extensions

- Call forwarding (unconditional, busy, no answer)
- Do Not Disturb (DND)
- Voicemail with email notification
- Call groups / pickup groups
- Ring groups

### Voicemail

- Message recording
- New/played status
- Email notifications
- PIN protection
- Duration limits

## SBC (Session Border Controller)

### Topology Hiding

- Via header hiding
- Contact header hiding
- Route header removal
- Record-Route replacement
- Internal IP masking

### NAT Traversal

- Received/rport detection
- Contact IP correction
- Symmetric RTP support
- RTP proxy modes: Never, Always, Auto, NAT-Only

### Security Features

#### DoS Protection
- Registration flood detection
- Call flood detection
- Rate limiting per IP
- Automatic IP banning
- Configurable thresholds

#### Access Control
- IP whitelisting
- IP blacklisting
- CIDR support
- Expiring entries

#### Fraud Detection

Rule types:
- Destination (blocked prefixes)
- Duration (abnormal call length)
- Volume (call velocity)
- Pattern (sequential dialing)
- Geographic (location-based)

Actions:
- Alert
- Block
- Limit
- Disconnect

## Billing System

### OCS (Online Charging System)

Real-time prepaid billing:

1. **Authorization**: Check balance, calculate max duration
2. **Reservation**: Hold funds for call
3. **Reauthorization**: Mid-call balance check
4. **Debit**: Final charge on call end

### OFCS (Offline Charging System)

Postpaid/batch billing:
- CDR-based rating
- Invoice generation
- Credit limit management

### Convergent Billing

Multi-service billing supporting:
- Voice calls
- SMS
- Data services
- Combined prepaid/postpaid balances

### Features

- Billing increments (1/6/30/60 second)
- Connection fees
- Minimum charge
- Rounding precision (4 decimal places)
- Grace period (default 3 seconds)
- Real-time balance updates
- Invoice generation

## CDR (Call Detail Records)

### Storage

- Partitioned tables (monthly)
- Retention policies
- Archival support
- CSV export

### Fields

| Field | Description |
|-------|-------------|
| call_id | Unique call identifier |
| account_id | Customer account |
| carrier_id | Terminating carrier |
| source_number | Calling party |
| destination_number | Called party |
| start_time | Call initiation |
| answer_time | Call answered |
| end_time | Call ended |
| duration | Total duration (seconds) |
| billable_seconds | Billed duration |
| status | ANSWERED/FAILED/BUSY/etc |
| release_cause | SIP response code |
| cost | Calculated cost |
| pdd | Post-dial delay (ms) |
| mos | Mean Opinion Score |
| jitter | Packet jitter |
| packet_loss | Packet loss % |

### Reporting

#### Traffic Statistics
- Total/answered/failed calls
- Total minutes
- ASR (Answer Seizure Ratio)
- ACD (Average Call Duration)
- PDD (Post-Dial Delay)
- Cost/revenue/margin

Grouping: Hourly, Daily, Monthly

#### Carrier Reports
- Per-carrier performance
- Quality metrics
- Cost analysis
- Failure rates

#### Destination Reports
- Per-prefix analysis
- Country breakdown
- Rate comparison
- Volume trends

#### Real-Time Stats
- Active calls
- Calls per second
- 5-minute rolling statistics

## SIP Trunk Management

### Trunk Types

- Outbound (originating)
- Inbound (terminating)
- Bidirectional

### Authentication

- IP-based
- Digest (username/password)
- Registration-based

### DID Management

- Country/area code tracking
- Routing destinations:
  - Extension
  - Queue
  - IVR Menu
  - Ring Group
  - External number

## API Reference

### Routing

```
POST /api/v1/routing/find
POST /api/v1/routing/stats/record
GET  /api/v1/routing/stats/carriers
```

### Billing

```
POST /api/v1/billing/prepaid/authorize
POST /api/v1/billing/prepaid/reauthorize
POST /api/v1/billing/prepaid/end
POST /api/v1/billing/charge
POST /api/v1/billing/topup
GET  /api/v1/billing/balance/:account_id
POST /api/v1/billing/invoice/generate
```

### CDRs

```
GET  /api/v1/cdrs
GET  /api/v1/cdrs/export
GET  /api/v1/cdrs/summary
GET  /api/v1/cdrs/stats/traffic
GET  /api/v1/cdrs/stats/realtime
GET  /api/v1/cdrs/reports/carrier
GET  /api/v1/cdrs/reports/destination
```

### SIP Trunks

```
POST   /api/v1/sip-trunks
GET    /api/v1/sip-trunks
GET    /api/v1/sip-trunks/:id
PUT    /api/v1/sip-trunks/:id
DELETE /api/v1/sip-trunks/:id
GET    /api/v1/sip-trunks/:id/stats
```

### DIDs

```
POST   /api/v1/dids
GET    /api/v1/dids
GET    /api/v1/dids/:number
PUT    /api/v1/dids/:id/routing
DELETE /api/v1/dids/:id
GET    /api/v1/dids/:number/route
```

### PBX

```
GET  /api/v1/pbx/extensions/:number
POST /api/v1/pbx/ivr/process
POST /api/v1/pbx/queues/:id/enter
POST /api/v1/pbx/queues/:id/leave
GET  /api/v1/pbx/queues/:id/state
POST /api/v1/pbx/conferences/:id/join
POST /api/v1/pbx/conferences/:id/leave
POST /api/v1/pbx/voicemail
GET  /api/v1/pbx/voicemail/:extension_id
```

### SBC

```
POST /api/v1/sbc/security/check
POST /api/v1/sbc/fraud/check
GET  /api/v1/sbc/profiles/:id
```

## Database Schema

The softswitch uses YugabyteDB with the following key tables:

- `accounts` - Customer/vendor accounts
- `carriers` - Termination carriers
- `sip_trunks` - SIP trunk configuration
- `routing_plans` - Routing plan definitions
- `routing_rules` - Prefix routing rules
- `rate_plans` - Rate plan definitions
- `rates` - Per-prefix rates
- `did_numbers` - DID inventory
- `extensions` - PBX extensions
- `ivr_menus` - IVR menu definitions
- `call_queues` - Queue configuration
- `conference_bridges` - Conference rooms
- `cdrs` - Call detail records (partitioned)
- `balance_transactions` - Balance history
- `invoices` - Generated invoices
- `sbc_profiles` - SBC configuration
- `ip_acls` - Access control lists
- `fraud_rules` - Fraud detection rules
- `fraud_alerts` - Fraud alert history

## Configuration

### Environment Variables

```bash
# Database
YUGABYTE_HOST=localhost
YUGABYTE_PORT=5433
YUGABYTE_DATABASE=voice_switch
YUGABYTE_USER=voice_switch
YUGABYTE_PASSWORD=secret

# Cache
DRAGONFLY_HOST=localhost
DRAGONFLY_PORT=6379

# Routing
ROUTING_COST_WEIGHT=0.4
ROUTING_ASR_WEIGHT=0.3
ROUTING_ACD_WEIGHT=0.2
ROUTING_LATENCY_WEIGHT=0.1

# Billing
BILLING_INCREMENT=6
BILLING_GRACE_PERIOD=3
BILLING_MIN_BALANCE=0.10

# SBC
SBC_EXTERNAL_IP=your.public.ip
SBC_EXTERNAL_DOMAIN=sip.yourdomain.com
SBC_BAN_DURATION=15m
```

## Performance Considerations

1. **CDR Partitioning**: Monthly partitions for efficient queries
2. **Materialized Views**: Pre-aggregated reports
3. **Caching**: DragonflyDB for hot data (rates, routes, stats)
4. **Connection Pooling**: pgx pool for database
5. **Circuit Breakers**: Automatic carrier failover

## Monitoring

Key metrics to track:
- Calls per second (CPS)
- Active calls
- ASR/ACD per carrier
- Billing session count
- Queue wait times
- Conference participant count
- Security events
- Fraud alerts
