---
title: ArgoCD
category: Infrastructure
difficulty: Advanced
---

# ArgoCD — GitOps Deployment

## What It Is

ArgoCD is a declarative, GitOps-based continuous delivery tool for Kubernetes. It treats Git repositories as the **single source of truth** for application state. When you push changes to Git, ArgoCD automatically syncs those changes to the live cluster.

Unlike traditional CI/CD pipelines that push artifacts to production (push-based), ArgoCD works on a **pull model** — the cluster continuously pulls from Git and reconciles any drift between the desired state (Git) and the live state (cluster).

## Why It's Used in This Textbook

Chapter 8 introduces ArgoCD as the final piece of the deployment pipeline:

- **Terraform** provisions the EKS cluster and supporting infrastructure
- **Helm** packages applications into versioned charts
- **ArgoCD** syncs those charts from Git to the live cluster, enforcing GitOps discipline
- **Rollbacks are trivial** — just revert the Git commit and ArgoCD syncs the old state

## Key Concepts

### GitOps Principles

ArgoCD is built on the GitOps operating model, defined by four principles:

1. **Declarative configuration** — the entire system state is described declaratively
2. **Version-controlled and immutable** — state is stored in Git, providing an audit trail
3. **Pulled automatically** — software agents pull the desired state from Git, avoiding credential sprawl
4. **Continuously reconciled** — drift between desired and actual state is detected and corrected

### Application Definitions

An **Application** in ArgoCD defines what to deploy and where. It references a Git repo, a path within that repo, a target cluster, and a sync policy.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: my-app
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/textbook/my-app.git
    targetRevision: main
    path: charts/my-app
    helm:
      valueFiles:
        - values-production.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: production
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

Key fields:

- `source` — Git repository, branch, path, and any tool-specific config (Helm values, Kustomize overlays)
- `destination` — target cluster and namespace
- `syncPolicy` — automated sync, pruning, and self-healing settings

### Sync Strategies

ArgoCD supports multiple sync strategies:

| Strategy | Behavior |
|----------|----------|
| **Manual** | Developer clicks "Sync" in the UI or runs `argocd app sync` |
| **Automated (prune=false)** | Auto-syncs new/changed resources but never deletes |
| **Automated (prune=true)** | Auto-syncs and deletes resources removed from Git |
| **Automated (selfHeal=true)** | Reverts any manual changes to the cluster back to Git state |

The textbook recommends automated sync with pruning and self-healing for production:

```yaml
syncPolicy:
  automated:
    prune: true
    selfHeal: true
```

Sync phases:

1. **PreSync** — runs hooks like database migrations (if defined)
2. **Sync** — applies manifests to the cluster
3. **PostSync** — runs post-deployment verification hooks

### Rollback

Because Git is the source of truth, rolling back in ArgoCD is as simple as reverting a commit. ArgoCD also tracks sync history, allowing rollback to any previous sync.

```bash
# List sync history
argocd app get my-app

# Rollback to a previous deployment
argocd app rollback my-app --prune

# Or revert the Git commit and let auto-sync handle it
git revert HEAD
git push origin main
```

### SSO Integration

ArgoCD supports Single Sign-On through OIDC providers, making it easy to integrate with corporate identity systems.

```yaml
# argocd-cm ConfigMap
data:
  dex.config: |
    connectors:
      - type: github
        id: github
        name: GitHub
        config:
          clientID: $github-client-id
          clientSecret: $github-client-secret
  url: https://argocd.example.com
```

Supported providers: GitHub, GitLab, Google, Okta, Azure AD, LDAP, SAML.

RBAC policies control who can access what:

```csv
# argocd-rbac-cm ConfigMap
policy.csv: |
  p, role:admin, applications, *, */*, allow
  p, role:dev, applications, sync, my-app/*, allow
  g, alice, role:admin
  g, bob, role:dev
```

### Web UI

ArgoCD provides a rich web dashboard accessible via `kubectl port-forward` or an Ingress. The UI shows:

- Application sync status (Synced, OutOfSync, Degraded, Missing)
- Sync history with diffs between revisions
- Live resource tree (Deployments, Services, Pods with health status)
- One-click sync or rollback
- Logs and events for Pods

## Basic Usage Example

```bash
# 1. Install ArgoCD on the cluster
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# 2. Access the API server
kubectl port-forward svc/argocd-server -n argocd 8080:443

# 3. Login (default password is the pod name)
argocd login localhost:8080

# 4. Register a cluster
argocd cluster add eks-production

# 5. Create an application
argocd app create my-app \
  --repo https://github.com/textbook/my-app.git \
  --path charts/my-app \
  --dest-server https://kubernetes.default.svc \
  --dest-namespace production \
  --sync-policy automated \
  --auto-prune \
  --self-heal

# 6. Sync manually (if auto-sync is off)
argocd app sync my-app
```

### Application Sets

ApplicationSets automate managing many Applications across multiple clusters and environments. They use generators (list, Git, cluster, SCM Provider) to template Application definitions.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: my-apps
spec:
  generators:
    - list:
        elements:
          - cluster: staging
            namespace: staging
          - cluster: prod
            namespace: production
  template:
    metadata:
      name: 'my-app-{{ cluster }}'
    spec:
      project: default
      source:
        repoURL: https://github.com/textbook/my-app.git
        targetRevision: '{{ cluster }}'
        path: charts/my-app
        helm:
          valueFiles:
            - 'values-{{ cluster }}.yaml'
      destination:
        server: 'https://kubernetes.default.svc'
        namespace: '{{ namespace }}'
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
```

This creates one Application per cluster — adding a new environment is a one-line change.

### Sync Phases & Waves

ArgoCD executes sync operations in defined phases and waves for ordered rollouts (e.g., deploy a database migration Job before updating the app Deployment).

Configure waves with the annotation `argocd.argoproj.io/sync-wave`:

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: db-migration
  annotations:
    argocd.argoproj.io/sync-wave: "-5"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  annotations:
    argocd.argoproj.io/sync-wave: "0"
```

Lower wave numbers run first. Negative waves run before the main resources.

### Health Checks

ArgoCD assesses the health of each resource using built-in health checks (customizable via Lua scripts). The Application health can be:

| Status | Meaning |
|--------|---------|
| **Healthy** | All resources are operational |
| **Progressing** | Resources are being created/updated |
| **Degraded** | Some resources are failing |
| **Missing** | Expected resources not found in cluster |
| **Suspended** | Resources are suspended (HPA scaled to 0) |

### Resource Hooks

Hooks are resources that run at specific points in the sync lifecycle, similar to Helm hooks but managed at the ArgoCD level:

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: smoke-test
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: HookSucceeded
spec:
  template:
    spec:
      containers:
        - name: test
          image: curlimages/curl
          command: ["curl", "-f", "http://my-app:3000/health"]
      restartPolicy: Never
```

Hook types: `PreSync`, `Sync`, `PostSync`, `Skip`.

### Config Management Plugins

ArgoCD can render Kubernetes manifests using tools other than plain YAML or Helm. Config Management Plugins (CMPs) extend this to Kustomize, Jsonnet, or custom tools.

```yaml
# argocd-cm ConfigMap addition
configManagementPlugins: |
  - name: kustomize
    init:
      command: [kustomize, init]
    generate:
      command: [kustomize, build]
```

### Project-level RBAC

Projects in ArgoCD group Applications and enforce access controls:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: production
spec:
  sourceRepos:
    - 'https://github.com/textbook/*'
  destinations:
    - namespace: production
      server: https://kubernetes.default.svc
  clusterResourceWhitelist:
    - group: ''
      kind: Namespace
  roles:
    - name: admin
      policies:
        - p, proj:production:admin, applications, *, production/*, allow
```

### Disaster Recovery

Because all state is in Git, disaster recovery is straightforward:

```bash
# Install ArgoCD on a new cluster
kubectl create namespace argocd
kubectl apply -n argocd -f install.yaml

# Register the new cluster
argocd cluster add eks-dr

# Recreate Applications from Git
kubectl apply -f apps/
```

ArgoCD will sync all applications to their Git-defined state. Any supported with persistent data requires volume snapshots, but stateless workloads recover automatically.

### Best Practices

- **Use Private Repos** — store Application manifests and secrets in private repositories with deploy keys
- **Enable Auto-Sync with Prune** — prevents configuration drift and ensures Git remains the source of truth
- **Use ApplicationSets** — reduces boilerplate for multi-environment and multi-cluster deployments
- **Monitor Sync Status** — integrate ArgoCD metrics with Prometheus/Grafana for alerting on Degraded applications
- **Never Edit Live Resources** — all changes must go through Git; ArgoCD self-heal will revert manual edits

### CLI Commands Reference

```bash
# Application management
argocd app list
argocd app get my-app
argocd app create my-app --repo ... --path ...
argocd app sync my-app
argocd app rollback my-app 3

# Cluster management
argocd cluster add eks-production
argocd cluster list

# Project management
argocd proj list
argocd proj create production

# Repository management
argocd repo add https://github.com/textbook/my-app.git --ssh-private-key-path ~/.ssh/id_rsa
argocd repo list

# Authentication
argocd account update-password
argocd login argocd.example.com --sso
```

## Related Tools in This Textbook

| Tool | Relationship |
|------|-------------|
| **Kubernetes** | ArgoCD deploys and manages applications running on K8s clusters |
| **Helm** | ArgoCD natively supports deploying Helm charts from Git repos |
| **Terraform** | Terraform provisions the EKS cluster that ArgoCD manages |
| **Git** | Git is the source of truth — ArgoCD syncs whatever is in the repository |
| **External Secrets Operator** | Managed alongside app manifests, syncs secrets from cloud providers |
| **cert-manager** | Deployed via ArgoCD, provisions TLS certs for Ingress resources |
