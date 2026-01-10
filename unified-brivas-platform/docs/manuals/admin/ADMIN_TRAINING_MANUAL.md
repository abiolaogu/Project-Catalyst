# Voice-Switch-IM: Administrator Training Manual

> **Audience**: System Administrators, Platform Operators
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: Platform Overview (30 min)

### Learning Objectives
- Understand the platform architecture
- Identify key components and their roles
- Navigate the admin interface

### Content
1. **Architecture Review**
   - Edge Layer (XDP, Cilium)
   - Signaling (Kamailio, OpenSIPS, FreeSWITCH)
   - Data (YugabyteDB, ClickHouse, DragonflyDB)

2. **Admin Portal Tour**
   - Dashboard overview
   - Navigation structure
   - User preferences

---

## Module 2: User & Account Management (45 min)

### Learning Objectives
- Create and manage accounts
- Configure roles and permissions
- Handle multi-tenancy

### Content
1. **Account Types**
   - Customer (Retail end-users)
   - Vendor (Upstream carriers)
   - Reseller (White-label partners)

2. **User Creation**
   ```
   Admin Portal → Users → Create New
   - Username, Email, Role
   - Assign to Account
   - Enable MFA
   ```

3. **Role-Based Access Control (RBAC)**
   | Role | Permissions |
   |------|-------------|
   | **Super Admin** | Full access |
   | **Account Admin** | Account-level management |
   | **Billing Admin** | Invoices, payments |
   | **NOC Operator** | Read-only, monitoring |

---

## Module 3: Carrier & Trunk Management (1 hr)

### Learning Objectives
- Configure carrier interconnects
- Manage SIP trunks
- Set up routing rules

### Content
1. **Adding a Carrier**
   ```
   Carriers → Add New
   - Name, IP Address, Port
   - Authentication (IP/Digest)
   - Codec priority
   - Capacity limits
   ```

2. **SIP Trunk Configuration**
   - Inbound vs Outbound
   - Registration settings
   - Failover configuration

3. **Least Cost Routing (LCR)**
   - Rate plan assignment
   - Prefix matching
   - Quality-based routing

---

## Module 4: Billing Operations (1 hr)

### Learning Objectives
- Configure rate plans
- Manage invoicing
- Handle prepaid accounts

### Content
1. **Rate Plan Setup**
   - Per-minute vs Per-second billing
   - Connection fees
   - Effective dates

2. **Invoice Generation**
   ```
   Billing → Invoices → Generate
   - Select billing period
   - Choose accounts
   - Preview and confirm
   ```

3. **Prepaid Management**
   - Balance top-ups
   - Reauthorization settings
   - Low balance alerts

---

## Module 5: Monitoring & Troubleshooting (1.5 hr)

### Learning Objectives
- Use Grafana dashboards
- Interpret key metrics
- Diagnose common issues

### Content
1. **Key Dashboards**
   | Dashboard | Purpose |
   |-----------|---------|
   | Real-time Ops | Live call metrics |
   | Carrier Health | ASR/ACD per carrier |
   | CDR Analytics | Revenue, traffic patterns |
   | System Health | CPU, memory, disk |

2. **Common Issues & Solutions**
   | Symptom | Cause | Solution |
   |---------|-------|----------|
   | 503 Errors | DB overload | Scale replicas |
   | Low ASR | Carrier issue | Check carrier logs |
   | High PDD | Network latency | Optimize routing |

3. **Log Analysis**
   - Kamailio: `/var/log/kamailio/kamailio.log`
   - API: `kubectl logs -l app=carrier-api`
   - CDRs: ClickHouse `system.query_log`

---

## Module 6: Backup & Recovery (45 min)

### Learning Objectives
- Perform database backups
- Execute disaster recovery
- Validate data integrity

### Content
1. **Backup Procedures**
   ```bash
   # YugabyteDB
   yb_admin create_snapshot "daily_backup"
   
   # ClickHouse
   clickhouse-client --query "BACKUP TABLE cdrs TO Disk('backups', 'cdrs_backup')"
   ```

2. **Recovery Steps**
   - Identify failure point
   - Restore from snapshot
   - Validate data integrity
   - Resume operations

---

## Certification Exam

- **Duration**: 60 minutes
- **Questions**: 50 multiple choice
- **Passing Score**: 80%
- **Topics**: All modules

---

*For hands-on labs, access the training environment at `training.voice-switch.local`*
