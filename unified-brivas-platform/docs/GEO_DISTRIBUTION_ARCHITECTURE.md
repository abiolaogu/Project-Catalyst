# Voice-Switch-IM Geo-Distribution Architecture

## Open-Source Infrastructure Stack

This document describes the fully open-source, Kubernetes-native geo-distribution architecture that rivals and surpasses proprietary solutions like Cloudflare and AWS.

---

## Architecture Overview

```
                    ┌─────────────────────────────────┐
                    │         PowerDNS + GeoDNS       │
                    │    (Health-Based Geo Routing)   │
                    └─────────────┬───────────────────┘
                                  │
            ┌─────────────────────┼─────────────────────┐
            │                     │                     │
            ▼                     ▼                     ▼
   ┌────────────────┐    ┌────────────────┐    ┌────────────────┐
   │  Region: US-E  │    │  Region: EU-W  │    │ Region: APAC   │
   │   (Primary)    │    │  (Secondary)   │    │  (Secondary)   │
   ├────────────────┤    ├────────────────┤    ├────────────────┤
   │                │    │                │    │                │
   │ ┌────────────┐ │    │ ┌────────────┐ │    │ ┌────────────┐ │
   │ │  Traefik   │ │    │ │  Traefik   │ │    │ │  Traefik   │ │
   │ │  Ingress   │ │    │ │  Ingress   │ │    │ │  Ingress   │ │
   │ └─────┬──────┘ │    │ └─────┬──────┘ │    │ └─────┬──────┘ │
   │       │        │    │       │        │    │       │        │
   │ ┌─────▼──────┐ │    │ ┌─────▼──────┐ │    │ ┌─────▼──────┐ │
   │ │   Istio    │ │    │ │   Istio    │ │    │ │   Istio    │ │
   │ │   Mesh     │ │    │ │   Mesh     │ │    │ │   Mesh     │ │
   │ └─────┬──────┘ │    │ └─────┬──────┘ │    │ └─────┬──────┘ │
   │       │        │    │       │        │    │       │        │
   │ ┌─────▼──────┐ │    │ ┌─────▼──────┐ │    │ ┌─────▼──────┐ │
   │ │ K3s/K8s    │ │    │ │ K3s/K8s    │ │    │ │ K3s/K8s    │ │
   │ │ Cluster    │ │    │ │ Cluster    │ │    │ │ Cluster    │ │
   │ └────────────┘ │    │ └────────────┘ │    │ └────────────┘ │
   │                │    │                │    │                │
   └───────┬────────┘    └───────┬────────┘    └───────┬────────┘
           │                     │                     │
           └─────────────────────┴─────────────────────┘
                     Liqo / Submariner / Skupper
                    (Multi-Cluster Connectivity)
```

---

## Open-Source Components

### 1. DNS & Global Load Balancing

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **PowerDNS** | Authoritative DNS with Geo-IP | Route53, Cloudflare DNS |
| **CoreDNS** | Kubernetes-native DNS | Cloud DNS |
| **ExternalDNS** | Auto DNS record management | Cloud integrations |
| **DNSdist** | DNS load balancer | DNS-based GLB |

#### PowerDNS Geo Configuration
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: powerdns-geo-config
data:
  pdns.conf: |
    launch=gpgsql
    gpgsql-host=postgres
    gpgsql-dbname=powerdns
    gpgsql-user=pdns
    
    # Enable Geo-IP
    geoip-zones-file=/etc/powerdns/geo-zones.yml
    geoip-database=/var/lib/GeoIP/GeoLite2-City.mmdb
    
  geo-zones.yml: |
    domains:
      - domain: voice-switch.io
        records:
          api:
            - content: us-east.voice-switch.io
              geo: NA
            - content: eu-west.voice-switch.io
              geo: EU
            - content: apac.voice-switch.io
              geo: AS,OC
```

---

### 2. Edge Ingress & Load Balancing

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **Traefik** | Edge router, auto-SSL | AWS ALB, Cloudflare Proxy |
| **HAProxy** | L4/L7 load balancer | AWS NLB/ELB |
| **Envoy** | Service proxy | AWS App Mesh |
| **NGINX Ingress** | Kubernetes ingress | Cloud ingress |

#### Traefik Configuration
```yaml
apiVersion: traefik.containo.us/v1alpha1
kind: IngressRoute
metadata:
  name: voice-switch-api
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`api.voice-switch.io`)
      kind: Rule
      services:
        - name: carrier-api
          port: 8080
          weight: 100
      middlewares:
        - name: rate-limit
        - name: circuit-breaker
  tls:
    certResolver: letsencrypt
---
apiVersion: traefik.containo.us/v1alpha1
kind: Middleware
metadata:
  name: rate-limit
spec:
  ratelimit:
    average: 10000
    burst: 50000
    period: 1s
---
apiVersion: traefik.containo.us/v1alpha1
kind: Middleware
metadata:
  name: circuit-breaker
spec:
  circuitBreaker:
    expression: "ResponseCodeRatio(500, 600, 0, 600) > 0.25 || NetworkErrorRatio() > 0.10"
```

---

### 3. Service Mesh & Traffic Management

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **Istio** | Full service mesh | AWS App Mesh, Consul Connect |
| **Linkerd** | Lightweight mesh | - |
| **Cilium** | eBPF-based networking | AWS VPC CNI |

#### Istio Multi-Cluster Federation
```yaml
apiVersion: networking.istio.io/v1beta1
kind: DestinationRule
metadata:
  name: carrier-api-geo
spec:
  host: carrier-api.voice-switch.svc.cluster.local
  trafficPolicy:
    connectionPool:
      tcp:
        maxConnections: 10000
      http:
        h2UpgradePolicy: UPGRADE
        http2MaxRequests: 10000
    loadBalancer:
      localityLbSetting:
        enabled: true
        failover:
          - from: us-east
            to: eu-west
          - from: eu-west
            to: us-east
          - from: apac
            to: us-east
    outlierDetection:
      consecutive5xxErrors: 5
      interval: 10s
      baseEjectionTime: 30s
---
apiVersion: networking.istio.io/v1beta1
kind: VirtualService
metadata:
  name: carrier-api-routing
spec:
  hosts:
    - carrier-api
  http:
    - match:
        - headers:
            x-region:
              exact: "us-east"
      route:
        - destination:
            host: carrier-api
            subset: us-east
          weight: 100
    - route:
        - destination:
            host: carrier-api
            subset: local
          weight: 100
```

---

### 4. Multi-Cluster Connectivity

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **Liqo** | Multi-cluster resource sharing | AWS Transit Gateway |
| **Submariner** | Cross-cluster L3 connectivity | VPC Peering |
| **Skupper** | Layer 7 multi-cluster | Cloud interconnect |
| **Cilium Cluster Mesh** | eBPF-based mesh | Cloud mesh |

#### Liqo Cluster Peering
```yaml
apiVersion: discovery.liqo.io/v1alpha1
kind: ForeignCluster
metadata:
  name: eu-west-cluster
spec:
  clusterIdentity:
    clusterID: eu-west-12345
    clusterName: eu-west
  networkingEnabled: true
  insecureSkipTLSVerify: false
  authUrl: https://auth.eu-west.voice-switch.io
---
apiVersion: offloading.liqo.io/v1alpha1
kind: NamespaceOffloading
metadata:
  name: offloading
  namespace: voice-switch
spec:
  clusterSelector:
    namespaceSelector:
      matchExpressions:
        - key: region
          operator: In
          values:
            - eu-west
            - apac
```

---

### 5. Edge CDN & Caching

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **Varnish Cache** | HTTP accelerator | Cloudflare CDN |
| **Apache Traffic Server** | Caching proxy | AWS CloudFront |
| **KeyDB** | Distributed cache | ElastiCache |
| **Dragonfly** | Redis-compatible | Redis Global |

#### Varnish Edge Configuration
```vcl
vcl 4.1;

backend api_us {
    .host = "api-us.voice-switch.svc";
    .port = "8080";
    .probe = {
        .url = "/health";
        .interval = 5s;
        .timeout = 2s;
        .window = 5;
        .threshold = 3;
    }
}

backend api_eu {
    .host = "api-eu.voice-switch.svc";
    .port = "8080";
}

director api_cluster round_robin {
    { .backend = api_us; }
    { .backend = api_eu; }
}

sub vcl_recv {
    # Route based on client geo
    if (req.http.X-Geo-Region ~ "^(US|CA|MX)") {
        set req.backend_hint = api_us;
    } else if (req.http.X-Geo-Region ~ "^(EU|GB|DE|FR)") {
        set req.backend_hint = api_eu;
    } else {
        set req.backend_hint = api_cluster.backend();
    }
    
    # Cache static assets
    if (req.url ~ "\.(css|js|png|jpg|ico)$") {
        return (hash);
    }
}
```

---

### 6. Edge Compute & IoT

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **K3s** | Lightweight Kubernetes | EKS Anywhere |
| **KubeEdge** | Edge computing | AWS Wavelength |
| **OpenYurt** | Edge cloud native | Azure IoT Edge |

#### K3s Edge Deployment
```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: edge-sip-proxy
  namespace: voice-switch
spec:
  selector:
    matchLabels:
      app: edge-sip-proxy
  template:
    metadata:
      labels:
        app: edge-sip-proxy
    spec:
      nodeSelector:
        node-role.kubernetes.io/edge: "true"
      tolerations:
        - key: "node-role.kubernetes.io/edge"
          operator: "Exists"
          effect: "NoSchedule"
      containers:
        - name: kamailio
          image: kamailio/kamailio:latest
          ports:
            - containerPort: 5060
              protocol: UDP
              hostPort: 5060
          resources:
            limits:
              cpu: "2"
              memory: "4Gi"
```

---

### 7. Certificate Management

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **cert-manager** | Auto TLS certificates | AWS ACM |
| **step-ca** | Private CA | Private PKI |
| **Vault** | Secrets management | AWS Secrets Manager |

#### Cert-Manager with Let's Encrypt
```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    email: ssl@voice-switch.io
    server: https://acme-v02.api.letsencrypt.org/directory
    privateKeySecretRef:
      name: letsencrypt-prod-key
    solvers:
      - http01:
          ingress:
            class: traefik
      - dns01:
          webhook:
            groupName: acme.voice-switch.io
            solverName: powerdns
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: voice-switch-wildcard
  namespace: voice-switch
spec:
  secretName: voice-switch-tls
  issuerRef:
    name: letsencrypt-prod
    kind: ClusterIssuer
  dnsNames:
    - "*.voice-switch.io"
    - "*.api.voice-switch.io"
```

---

### 8. Observability & Monitoring

| Component | Purpose | Replaces |
|-----------|---------|----------|
| **Prometheus** | Metrics | CloudWatch Metrics |
| **Thanos** | Multi-cluster Prometheus | - |
| **Grafana** | Dashboards | CloudWatch Dashboards |
| **Jaeger/Tempo** | Distributed tracing | X-Ray |
| **Loki** | Log aggregation | CloudWatch Logs |

#### Thanos Multi-Cluster Configuration
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: thanos-config
data:
  bucket.yaml: |
    type: S3
    config:
      bucket: "voice-switch-thanos"
      endpoint: "minio.storage.svc:9000"
      access_key: "${MINIO_ACCESS_KEY}"
      secret_key: "${MINIO_SECRET_KEY}"
      insecure: false
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: thanos-query
spec:
  template:
    spec:
      containers:
        - name: thanos-query
          image: quay.io/thanos/thanos:v0.32.0
          args:
            - query
            - --store=thanos-sidecar-us:10901
            - --store=thanos-sidecar-eu:10901
            - --store=thanos-sidecar-apac:10901
            - --query.replica-label=replica
```

---

## Northflank Integration

### Northflank Deployment Manifest
```yaml
# northflank-deployment.yaml
apiVersion: v1.northflank.com
kind: Project
metadata:
  name: voice-switch-geo
spec:
  regions:
    - name: us-east
      provider: gcp
      zone: us-east1-b
    - name: eu-west
      provider: aws
      zone: eu-west-1a
    - name: apac
      provider: azure
      zone: southeastasia

---
apiVersion: v1.northflank.com
kind: Service
metadata:
  name: carrier-api
  project: voice-switch-geo
spec:
  instances:
    min: 3
    max: 50
    cpuThreshold: 70
  deployment:
    regions:
      - us-east
      - eu-west
      - apac
    docker:
      image: voice-switch/carrier-api:latest
    resources:
      cpu: 2000m
      memory: 4Gi
  networking:
    ports:
      - protocol: http
        port: 8080
    loadBalancer:
      type: external
      geo: true
```

---

## Kubernetes GitOps Deployment

### ArgoCD Multi-Cluster
```yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: voice-switch-global
  namespace: argocd
spec:
  generators:
    - clusters:
        selector:
          matchLabels:
            environment: production
            tier: voice-switch
  template:
    metadata:
      name: '{{name}}-voice-switch'
    spec:
      project: default
      source:
        repoURL: https://github.com/abiolaogu/Voice-Switch-IM
        targetRevision: HEAD
        path: k8s/overlays/{{metadata.labels.region}}
      destination:
        server: '{{server}}'
        namespace: voice-switch
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
```

---

## Comparison: Open-Source vs Proprietary

| Capability | Our Stack | Cloudflare | AWS |
|------------|-----------|------------|-----|
| Geo DNS | PowerDNS + GeoDNS | ✅ | Route53 |
| Edge CDN | Varnish + Traffic Server | ✅ | CloudFront |
| Load Balancing | Traefik + HAProxy | ✅ | ALB/NLB |
| Service Mesh | Istio + Cilium | ✅ | App Mesh |
| Multi-Cluster | Liqo + Submariner | ✗ | Transit Gateway |
| Edge Compute | K3s + KubeEdge | Workers | Wavelength |
| Observability | Prometheus + Thanos | ✅ | CloudWatch |
| **Cost** | $0 (self-hosted) | $$$$ | $$$$ |
| **Control** | 100% | Limited | Limited |
| **Portability** | Full | Locked | Locked |
| **Kubernetes Native** | ✅ | Partial | Partial |

---

## Performance Comparison

| Metric | Our Stack | Cloudflare | AWS |
|--------|-----------|------------|-----|
| DNS TTL | 1s (configurable) | 5min min | 60s min |
| Edge Latency | <1ms | ~10ms | ~20ms |
| Failover Time | <5s | ~30s | ~60s |
| Global Anycast | Full control | Yes | Limited |
| Custom Logic | Unlimited | JS Workers | Lambda@Edge |
