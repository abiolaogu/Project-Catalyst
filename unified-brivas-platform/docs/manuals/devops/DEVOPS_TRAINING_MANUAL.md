# Voice-Switch-IM: DevOps Training Manual

> **Audience**: DevOps Engineers, Platform Engineers, Release Engineers
> **Version**: 2.0 | **Date**: Jan 10, 2026

---

## Module 1: Infrastructure Overview (45 min)

### Technology Stack

| Layer | Technology |
|-------|------------|
| **Container Runtime** | containerd |
| **Orchestration** | Kubernetes (K8s/K3s) |
| **Service Mesh** | Cilium + Istio |
| **Load Balancing** | XDP/eBPF, Traefik |
| **GitOps** | ArgoCD |
| **IaC** | Terraform, Pulumi |
| **CI/CD** | GitHub Actions |

### Repository Structure
```
voice-switch-im/
├── backend/           # Go API, Rust CDR engine
├── k8s/
│   ├── base/          # Common manifests
│   └── overlays/      # Environment-specific
├── terraform/         # Infrastructure
├── .github/workflows/ # CI/CD pipelines
└── docker-compose.yml # Local development
```

---

## Module 2: CI/CD Pipeline (1 hr)

### Pipeline Stages

```mermaid
flowchart LR
    A[Push] --> B[Lint & Test]
    B --> C[Build Images]
    C --> D[Security Scan]
    D --> E[Deploy Staging]
    E --> F[Integration Tests]
    F --> G[Deploy Production]
```

### GitHub Actions Workflows

| Workflow | Trigger | Actions |
|----------|---------|---------|
| **CI** | PR, push | Lint, test, build |
| **CD-Staging** | Merge to main | Deploy to staging |
| **CD-Production** | Tag v*.*.* | Deploy to prod |
| **Security** | Weekly | Vulnerability scan |

### Build Configuration
```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v4
        with: { go-version: '1.24' }
      - run: go test ./...
      - run: go build ./cmd/carrier-api
```

---

## Module 3: Kubernetes Operations (1.5 hr)

### Kustomize Structure

```
k8s/
├── base/
│   ├── kustomization.yaml
│   ├── carrier-api.yaml
│   ├── yugabyte.yaml
│   └── clickhouse.yaml
└── overlays/
    ├── dev/
    ├── staging/
    └── production/
        └── kustomization.yaml
```

### Common Commands
```bash
# Apply to staging
kubectl apply -k k8s/overlays/staging

# Check deployment
kubectl get pods -n voice-switch

# View logs
kubectl logs -l app=carrier-api -f

# Scale
kubectl scale deployment carrier-api --replicas=5

# Rollback
kubectl rollout undo deployment/carrier-api
```

### ArgoCD Sync
```yaml
# argocd-application.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: voice-switch-prod
spec:
  project: default
  source:
    repoURL: https://github.com/org/voice-switch-im
    path: k8s/overlays/production
  destination:
    server: https://kubernetes.default.svc
    namespace: voice-switch
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

---

## Module 4: Infrastructure as Code (1 hr)

### Terraform Modules

| Module | Purpose |
|--------|---------|
| **networking** | VPC, subnets, DNS |
| **kubernetes** | K8s cluster provisioning |
| **database** | YugabyteDB, ClickHouse |
| **monitoring** | Prometheus, Grafana |

### Example: K8s Cluster
```hcl
module "kubernetes" {
  source = "./modules/kubernetes"
  
  cluster_name    = "voice-switch-prod"
  region          = "us-east-1"
  node_count      = 5
  node_type       = "m5.2xlarge"
  k8s_version     = "1.28"
}
```

### State Management
- Backend: S3 + DynamoDB locking
- Workspaces: dev, staging, prod
- Secrets: Vault integration

---

## Module 5: Observability Setup (45 min)

### Prometheus Stack

```yaml
# kube-prometheus-stack values
prometheus:
  retention: 30d
  storageSpec:
    volumeClaimTemplate:
      spec:
        storageClassName: ssd
        resources:
          requests:
            storage: 100Gi

grafana:
  dashboardProviders:
    - name: 'voice-switch'
      folder: 'Voice Switch'
      type: file
      options:
        path: /var/lib/grafana/dashboards
```

### Alert Rules
```yaml
- alert: HighAPIErrorRate
  expr: rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.01
  for: 5m
  labels:
    severity: critical
  annotations:
    summary: "High API error rate"
```

---

## Deployment Checklist

- [ ] All tests passing
- [ ] Security scan clean
- [ ] Staging deployed and verified
- [ ] Change request approved
- [ ] Rollback plan documented
- [ ] Monitoring dashboards ready
- [ ] On-call notified

---

*For infrastructure access, contact devops-admin@company.com*
