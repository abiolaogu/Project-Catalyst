# Voice-Switch-IM: Operations & SRE Training Manual

> **Audience**: Operations Team, Site Reliability Engineers, NOC Staff
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: Operational Overview (30 min)

### Learning Objectives
- Understand platform SLOs/SLIs
- Navigate monitoring tools
- Identify critical paths

### Service Level Objectives (SLOs)

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Availability** | 99.99% | Uptime per month |
| **API Latency (p99)** | <5ms | Prometheus |
| **Call Setup Success** | >95% | ASR metric |
| **CDR Ingestion Lag** | <1s | ClickHouse lag |

---

## Module 2: Monitoring & Alerting (1 hr)

### Grafana Dashboards

| Dashboard | Key Metrics | Refresh |
|-----------|-------------|---------|
| **Real-time Ops** | Active calls, CPS, ASR | 5s |
| **Carrier Health** | Per-carrier ASR/ACD | 15s |
| **System Health** | CPU, Memory, Disk | 10s |
| **CDR Analytics** | Volume, Revenue | 1m |

### Alert Thresholds

| Alert | Condition | Severity |
|-------|-----------|----------|
| **API Error Rate** | >1% for 5m | Critical |
| **Database Latency** | p99 >100ms | Warning |
| **Disk Usage** | >80% | Warning |
| **Call Drop Rate** | >5% | Critical |

---

## Module 3: Incident Response (1.5 hr)

### Incident Severity Levels

| Level | Impact | Response Time |
|-------|--------|---------------|
| **P1** | Complete outage | 5 min |
| **P2** | Major degradation | 15 min |
| **P3** | Minor impact | 1 hr |
| **P4** | Low impact | 24 hr |

### Runbooks

#### RB-001: API Gateway Down
```
1. Check K8s pod status: kubectl get pods -l app=carrier-api
2. Restart if crashlooping: kubectl rollout restart deployment/carrier-api
3. Check DB connectivity: kubectl logs -l app=carrier-api | grep "database"
4. Scale if needed: kubectl scale deployment/carrier-api --replicas=5
5. Page DBA if DB issue
```

#### RB-002: High CDR Lag
```
1. Check ClickHouse health: clickhouse-client -q "SELECT * FROM system.replication_queue"
2. Check insert rate: grafana → CDR Ingestion dashboard
3. Scale CDR workers if needed
4. Check Kafka consumer lag
```

---

## Module 4: Capacity Management (45 min)

### Scaling Triggers

| Component | Scale Up When | Scale Down When |
|-----------|---------------|-----------------|
| **API Gateway** | CPU >70% | CPU <30% for 30m |
| **Kamailio** | Concurrent >80% | Concurrent <40% |
| **ClickHouse** | Disk >70% | N/A |

### HPA Configuration
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: carrier-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: carrier-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

---

## Module 5: Maintenance Procedures (1 hr)

### Scheduled Maintenance

| Task | Frequency | Duration |
|------|-----------|----------|
| **K8s Upgrades** | Quarterly | 2-4 hrs |
| **DB Vacuum** | Weekly | 30 min |
| **Log Rotation** | Daily | Automated |
| **Cert Renewal** | 60 days | Automated |

### Rolling Updates
```bash
# Update carrier-api
kubectl set image deployment/carrier-api carrier-api=registry/carrier-api:v2.1

# Monitor rollout
kubectl rollout status deployment/carrier-api

# Rollback if needed
kubectl rollout undo deployment/carrier-api
```

---

## On-Call Checklist

- [ ] Verify monitoring dashboards are green
- [ ] Check recent deployments
- [ ] Review alert history
- [ ] Confirm backup status
- [ ] Test PagerDuty integration

---

*Escalation path: NOC → SRE → Platform Lead → CTO*
