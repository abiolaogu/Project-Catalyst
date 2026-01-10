# Voice-Switch-IM: Audit & Compliance Manual

> **Audience**: Audit Team, Compliance Officers, Legal Team
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: Regulatory Framework (30 min)

### Applicable Regulations

| Regulation | Scope | Status |
|------------|-------|--------|
| **STIR/SHAKEN** | Caller ID authentication | ✅ Compliant |
| **GDPR** | EU data protection | ✅ Compliant |
| **CCPA** | California privacy | ✅ Compliant |
| **FCC Robocall** | Anti-spam | ✅ Compliant |
| **PCI-DSS** | Payment security | ⚠️ In Progress |
| **SOC 2 Type II** | Service controls | 🔄 Audit Ready |
| **HIPAA** | Healthcare data | ⚠️ BAA Required |

---

## Module 2: Audit Trail Access (1 hr)

### Audit Log Sources

| System | Log Type | Retention |
|--------|----------|-----------|
| **API Gateway** | Access logs | 90 days |
| **Admin Portal** | User actions | 1 year |
| **Database** | Query logs | 30 days |
| **CDRs** | Call records | 2 years |
| **Billing** | Transactions | 7 years |

### Accessing Audit Logs

1. **Via Admin Portal**
   ```
   Admin → Audit Logs → Search
   - Filter by user, action, date range
   - Export to CSV
   ```

2. **Via ClickHouse**
   ```sql
   SELECT timestamp, user_id, action, details
   FROM audit_logs
   WHERE timestamp >= '2026-01-01'
     AND action = 'rate_plan_change'
   ORDER BY timestamp DESC
   ```

### Audit Report Generation
```
Reports → Compliance → Generate Audit Report
- Select period
- Include: User activity, Configuration changes, Access logs
- Format: PDF/Excel
```

---

## Module 3: Data Protection Controls (45 min)

### PII Handling

| Data Type | Classification | Protection |
|-----------|----------------|------------|
| **Phone Numbers** | PII | Encrypted, masked in logs |
| **Call Recordings** | Sensitive | AES-256, access-logged |
| **Billing Info** | PCI | Tokenized, isolated |
| **User Credentials** | Critical | Hashed (bcrypt), MFA |

### Data Retention

| Data Category | Retention | Deletion Method |
|---------------|-----------|-----------------|
| CDRs | 2 years | ClickHouse TTL |
| Recordings | 1 year | Automated purge |
| Logs | 90 days | Log rotation |
| Backups | 30 days | Scheduled delete |

### Right to Erasure (GDPR Art. 17)
```
1. Receive request via privacy@company.com
2. Verify identity
3. Locate all user data (CDRs, recordings, account)
4. Execute deletion within 30 days
5. Confirm deletion to requestor
```

---

## Module 4: Access Controls (45 min)

### Role-Based Access Control

| Role | Access Level |
|------|--------------|
| **Auditor** | Read-only all logs |
| **Compliance** | Read-only + export |
| **Security** | Read + investigate |
| **Super Admin** | Full access |

### Access Review Procedure
- **Frequency**: Quarterly
- **Scope**: All privileged accounts
- **Output**: Access certification report

### Privileged Access Management
- Just-in-time access for production
- All access logged and reviewed
- 30-day expiry on elevated access

---

## Module 5: Compliance Reports (30 min)

### Standard Reports

| Report | Frequency | Audience |
|--------|-----------|----------|
| **SOC 2 Evidence** | Continuous | Auditors |
| **Access Review** | Quarterly | Compliance |
| **Incident Report** | Per event | Legal |
| **STIR/SHAKEN Compliance** | Monthly | Regulatory |

### Evidence Collection for SOC 2

| Control | Evidence |
|---------|----------|
| **CC6.1** | Change management logs |
| **CC6.2** | Access control configs |
| **CC7.1** | Incident response docs |
| **CC7.2** | Backup verification logs |

---

## Key Contacts

| Role | Contact |
|------|---------|
| **DPO** | dpo@company.com |
| **Compliance** | compliance@company.com |
| **Legal** | legal@company.com |
| **Security** | security@company.com |

---

*For audit requests, contact compliance@company.com*
