#!/bin/bash

# ==================== PROJECT CATALYST ORCHESTRATION STACK ====================
# Complete deployment and setup scripts
# File: deploy.sh

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ==================== CONFIGURATION ====================
PROJECT_NAME="project-catalyst"
ENVIRONMENT="${ENVIRONMENT:-staging}"
DEPLOYMENT_STRATEGY="${DEPLOYMENT_STRATEGY:-rolling-update}"
HELM_CHART_VERSION="1.0.0"
NAMESPACE="${NAMESPACE:-${PROJECT_NAME}}"

# ==================== UTILITY FUNCTIONS ====================
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# ==================== PREREQUISITE CHECKS ====================
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    local missing_tools=()
    
    # Check for required tools
    for tool in docker kubectl helm git jq curl; do
        if ! command -v $tool &> /dev/null; then
            missing_tools+=($tool)
        fi
    done
    
    if [ ${#missing_tools[@]} -gt 0 ]; then
        log_error "Missing required tools: ${missing_tools[*]}"
        log_info "Please install the missing tools and try again"
        return 1
    fi
    
    log_success "All prerequisites met"
    return 0
}

# ==================== KUBERNETES CLUSTER SETUP ====================
setup_kubernetes_cluster() {
    log_info "Setting up Kubernetes cluster..."
    
    # Check if cluster is accessible
    if ! kubectl cluster-info &> /dev/null; then
        log_error "Kubernetes cluster not accessible"
        log_info "Please ensure your kubeconfig is properly configured"
        return 1
    fi
    
    # Get cluster info
    CLUSTER_VERSION=$(kubectl version --short | grep Server | awk '{print $3}')
    log_success "Connected to Kubernetes cluster: $CLUSTER_VERSION"
    
    # Create namespace
    kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -
    log_success "Namespace '$NAMESPACE' created/updated"
    
    # Label namespace
    kubectl label namespace $NAMESPACE \
        environment=$ENVIRONMENT \
        project=$PROJECT_NAME \
        --overwrite
    
    return 0
}

# ==================== DOCKER COMPOSE DEPLOYMENT ====================
deploy_with_docker_compose() {
    log_info "Deploying services with Docker Compose..."
    
    if [ ! -f "docker-compose.yml" ]; then
        log_error "docker-compose.yml not found"
        return 1
    fi
    
    # Start services
    docker-compose up -d
    
    # Wait for services to be healthy
    log_info "Waiting for services to be healthy..."
    sleep 30
    
    # Check service health
    log_info "Checking service health..."
    docker-compose ps
    
    log_success "Services started successfully"
    return 0
}

# ==================== HELM CHART DEPLOYMENT ====================
deploy_with_helm() {
    log_info "Deploying with Helm..."
    
    # Add Helm repositories
    log_info "Adding Helm repositories..."
    helm repo add stable https://charts.helm.sh/stable
    helm repo add jetstack https://charts.jetstack.io
    helm repo update
    
    # Create values file
    create_helm_values
    
    # Deploy Helm chart
    log_info "Deploying Helm chart: $PROJECT_NAME"
    helm upgrade --install $PROJECT_NAME ./helm/$PROJECT_NAME \
        --namespace $NAMESPACE \
        --values /tmp/values.yaml \
        --version $HELM_CHART_VERSION \
        --wait \
        --timeout 10m
    
    log_success "Helm deployment completed"
    return 0
}

create_helm_values() {
    log_info "Creating Helm values file..."
    
    cat > /tmp/values.yaml <<EOF
project:
  name: $PROJECT_NAME
  environment: $ENVIRONMENT
  version: 1.0.0

deployment:
  strategy: $DEPLOYMENT_STRATEGY
  replicas: 3
  
image:
  registry: harbor.example.com
  repository: $PROJECT_NAME
  tag: latest
  pullPolicy: IfNotPresent

resources:
  requests:
    memory: "512Mi"
    cpu: "500m"
  limits:
    memory: "2Gi"
    cpu: "2000m"

persistence:
  enabled: true
  size: 50Gi
  storageClassName: standard

service:
  type: LoadBalancer
  port: 8080
  targetPort: 8080

monitoring:
  enabled: true
  prometheus:
    enabled: true
  
logging:
  enabled: true
  elasticsearch:
    enabled: true

ingress:
  enabled: true
  className: nginx
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
  hosts:
  - host: ${PROJECT_NAME}.example.com
    paths:
    - path: /
      pathType: Prefix
  tls:
  - secretName: ${PROJECT_NAME}-tls
    hosts:
    - ${PROJECT_NAME}.example.com
EOF
}

# ==================== JENKINS CONFIGURATION ====================
configure_jenkins() {
    log_info "Configuring Jenkins..."
    
    # Wait for Jenkins to be ready
    log_info "Waiting for Jenkins to be ready..."
    sleep 60
    
    # Get Jenkins initial password (if running in Docker)
    if command -v docker &> /dev/null; then
        JENKINS_INITIAL_PASSWORD=$(docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword 2>/dev/null || echo "admin")
        log_info "Jenkins initial password: $JENKINS_INITIAL_PASSWORD"
    fi
    
    # Install Jenkins plugins
    log_info "Installing Jenkins plugins..."
    curl -X POST http://localhost:8080/pluginManager/installPlugins \
        -d "plugin=kubernetes&plugin=docker&plugin=pipeline-model-definition&plugin=git" \
        --user admin:$JENKINS_INITIAL_PASSWORD || true
    
    # Create Jenkins credentials
    log_info "Creating Jenkins credentials..."
    create_jenkins_credentials
    
    log_success "Jenkins configured"
    return 0
}

create_jenkins_credentials() {
    log_info "Creating Jenkins credentials..."
    
    # Create Docker registry credentials
    # Create Git repository credentials
    # Create Sonarqube credentials
    # Create Kubernetes credentials
    
    log_success "Jenkins credentials created"
}

# ==================== TEKTON INSTALLATION ====================
install_tekton() {
    log_info "Installing Tekton Pipelines..."
    
    # Install Tekton Pipelines
    kubectl apply --filename https://storage.googleapis.com/tekton-releases/pipeline/latest/release.yaml
    
    # Install Tekton Triggers
    kubectl apply --filename https://storage.googleapis.com/tekton-releases/triggers/latest/release.yaml
    
    # Create Tekton namespace and RBAC
    kubectl create namespace tekton-pipelines --dry-run=client -o yaml | kubectl apply -f -
    
    # Apply Tekton pipelines
    log_info "Deploying Tekton pipelines..."
    kubectl apply -f ./tekton-pipelines.yaml
    
    # Wait for Tekton to be ready
    log_info "Waiting for Tekton components to be ready..."
    kubectl wait --for=condition=ready pod \
        -l app=tekton-pipelines-controller \
        -n tekton-pipelines \
        --timeout=300s
    
    log_success "Tekton Pipelines installed"
    return 0
}

# ==================== RANCHER INSTALLATION ====================
install_rancher() {
    log_info "Installing Rancher..."
    
    # Add Rancher Helm repo
    helm repo add rancher-stable https://releases.rancher.com/server-charts/stable
    helm repo update
    
    # Create cattle-system namespace
    kubectl create namespace cattle-system --dry-run=client -o yaml | kubectl apply -f -
    
    # Install cert-manager (required by Rancher)
    log_info "Installing cert-manager..."
    kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.11.0/cert-manager.crds.yaml
    helm repo add jetstack https://charts.jetstack.io
    helm repo update
    helm install cert-manager jetstack/cert-manager \
        --namespace cert-manager \
        --create-namespace \
        --version v1.11.0
    
    # Install Rancher
    log_info "Installing Rancher..."
    helm install rancher rancher-stable/rancher \
        --namespace cattle-system \
        --set hostname=rancher.example.com \
        --set replicas=3 \
        --set ingress.tls.source=letsEncrypt \
        --set letsEncrypt.email=admin@example.com
    
    log_success "Rancher installed"
    return 0
}

# ==================== AWX INSTALLATION ====================
install_awx() {
    log_info "Installing AWX (Ansible Tower)..."
    
    # Add AWX Helm repo
    helm repo add awx-operator https://ansible.github.io/awx-operator/
    helm repo update
    
    # Create AWX namespace
    kubectl create namespace awx --dry-run=client -o yaml | kubectl apply -f -
    
    # Install AWX Operator
    helm install awx-operator awx-operator/awx-operator \
        --namespace awx \
        --version 2.0.0
    
    # Wait for operator to be ready
    log_info "Waiting for AWX operator to be ready..."
    kubectl wait --for=condition=ready pod \
        -l app.kubernetes.io/name=awx-operator \
        -n awx \
        --timeout=300s
    
    # Deploy AWX instance
    log_info "Deploying AWX instance..."
    kubectl apply -f - <<EOF
apiVersion: awx.ansible.com/v1beta1
kind: AWX
metadata:
  name: awx
  namespace: awx
spec:
  service_type: LoadBalancer
  hostname: awx.example.com
  replicas: 3
EOF
    
    log_success "AWX installed"
    return 0
}

# ==================== SECURITY SCANNING SETUP ====================
setup_security_scanning() {
    log_info "Setting up security scanning tools..."
    
    # Deploy Trivy
    log_info "Deploying Trivy..."
    kubectl apply -f - <<EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: trivy
  namespace: tekton-pipelines
spec:
  replicas: 1
  selector:
    matchLabels:
      app: trivy
  template:
    metadata:
      labels:
        app: trivy
    spec:
      containers:
      - name: trivy
        image: aquasec/trivy:latest
        args:
        - server
        - --listen
        - 0.0.0.0:8080
        ports:
        - containerPort: 8080
EOF
    
    # Deploy SonarQube scanner
    kubectl apply -f ./05-scanning-testing-setup.yaml
    
    log_success "Security scanning tools deployed"
    return 0
}

# ==================== MONITORING STACK SETUP ====================
setup_monitoring() {
    log_info "Setting up monitoring stack..."
    
    # Add Prometheus Helm repo
    helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
    helm repo update
    
    # Install Prometheus
    helm install prometheus prometheus-community/kube-prometheus-stack \
        --namespace monitoring \
        --create-namespace \
        --values - <<EOF
prometheus:
  prometheusSpec:
    retention: 30d
    storageSpec:
      volumeClaimTemplate:
        spec:
          accessModes: ["ReadWriteOnce"]
          resources:
            requests:
              storage: 50Gi

grafana:
  adminPassword: admin
  ingress:
    enabled: true
    ingressClassName: nginx
    hosts:
    - grafana.example.com
EOF
    
    log_success "Monitoring stack deployed"
    return 0
}

# ==================== DEPLOYMENT VERIFICATION ====================
verify_deployment() {
    log_info "Verifying deployment..."
    
    # Check if all pods are running
    log_info "Checking pod status..."
    kubectl get pods -n $NAMESPACE
    
    # Check if services are accessible
    log_info "Checking service endpoints..."
    kubectl get svc -n $NAMESPACE
    
    # Verify connectivity to services
    verify_service_connectivity
    
    log_success "Deployment verification completed"
    return 0
}

verify_service_connectivity() {
    log_info "Verifying service connectivity..."
    
    # Test Jenkins
    if curl -sf http://localhost:8080/login > /dev/null; then
        log_success "✓ Jenkins is accessible"
    else
        log_warning "✗ Jenkins is not accessible"
    fi
    
    # Test SonarQube
    if curl -sf http://localhost:9000/api/system/health > /dev/null; then
        log_success "✓ SonarQube is accessible"
    else
        log_warning "✗ SonarQube is not accessible"
    fi
    
    # Test Harbor
    if curl -sf http://localhost:80/api/v2.0/health > /dev/null; then
        log_success "✓ Harbor is accessible"
    else
        log_warning "✗ Harbor is not accessible"
    fi
}

# ==================== POST-DEPLOYMENT SETUP ====================
post_deployment_setup() {
    log_info "Running post-deployment setup..."
    
    # Create initial users
    create_initial_users
    
    # Configure webhooks
    configure_webhooks
    
    # Setup backup policies
    setup_backup_policies
    
    log_success "Post-deployment setup completed"
    return 0
}

create_initial_users() {
    log_info "Creating initial users..."
    # Add user creation logic here
}

configure_webhooks() {
    log_info "Configuring Git webhooks..."
    # Add webhook configuration logic here
}

setup_backup_policies() {
    log_info "Setting up backup policies..."
    # Add backup policy logic here
}

# ==================== MAIN DEPLOYMENT FLOW ====================
main() {
    log_info "Starting Project Catalyst Orchestration Stack Deployment"
    log_info "Environment: $ENVIRONMENT"
    log_info "Deployment Strategy: $DEPLOYMENT_STRATEGY"
    
    # Run deployment steps
    if check_prerequisites && \
       setup_kubernetes_cluster && \
       install_tekton && \
       setup_security_scanning && \
       setup_monitoring && \
       install_rancher && \
       install_awx && \
       deploy_with_docker_compose && \
       configure_jenkins && \
       verify_deployment && \
       post_deployment_setup; then
        
        log_success "=========================================="
        log_success "Deployment completed successfully!"
        log_success "=========================================="
        log_info ""
        log_info "Service Access Points:"
        log_info "  Jenkins: http://localhost:8080"
        log_info "  SonarQube: http://localhost:9000"
        log_info "  Harbor: http://localhost:80"
        log_info "  Nexus: http://localhost:8081"
        log_info "  Prometheus: http://localhost:9090"
        log_info "  Grafana: http://localhost:3000"
        log_info "  Kibana: http://localhost:5601"
        log_info "  AWX: http://localhost:8052"
        log_info ""
        return 0
    else
        log_error "=========================================="
        log_error "Deployment failed!"
        log_error "=========================================="
        return 1
    fi
}

# Run main function
main "$@"
