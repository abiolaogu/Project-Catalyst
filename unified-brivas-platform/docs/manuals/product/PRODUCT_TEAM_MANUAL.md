# Voice-Switch-IM: Product Team Manual

> **Audience**: Product Managers, Product Owners, UX Designers
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: Platform Capabilities (30 min)

### Core Features by Class

| Class 4 (Wholesale) | Class 5 (Retail) | Modern |
|---------------------|------------------|--------|
| LCR Routing | PBX/Extensions | WebRTC |
| Carrier Interconnect | IVR | Instant Messaging |
| Wholesale Billing | Voicemail | Video Calling |
| Fraud Detection | Conferencing | Push Notifications |
| Quality Routing | Call Recording | File Transfer |

### Market Positioning
- **ITSP Market**: All-in-one wholesale + retail
- **Enterprise Market**: Unified communications
- **Developer Market**: API-first platform

---

## Module 2: Roadmap Management (45 min)

### Current Roadmap (Q1 2026)

| Priority | Feature | Status | ETA |
|----------|---------|--------|-----|
| **P0** | E911 Integration | Planning | Feb |
| **P0** | Prepaid Reauthorization | In Dev | Jan |
| **P1** | SMS/MMS Gateway | Backlog | Mar |
| **P1** | Mobile SDK | Backlog | Mar |
| **P2** | AI-Powered IVR | Research | Q2 |
| **P2** | Video MCU | Backlog | Q2 |

### Feature Request Workflow
```
1. Submit → Product Backlog
2. Triage → P0-P4 Priority
3. Spec → PRD Document
4. Design → UX Mockups
5. Development → Sprint Backlog
6. Release → Changelog
```

---

## Module 3: Analytics & Metrics (1 hr)

### Key Product Metrics

| Metric | Definition | Target |
|--------|------------|--------|
| **DAU** | Daily active users | Growing |
| **Call Volume** | Calls/day | Baseline |
| **ARPU** | Revenue per user | >$50/mo |
| **Churn Rate** | Monthly churn | <3% |
| **Feature Adoption** | % using new feature | >30% |

### Data Sources

| Source | Metrics |
|--------|---------|
| **ClickHouse** | CDR volume, call patterns |
| **Prometheus** | System performance |
| **Mixpanel** | User behavior |
| **Stripe** | Revenue metrics |

### Dashboard Access
- [Product Dashboard](https://grafana.voice-switch.com/d/product)
- [Revenue Dashboard](https://grafana.voice-switch.com/d/revenue)
- [User Analytics](https://mixpanel.com/project/voice-switch)

---

## Module 4: Competitive Intelligence (30 min)

### Competitive Landscape

| Competitor | Strength | Weakness | Our Advantage |
|------------|----------|----------|---------------|
| Twilio | Developer experience | Expensive | 3x cheaper |
| Bandwidth | Carrier relationships | Limited features | Full stack |
| Vonage | Enterprise presence | Legacy platform | Modern |
| Plivo | API simplicity | No Class 4 | Complete |

### Win/Loss Analysis
- **Win Reasons**: Price, performance, flexibility
- **Loss Reasons**: Brand recognition, existing contracts

---

## Module 5: User Research (30 min)

### User Personas

| Persona | Role | Needs | Pain Points |
|---------|------|-------|-------------|
| **Tech Tom** | CTO at ITSP | Scale, reliability | Vendor lock-in |
| **Finance Fiona** | CFO | Cost control | Billing complexity |
| **Ops Oliver** | NOC Manager | Monitoring | Alert fatigue |
| **Developer Dave** | Integration dev | Clear APIs | Documentation gaps |

### Research Methods
- User interviews (quarterly)
- NPS surveys (monthly)
- Usage analytics (continuous)
- Support ticket analysis (weekly)

---

## Quick Links

- [PRD Template](./templates/prd.md)
- [Sprint Board](https://jira.company.com/voice-switch)
- [Design System](https://figma.com/voice-switch)
- [Changelog](https://docs.voice-switch.com/changelog)

---

*For feature requests, email product@company.com*
