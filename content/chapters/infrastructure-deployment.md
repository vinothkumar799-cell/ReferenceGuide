---
title: Infrastructure as Code & Deployment
subtitle: Terraform, Docker, Kubernetes, GitOps & Production Release Strategies
description: Master IaC with Terraform modules for VPC/RDS/EKS, multi-stage Dockerfiles, Helm charts for dev/staging/prod, ArgoCD GitOps deployments, External Secrets Operator, cert-manager TLS, and blue-green deployment strategies.
estimatedTime: "3-4 hours"
difficulty: Advanced
prerequisites:
  - Chapter 7 completed
  - AWS or GCP account with admin access
  - Docker Desktop installed and running
  - kubectl installed
  - Terraform installed (v1.7+)
  - Helm installed (v3+)
learningObjectives:
  - Write Terraform modules for VPC, RDS, and EKS
  - Build multi-stage Dockerfiles for production
  - Create Helm charts with dev/staging/prod values
  - Deploy applications with ArgoCD GitOps
  - Manage secrets with External Secrets Operator
  - Configure TLS certificates with cert-manager
  - Implement blue-green deployment strategy
keyConcepts:
  - Infrastructure as Code (IaC)
  - Terraform Modules
  - Multi-stage Dockerfiles
  - Helm Charts
  - GitOps (ArgoCD)
  - External Secrets Operator
  - cert-manager
  - Blue-Green Deployment
  - Kubernetes
---

# Chapter 10: Infrastructure as Code & Deployment

## Terraform, Docker, Kubernetes, GitOps & Production Release Strategies

---

### 🎯 Learning Objectives

By the end of this chapter, you will be able to:
- ✅ Write Terraform modules for VPC, RDS, and EKS
- ✅ Build multi-stage Dockerfiles for production
- ✅ Create Helm charts with dev/staging/prod values
- ✅ Deploy applications with ArgoCD GitOps
- ✅ Manage secrets with External Secrets Operator
- ✅ Configure TLS certificates with cert-manager
- ✅ Implement blue-green deployment strategy

---

### ⏱️ Time Estimate: 3-4 hours

### 📋 Prerequisites
- Chapter 7 completed, AWS/GCP account, Docker, kubectl, Terraform v1.7+, Helm v3+

---

## 8.1 The Delivery Pipeline

```
┌──────────┬──────────┬──────────┬──────────┬────────┬─────────┐
│   CODE   │  BUILD   │   TEST   │ PACKAGE  │ DEPLOY │   RUN   │
├──────────┼──────────┼──────────┼──────────┼────────┼─────────┤
│TypeScript│ Docker   │ CI Pipe  │ Image    │Terraform│ ArgoCD  │
│ React    │ Build    │ (Ch 7)   │ Registry │ Apply   │ Sync    │
│ Go/Rust  │ Multi-   │ Unit     │ ECR/     │ VPC/    │ Helm    │
│          │ stage    │ Integ    │ DockerHub│ RDS/EKS │ Upgrade │
└──────────┴──────────┴──────────┴──────────┴────────┴─────────┘
          ◄───── CI (Ch 7) ─────►◄────── CD (Ch 8) ───────►
```

---

## 8.2 Terraform Modules for Cloud Infrastructure

```
terraform/
├── modules/
│   ├── vpc/       # VPC, subnets, NAT gateways
│   ├── rds/       # PostgreSQL, secrets, security groups
│   └── eks/       # EKS cluster, node groups, IAM
└── environments/
    ├── dev/       # Minimal (t4g.micro, 2 nodes)
    └── prod/      # HA, multi-AZ (r6g.large, 5+ nodes)
```

**VPC:**
```hcl
resource "aws_vpc" "main" { cidr_block = var.cidr_block; enable_dns_hostnames = true; enable_dns_support = true
  tags = { Name = "${var.environment}-vpc", Environment = var.environment } }
resource "aws_subnet" "public" { count = length(var.public_subnets); vpc_id = aws_vpc.main.id
  cidr_block = var.public_subnets[count.index]; availability_zone = var.availability_zones[count.index]
  map_public_ip_on_launch = true }
resource "aws_subnet" "private" { count = length(var.private_subnets); vpc_id = aws_vpc.main.id
  cidr_block = var.private_subnets[count.index]; availability_zone = var.availability_zones[count.index] }
```

**RDS:**
```hcl
resource "random_password" "db_master" { length = 24 }
resource "aws_db_instance" "postgres" { identifier = "${var.environment}-${var.db_name}"
  engine = "postgres"; engine_version = "16.3"; instance_class = var.instance_class
  db_name = var.db_name; username = var.db_username; password = random_password.db_master.result
  storage_encrypted = true; backup_retention_period = var.environment == "prod" ? 30 : 7
  deletion_protection = var.environment == "prod" }
```

**EKS:**
```hcl
resource "aws_eks_cluster" "main" { name = "${var.environment}-cluster"; version = "1.30"
  vpc_config { subnet_ids = var.subnet_ids; endpoint_private_access = true; endpoint_public_access = var.environment == "dev" } }
resource "aws_eks_node_group" "main" { cluster_name = aws_eks_cluster.main.name; instance_types = var.node_instance_types
  scaling_config { desired_size = var.node_desired_size; min_size = var.node_min_size; max_size = var.node_max_size } }
```

**Dev values:**
```hcl
environment = "dev"; vpc_cidr = "10.0.0.0/16"
public_subnets = ["10.0.1.0/24", "10.0.2.0/24"]; private_subnets = ["10.0.10.0/24", "10.0.11.0/24"]
db_instance_class = "db.t4g.micro"; node_instance_types = ["t3.medium"]; node_desired_size = 2
```

---

## 8.3 Multi-Stage Dockerfiles

```dockerfile
FROM node:20-alpine AS deps
WORKDIR /app; COPY package.json package-lock.json* ./; RUN npm ci --only=production

FROM node:20-alpine AS builder
WORKDIR /app; COPY --from=deps /app/node_modules ./node_modules; COPY . .; RUN npm run build

FROM node:20-alpine AS runner
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
WORKDIR /app; COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs; EXPOSE 3000; ENV NODE_ENV=production
HEALTHCHECK CMD wget --spider http://localhost:3000/api/health || exit 1
CMD ["node", "server.js"]
```

| Stage | Contents | Size |
|-------|----------|------|
| deps | node_modules | ~200MB |
| builder | Source + build | ~400MB |
| runner | Standalone server | ~150MB |

```bash
docker buildx build --platform linux/amd64,linux/arm64 --tag myapp:latest --push .
docker tag myapp:latest $ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/myapp:$CI_COMMIT_SHA
docker push $ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/myapp:$CI_COMMIT_SHA
```

---

## 8.4 Helm Charts for Dev/Staging/Prod

```
helm/
├── Chart.yaml
├── values.yaml
├── values.dev.yaml       # 1 replica, small resources
├── values.prod.yaml      # 5 replicas, HPA, PDB
└── templates/
    ├── deployment.yaml   # Probes, rolling update strategy
    ├── service.yaml      # ClusterIP
    ├── ingress.yaml      # TLS with cert-manager annotation
    ├── hpa.yaml          # CPU/memory-based autoscaling
    └── configmap.yaml    # Non-sensitive config
```

```yaml
# templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
spec:
  replicas: {{ .Values.replicaCount }}
  strategy:
    type: {{ .Values.deploymentStrategy.type }}
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports: [{ containerPort: {{ .Values.service.port }}}]
          envFrom:
            - configMapRef: { name: {{ include "myapp.fullname" . }} }
            - secretRef: { name: {{ .Values.externalSecret.name }} }
          resources: {{- toYaml .Values.resources | nindent 12 }}
          livenessProbe: { httpGet: { path: /api/health, port: http }, initialDelaySeconds: 30 }
          readinessProbe: { httpGet: { path: /api/ready, port: http }, initialDelaySeconds: 5 }
```

```yaml
# values.dev.yaml
replicaCount: 1
deploymentStrategy: { type: RollingUpdate, maxSurge: 1, maxUnavailable: 0 }
image: { tag: "latest", pullPolicy: Always }
resources: { requests: { cpu: 250m, memory: 256Mi }, limits: { cpu: 500m, memory: 512Mi } }
ingress: { enabled: true, hosts: [dev.myapp.example.com] }
```

```yaml
# values.prod.yaml
replicaCount: 5
deploymentStrategy: { type: RollingUpdate, maxSurge: 2, maxUnavailable: 0 }
image: { tag: "", pullPolicy: IfNotPresent }
resources: { requests: { cpu: 1, memory: 1Gi }, limits: { cpu: 2, memory: 2Gi } }
autoscaling: { enabled: true, minReplicas: 3, maxReplicas: 20, targetCPUUtilizationPercentage: 70 }
podDisruptionBudget: { enabled: true, minAvailable: 3 }
ingress: { enabled: true, hosts: [app.example.com] }
```

```bash
helm upgrade --install myapp ./helm --namespace dev --create-namespace --values ./helm/values.dev.yaml
helm upgrade --install myapp ./helm --namespace prod --create-namespace --values ./helm/values.prod.yaml --set image.tag=$CI_COMMIT_TAG
```

---

## 8.5 ArgoCD GitOps Deployment

Git is the single source of truth. ArgoCD syncs cluster state to match the repo.

```bash
kubectl create namespace argocd
helm repo add argo https://argoproj.github.io/argo-helm
helm install argocd argo/argo-cd --namespace argocd --set server.ingress.hosts={argocd.example.com}
```

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: myapp-dev, namespace: argocd }
spec:
  project: default
  source:
    repoURL: https://github.com/org/myapp-infra.git
    targetBranch: main; path: helm
    helm: { valueFiles: [values.dev.yaml] }
  destination: { server: https://kubernetes.default.svc, namespace: dev }
  syncPolicy:
    automated: { prune: true, selfHeal: true }
```

```
                ┌─────────────────────────┐
                │   GIT REPOSITORY        │
                │   helm/values.{dev,prod} │
                │   argocd/myapp-*.yaml   │
                └───────────┬─────────────┘
                            │ (poll / webhook)
                            ▼
                ┌─────────────────────────┐
                │         ARGOCD          │
                ├────────────┬────────────┤
                │ Dev App    │ Prod App   │
                │ Auto-Sync  │ Manual Sync│
                ├────────────┴────────────┤
                │   dev namespace         │
                │   prod namespace        │
                └─────────────────────────┘
```

---

## 8.6 External Secrets Operator

Never commit secrets to Git. ESO syncs from cloud providers into Kubernetes.

```bash
helm repo add external-secrets https://charts.external-secrets.io
helm install external-secrets external-secrets/external-secrets --namespace external-secrets --create-namespace
```

```yaml
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata: { name: aws-secretsmanager }
spec: { provider: { aws: { service: SecretsManager, region: us-east-1,
    auth: { jwt: { serviceAccountRef: { name: myapp-sa } } } } } }
---
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata: { name: myapp-secrets }
spec:
  refreshInterval: 1h
  secretStoreRef: { name: aws-secretsmanager, kind: SecretStore }
  target: { name: myapp-secrets, creationPolicy: Owner }
  data:
    - secretKey: DATABASE_URL; remoteRef: { key: /prod/db/myapp, property: connection_string }
    - secretKey: JWT_SECRET; remoteRef: { key: /prod/jwt/myapp, property: secret }
    - secretKey: STRIPE_API_KEY; remoteRef: { key: /prod/stripe/myapp, property: api_key }
```

---

## 8.7 cert-manager TLS

Auto-provision and renew TLS via Let's Encrypt.

```bash
helm repo add jetstack https://charts.jetstack.io
helm install cert-manager jetstack/cert-manager --namespace cert-manager --create-namespace --set crds.enabled=true
```

```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata: { name: letsencrypt-prod }
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: ops@example.com
    privateKeySecretRef: { name: letsencrypt-prod-account-key }
    solvers:
      - dns01: { route53: { region: us-east-1, hostedZoneID: Z1234567890 } }
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata: { name: myapp-tls }
spec:
  secretName: myapp-prod-tls
  issuerRef: { name: letsencrypt-prod, kind: ClusterIssuer }
  dnsNames: [app.example.com]
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
    - hosts: [app.example.com]
      secretName: myapp-prod-tls
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend: { service: { name: myapp, port: { number: 3000 } } }
```

---

## 8.8 Blue-Green Deployment Strategy

Two identical environments with atomic traffic switching for zero-downtime releases.

```yaml
# Service selector switches traffic between blue/green
apiVersion: v1
kind: Service
spec:
  selector:
    app: myapp
    track: {{ .Values.deployment.track | default "stable" }}
```

**ArgoCD ApplicationSet:**
```yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
spec:
  generators:
    - list: { elements: [{ track: blue }, { track: green }] }
  template:
    metadata: { name: 'myapp-{{ track }}' }
    spec:
      source:
        repoURL: https://github.com/org/myapp-infra.git
        path: helm
        helm:
          values: |
            deployment: { track: {{ track }} }
      destination: { namespace: '{{ track }}' }
```

**Rollout flow:**

```
1. Deploy GREEN    → Health checks pass    → GREEN is live
2. Verify GREEN    → Smoke tests pass      → Manual approval
3. Switch traffic  → Update SERVICE selector → All traffic to GREEN
4. Idle BLUE       → Keep for rollback      → Monitor [N] minutes
5. Teardown BLUE   → After monitoring       → Delete BLUE resources
```

**Progressive delivery with Flagger:**
```yaml
apiVersion: flagger.app/v1beta1
kind: Canary
spec:
  targetRef: { apiVersion: apps/v1, kind: Deployment, name: myapp }
  service: { port: 3000 }
  analysis:
    interval: 30s; threshold: 5; maxWeight: 50; stepWeight: 10
    metrics:
      - name: request-success-rate; thresholdRange: { min: 99 }
      - name: request-duration; thresholdRange: { max: 500 }
```

---

## 8.9 Production Readiness Checklist

| Area | Check | Tool |
|------|-------|------|
| Compute | Cluster autoscaling, instance diversity | EKS + Terraform |
| Database | Multi-AZ, backups, deletion protection | RDS + Terraform |
| Networking | Private subnets, NAT gateways, SGs | VPC module |
| Secrets | No secrets in Git, rotation enabled | ESO + Secrets Manager |
| TLS | Auto-renewing certs, HSTS headers | cert-manager |
| Deployment | Zero-downtime, rollback | Blue-Green + ArgoCD |
| Observability | Metrics, logs, traces, alerts | Prometheus + Grafana |

---

## 8.10 Key Takeaways

| Concept | What It Does | Why It Matters |
|---------|--------------|----------------|
| Terraform Modules | Reusable cloud infra | Consistent, auditable environments |
| Multi-stage Dockerfiles | Minimal production images | Faster deploys, smaller attack surface |
| Helm Charts | Parameterized K8s manifests | One chart for all environments |
| ArgoCD | Git-synced deployments | Declarative, auditable, self-healing |
| External Secrets | Sync cloud secrets to K8s | No secrets in Git, auto-rotation |
| cert-manager | Auto TLS certificates | Free, automatic, never expiring |
| Blue-Green | Zero-downtime releases | Instant rollback, risk-free deploys |

---

## 🎯 Chapter 9 Exercises

### Exercise 1: Deploy a Terraform Stack (60 min)
Create `terraform/` with VPC, RDS, and EKS modules. Configure a dev environment with minimal resources. Run `terraform init && terraform plan` and review the output.

### Exercise 2: Containerize an Application (30 min)
Write a multi-stage Dockerfile with health checks and non-root user. Build and run locally. Measure final image size with `docker images`.

### Exercise 3: Create a Helm Chart (45 min)
Create `helm/` with Chart.yaml, values.yaml, and templates (deployment, service, ingress). Create dev/prod values files. Run `helm template` to inspect output, then install to a local kind/minikube cluster.

### Exercise 4: Set Up ArgoCD with Blue-Green (60 min)
Install ArgoCD, create an Application resource pointing to your chart with auto-sync. Create blue/green namespaces and switch traffic via selector update. Verify rollback by reverting the change.

---

## 📚 Chapter 9 Prompt Library

### Prompt 8.1: Infrastructure Module Generator
```
Act as a Senior DevOps Engineer. Generate Terraform module for [RESOURCE].
Cloud: [AWS/GCP/Azure] Resource: [VPC/RDS/EKS]
Output: main.tf, variables.tf (validation), outputs.tf, example dev/prod tfvars, backend.tf
```

### Prompt 8.2: Helm Chart Creator
```
Act as a K8s platform engineer. Create a production Helm chart.
App: [NAME] Port: [PORT] Image: [REPO]
Output: Chart.yaml, values.yaml, values.{dev,prod}.yaml, templates (deploy/svc/ingress/hpa/pdb)
Requirements: rolling updates, PDB, HPA, probes, non-root security context
```

### Prompt 8.3: ArgoCD Application Set Generator
```
Act as a GitOps engineer. Generate ArgoCD manifests.
Environments: [dev/staging/prod] Strategy: [blue-green/canary]
Source: [GIT REPO] path: [helm/kustomize]
Output: Application per env, ApplicationSet, sync windows, Slack notifications, RBAC
```

### Prompt 8.4: Disaster Recovery Plan
```
Act as an SRE. Create a DR plan.
Cloud: [AWS/GCP/Azure] DB: [PostgreSQL] Multi-AZ
Output: RTO/RPO targets, backup strategy, cross-region replication, recovery runbook
```

---

## ✅ Chapter 9 Completion Checklist

- [ ] Terraform modules written for VPC, RDS, and EKS
- [ ] Terraform plan reviewed for dev environment
- [ ] Multi-stage Dockerfile created and image built
- [ ] Helm chart with environment-specific values
- [ ] Helm install tested on local cluster
- [ ] ArgoCD installed with Application manifest
- [ ] External Secrets Operator configured with SecretStore
- [ ] cert-manager installed with ClusterIssuer
- [ ] Blue-green deployment strategy implemented
- [ ] Production readiness checklist reviewed

---

## 🔗 Next Chapter

**Chapter 10: Monitoring, Observability & Incident Response** — Prometheus and Grafana for metrics, OpenTelemetry for structured logging and tracing, alerting with PagerDuty, on-call rotations, and postmortem culture.
