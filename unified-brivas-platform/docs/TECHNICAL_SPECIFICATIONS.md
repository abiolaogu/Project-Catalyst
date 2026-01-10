# Voice-Switch-IM: Technical Specifications

> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## 1. Protocol Specifications

### 1.1 SIP (RFC 3261)

| Parameter | Specification |
|-----------|---------------|
| **Transport** | UDP, TCP, TLS, WS, WSS |
| **Proxy Mode** | Stateful (TM module) |
| **Extensions** | RFC 3262 (PRACK), RFC 3311 (UPDATE), RFC 3515 (REFER) |
| **Auth** | MD5 Digest (RFC 2617), TLS Client Certs |
| **Max Concurrent** | 50,000 per Kamailio instance |

### 1.2 RTP/RTCP (RFC 3550)

| Parameter | Specification |
|-----------|---------------|
| **DTMF** | RFC 2833 (telephone-events) |
| **Codecs** | G.711 μ/A, G.729, OPUS, AMR, VP8, H.264 |
| **Encryption** | SRTP (RFC 3711), DTLS-SRTP (RFC 5764) |
| **ICE** | Full ICE (RFC 5245), ICE-Lite |
| **NAT Traversal** | STUN/TURN (RFC 5389/5766) |

### 1.3 WebRTC

| Parameter | Specification |
|-----------|---------------|
| **Signaling** | WebSocket + Custom JSON |
| **SRTP** | Mandatory, DTLS key exchange |
| **Data Channel** | SCTP over DTLS |
| **Supported Browsers** | Chrome 90+, Firefox 85+, Safari 14+, Edge 90+ |

### 1.4 IM/XMPP (RFC 6120/6121)

| Parameter | Specification |
|-----------|---------------|
| **Server** | MongooseIM 6.x |
| **Extensions** | XEP-0045 (MUC), XEP-0313 (MAM), XEP-0363 (HTTP Upload) |
| **Auth** | SASL SCRAM-SHA-256 |
| **TLS** | Required (1.3 preferred) |

---

## 2. API Specifications

### 2.1 REST API

| Endpoint Group | Base Path | Auth | Rate Limit |
|----------------|-----------|------|------------|
| **Carriers** | `/api/v1/carriers` | JWT/API Key | 1000/min |
| **CDRs** | `/api/v1/cdrs` | JWT | 500/min |
| **WebRTC** | `/api/v1/webrtc` | JWT | 2000/min |
| **Billing** | `/api/v1/billing` | JWT | 500/min |
| **Reporting** | `/api/v1/reports` | JWT | 100/min |

### 2.2 GraphQL API

| Endpoint | Path | Auth |
|----------|------|------|
| **Query/Mutation** | `/v1/graphql` | JWT (Hasura) |
| **Subscriptions** | `/v1/graphql` | JWT + WebSocket |

### 2.3 WebSocket API

| Endpoint | Path | Protocol |
|----------|------|----------|
| **WebRTC Signaling** | `/ws/webrtc` | Custom JSON |
| **SIP over WS** | `/ws/sip` | RFC 7118 |
| **Events** | `/ws/events` | Custom JSON |

---

## 3. Database Specifications

### 3.1 YugabyteDB (OLTP)

| Parameter | Specification |
|-----------|---------------|
| **Replication Factor** | 3 (default) |
| **Consistency** | Strong (RAFT) |
| **Sharding** | Hash + Range |
| **Max Tablet Size** | 16 GB |
| **Compatible** | PostgreSQL 11 |

### 3.2 ClickHouse (OLAP)

| Parameter | Specification |
|-----------|---------------|
| **Engine** | MergeTree (ReplicatedMergeTree for HA) |
| **Partitioning** | Monthly (toYYYYMM) |
| **TTL** | 2 years (CDRs), 7 days (traces) |
| **Compression** | ZSTD (10-20x) |
| **Insert Rate** | 1M+ rows/sec (batch) |

### 3.3 DragonflyDB (Cache)

| Parameter | Specification |
|-----------|---------------|
| **Protocol** | Redis-compatible |
| **Memory Mode** | Direct/Tiered |
| **Max Memory** | 32 GB per instance |
| **Eviction** | LRU |
| **Pub/Sub** | Supported |

---

## 4. Security Specifications

### 4.1 Authentication

| Method | Use Case |
|--------|----------|
| **JWT** | API access |
| **API Keys** | M2M integration |
| **SIP Digest** | SIP device auth |
| **TLS Client Certs** | Carrier interconnect |
| **SASL SCRAM** | XMPP auth |

### 4.2 Encryption

| Layer | Protocol |
|-------|----------|
| **API** | TLS 1.3 |
| **SIP** | TLS 1.2+ / SRTP |
| **WebRTC** | DTLS 1.2 + SRTP |
| **Database** | TLS in transit, AES-256 at rest |
| **IM** | TLS 1.3 (OMEMO pending) |

### 4.3 Network Security

| Control | Implementation |
|---------|----------------|
| **DDoS** | XDP rate limiting (100K req/s/IP) |
| **WAF** | ModSecurity (OWASP rules) |
| **IP ACL** | Whitelist/Blacklist per carrier |
| **Geo-blocking** | PowerDNS + GeoIP |

---

## 5. Performance Specifications

### 5.1 Latency Targets

| Operation | Target (p99) |
|-----------|--------------|
| **API Request** | <5ms |
| **SIP INVITE->180** | <100ms |
| **Post-Dial Delay** | <500ms |
| **CDR Ingestion** | <1s |
| **Analytics Query** | <2s |

### 5.2 Throughput Targets

| Component | Target |
|-----------|--------|
| **API Gateway** | 50,000 req/s |
| **Kamailio SBC** | 10,000 CPS |
| **FreeSWITCH** | 10,000 concurrent calls |
| **RTPEngine** | 20,000 streams |
| **CDR Ingestion** | 1,000,000 rows/s |

---

## 6. Integration Interfaces

### 6.1 Carrier Interconnect

| Protocol | Port | Description |
|----------|------|-------------|
| **SIP/UDP** | 5060 | Standard signaling |
| **SIP/TCP** | 5060 | Reliable signaling |
| **SIP/TLS** | 5061 | Secure signaling |
| **RTP** | 10000-20000 | Media |

### 6.2 External Services

| Service | Protocol | Purpose |
|---------|----------|---------|
| **NPAC/LRN** | REST/SOAP | Number portability |
| **CNAM** | REST | Caller ID lookup |
| **E911** | SIP/REST | Emergency routing |
| **Payment Gateway** | REST | Billing integration |
| **FCM/APNs** | HTTPS | Push notifications |

---

## 7. Compliance & Standards

| Standard | Status | Notes |
|----------|--------|-------|
| **STIR/SHAKEN** | ✅ Compliant | A/B/C attestation |
| **GDPR** | ✅ Compliant | Data encryption, retention |
| **PCI-DSS** | ⚠️ Partial | Payment processing isolated |
| **SOC 2 Type II** | 🔄 In Progress | Audit scheduled |
| **HIPAA** | ⚠️ Pending | BAA required for healthcare |
| **FCC Robocall** | ✅ Compliant | SHAKEN mandatory |

---

## 8. High Availability Specifications

### 8.1 Failover

| Component | Mechanism | RTO | RPO |
|-----------|-----------|-----|-----|
| **API** | K8s ReplicaSet | <5s | 0 |
| **Kamailio** | Active/Active | <1s | 0 |
| **YugabyteDB** | RAFT consensus | <10s | 0 |
| **ClickHouse** | Replication | <30s | <1min |
| **DragonflyDB** | Sentinel | <1s | <1s |

### 8.2 Disaster Recovery

| Region | Role | Sync |
|--------|------|------|
| **US-East** | Primary | - |
| **EU-West** | Hot Standby | Async (10s lag) |
| **APAC** | Hot Standby | Async (50s lag) |

---

*This document should be read alongside:*
- [ARCHITECTURE_AND_TECH_STACK.md](./ARCHITECTURE_AND_TECH_STACK.md)
- [PLATFORM_CAPABILITIES.md](./PLATFORM_CAPABILITIES.md)
