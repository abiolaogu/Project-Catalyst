# Voice-Switch-IM: Customer Support Manual

> **Audience**: Customer Support, Technical Support, Help Desk
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: Support Tiers & Escalation (30 min)

### Support Levels

| Tier | Scope | Response Time |
|------|-------|---------------|
| **L1** | Basic troubleshooting, FAQ | 15 min |
| **L2** | Configuration, account issues | 1 hr |
| **L3** | Technical investigation | 4 hrs |
| **Engineering** | Code-level fixes | 24 hrs |

### Escalation Matrix

| Issue Type | L1 Actions | Escalate To |
|------------|------------|-------------|
| **Can't login** | Reset password, check MFA | L2 if persistent |
| **Call quality** | Check network, codecs | L2/L3 |
| **Billing dispute** | Verify CDRs | Finance |
| **Complete outage** | Check status page | NOC/SRE immediately |

---

## Module 2: Common Issues & Resolutions (1.5 hr)

### Issue: "I can't make calls"

**Diagnostic Steps:**
1. Check registration status in portal
2. Verify SIP credentials
3. Test with web dialer (WebRTC)
4. Check firewall/NAT

**Resolution Paths:**
| Cause | Solution |
|-------|----------|
| Wrong password | Reset SIP password |
| NAT issue | Enable STUN/TURN |
| Codec mismatch | Align codec settings |
| Account suspended | Check balance, reactivate |

### Issue: "Calls dropping mid-conversation"

**Diagnostic Steps:**
1. Check network stability (ping, jitter)
2. Review CDR for disconnect cause
3. Check RTPEngine logs

**Common Causes:**
| Cause | Solution |
|-------|----------|
| Session timer | Extend session refresh |
| NAT timeout | Enable keep-alives |
| Codec issue | Switch to OPUS |

### Issue: "Poor audio quality"

**Diagnostic Steps:**
1. Check MOS score in CDR
2. Review jitter/packet loss metrics
3. Test with different network

**Resolution:**
| Metric | Threshold | Action |
|--------|-----------|--------|
| Jitter >50ms | High | Suggest QoS |
| Packet loss >1% | Critical | Check route |
| MOS <3.5 | Poor | Optimize codec |

---

## Module 3: Portal Navigation (45 min)

### Customer Portal Features

| Section | Purpose |
|---------|---------|
| **Dashboard** | Overview, active calls, balance |
| **Extensions** | Manage users, devices |
| **Call History** | View CDRs, recordings |
| **Settings** | Voicemail, forwarding |
| **Billing** | Invoices, payments |

### Admin Actions

| Action | Path | Access Level |
|--------|------|--------------|
| Reset password | Users → Edit → Reset | L1 |
| View CDR | CDRs → Search | L1 |
| Change rate plan | Account → Billing | L2 |
| Unlock account | Users → Unlock | L2 |

---

## Module 4: Ticket Management (30 min)

### Ticket Fields

| Field | Required | Description |
|-------|----------|-------------|
| **Subject** | Yes | Brief issue summary |
| **Priority** | Yes | P1-P4 based on impact |
| **Category** | Yes | Billing, Technical, Account |
| **Account ID** | Yes | Customer identifier |
| **Call ID** | If applicable | For call-related issues |

### SLA Targets

| Priority | First Response | Resolution |
|----------|----------------|------------|
| **P1** | 15 min | 2 hrs |
| **P2** | 1 hr | 8 hrs |
| **P3** | 4 hrs | 24 hrs |
| **P4** | 24 hrs | 72 hrs |

---

## Module 5: Knowledge Base (30 min)

### Top KB Articles

1. **KB-001**: Setting up SIP phone
2. **KB-002**: Configuring voicemail
3. **KB-003**: Understanding your invoice
4. **KB-004**: WebRTC browser requirements
5. **KB-005**: Firewall configuration guide

### Creating KB Articles

- Use clear, step-by-step format
- Include screenshots
- Test instructions before publishing
- Tag with relevant keywords

---

## Quick Reference

### Status Page
`status.voice-switch.com`

### Support Hours
- L1/L2: 24/7
- L3: Business hours (Mon-Fri 9-6)
- Emergency: 24/7 on-call

### Escalation Contacts
- NOC: noc@company.com
- Engineering: engineering@company.com
- Management: support-escalation@company.com

---

*For customer-facing documentation, refer to [Customer Manual](../customer/)*
