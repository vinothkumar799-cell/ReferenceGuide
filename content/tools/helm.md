---
title: Helm
category: Infrastructure
difficulty: Intermediate
---

# Helm — Kubernetes Package Manager

## What It Is

Helm is the package manager for Kubernetes. It bundles K8s YAML manifests (Deployments, Services, Ingresses, ConfigMaps, etc.) into reusable **charts** — versioned, parameterized packages that can be installed, upgraded, or rolled back with a single command.

Instead of maintaining dozens of duplicated YAML files for each environment (dev, staging, prod), you define a chart once with template placeholders and supply environment-specific values at install time.

## Why It's Used in This Textbook

Chapter 8 covers Helm as the templating and packaging layer between infrastructure (Terraform/EKS) and GitOps (ArgoCD):

- **Charts simplify application deployments** — a single `helm install` deploys all K8s resources for an app
- **Values files per environment** — `dev.yaml`, `staging.yaml`, `prod.yaml` override the same chart for different environments
- **ArgoCD uses Helm charts** — ArgoCD Application definitions can point to Helm chart repositories
- **External Secrets Operator and cert-manager** are typically installed via Helm charts from their respective repositories

## Key Concepts

### Charts

A Helm chart is a directory with a standard structure:

```
my-app/
├── Chart.yaml          # Metadata: name, version, description, dependencies
├── values.yaml         # Default configuration values
├── templates/          # Go-template K8s YAML files
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   ├── _helpers.tpl    # Named templates (partials)
│   └── hpa.yaml
├── charts/             # Sub-chart dependencies (if any)
└── .helmignore         # Files to exclude when packaging
```

The `Chart.yaml` file:

```yaml
apiVersion: v2
name: my-app
description: A Helm chart for the textbook demo application
type: application
version: 1.2.0
appVersion: "2.5.0"
dependencies:
  - name: redis
    version: ~17.0.0
    repository: https://charts.bitnami.com/bitnami
```

### Template Engine (Go Templates)

Helm uses Go templates to inject values into YAML files. Template directives use double curly braces `{{ }}`.

```yaml
# templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Values.appName }}-{{ .Values.environment }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ .Values.appName }}
  template:
    metadata:
      labels:
        app: {{ .Values.appName }}
    spec:
      containers:
        - name: {{ .Values.appName }}
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: {{ .Values.service.port }}
          env:
            {{- range .Values.env }}
            - name: {{ .name }}
              value: {{ .value }}
            {{- end }}
```

Built-in functions and pipelines:

- `{{ .Values.key }}` — access values from `values.yaml`
- `{{ default "default-value" .Values.key }}` — fallback for missing values
- `{{ .Values.key | quote }}` — pipe through functions (quote, upper, lower, indent)
- `{{- range .Values.list }}` — loop over lists (the `-` trims whitespace)
- `{{ include "chart.fullname" . }}` — include a named template

### Values Files

`values.yaml` provides default configuration. Per-environment files override specific keys:

```yaml
# values.yaml (defaults)
appName: my-app
environment: development
replicaCount: 1
image:
  repository: nginx
  tag: latest
service:
  port: 80
env:
  - name: NODE_ENV
    value: development
```

```yaml
# values-production.yaml
environment: production
replicaCount: 5
image:
  tag: 2.5.0
env:
  - name: NODE_ENV
    value: production
```

Override values at install time:

```bash
helm install my-app ./my-app -f values-production.yaml
```

Or set individual values on the command line:

```bash
helm install my-app ./my-app --set replicaCount=3 --set image.tag=latest
```

### Releases

A **Release** is a running instance of a chart deployed to a cluster. You can install the same chart multiple times to create multiple releases (e.g., `my-app-dev`, `my-app-prod`).

```bash
# List releases
helm list

# Check release status
helm status my-app

# Upgrade a release
helm upgrade my-app ./my-app -f values-production.yaml

# Rollback to a previous revision
helm rollback my-app 2

# View release history
helm history my-app
```

Each release is assigned a **revision number** that increments with every upgrade. Rollback reverts to a previous revision.

### Hooks

Helm hooks allow you to run Pods at specific points in the release lifecycle — before install, after install, before delete, etc.

```yaml
# templates/migration-job.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: db-migration
  annotations:
    helm.sh/hook: pre-upgrade
    helm.sh/hook-weight: "0"
    helm.sh/hook-delete-policy: hook-succeeded
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: my-app:latest
          command: ["npm", "run", "migrate"]
```

Hook types: `pre-install`, `post-install`, `pre-upgrade`, `post-upgrade`, `pre-delete`, `post-delete`, `pre-rollback`, `post-rollback`.

### Repository Management

Helm charts are distributed through repositories (HTTP servers that index chart packages).

```bash
# Add a repository
helm repo add bitnami https://charts.bitnami.com/bitnami

# Add the textbook app repository
helm repo add textbook https://charts.textbook.example.com

# List repositories
helm repo list

# Search for charts
helm search repo bitnami/redis

# Update repository cache
helm repo update

# Install from a repository
helm install my-redis bitnami/redis --set auth.enabled=false
```

## Basic Usage Example

Create and deploy a simple nginx chart:

```bash
# Scaffold a new chart
helm create my-nginx

# Install a release
helm install my-nginx ./my-nginx

# Override the image tag
helm upgrade my-nginx ./my-nginx --set image.tag=1.25.3

# See rendered templates (debugging)
helm template ./my-nginx

# Check what was deployed
helm get manifest my-nginx

# Package the chart for distribution
helm package ./my-nginx
```

### Chart Dependencies

Charts can depend on other charts (e.g., your app depends on Redis and PostgreSQL). Dependencies are declared in `Chart.yaml` and managed with Helm commands.

```yaml
# Chart.yaml
dependencies:
  - name: redis
    version: ~18.0.0
    repository: https://charts.bitnami.com/bitnami
    condition: redis.enabled
  - name: postgresql
    version: ~15.0.0
    repository: https://charts.bitnami.com/bitnami
    condition: postgresql.enabled
```

```bash
# Update all dependencies
helm dependency update ./my-app

# Build the charts/ directory from Chart.lock
helm dependency build ./my-app
```

Sub-charts are deployed as part of the parent release. Values for sub-charts are nested:

```yaml
# values.yaml
redis:
  enabled: true
  auth:
    enabled: false
postgresql:
  enabled: true
  auth:
    database: myapp
    username: myapp
```

### Template Functions & Pipelines

Helm's Go template engine includes dozens of built-in functions and Sprig template functions for string manipulation, type conversion, date formatting, and more.

```yaml
# templates/_helpers.tpl
{{- define "my-app.fullname" -}}
{{- printf "%s-%s" .Values.appName .Values.environment | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "my-app.labels" -}}
app.kubernetes.io/name: {{ .Values.appName }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}
```

Common template functions:

| Function | Purpose |
|----------|---------|
| `{{ .Values.key \| default "fallback" }}` | Default value |
| `{{ .Values.key \| upper \| quote }}` | Pipe through multiple functions |
| `{{ include "helper-name" . }}` | Include a named template |
| `{{- range .Values.items }}` | Iterate over a list |
| `{{ .Values.key \| required "key is required" }}` | Fail if value is missing |
| `{{ .Values.secret \| b64enc }}` | Base64 encode |

### Conditionals & Flow Control

Control template output based on values:

```yaml
{{- if .Values.ingress.enabled }}
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: {{ include "my-app.fullname" . }}
  annotations:
    {{- if .Values.ingress.tls }}
    cert-manager.io/cluster-issuer: {{ .Values.ingress.clusterIssuer }}
    {{- end }}
spec:
  {{- with .Values.ingress.rules }}
  rules:
    {{- toYaml . | nindent 4 }}
  {{- end }}
{{- end }}
```

### Testing Charts

Helm has a built-in test framework using Pods annotated with `helm.sh/hook: test`.

```yaml
# templates/test-connection.yaml
apiVersion: v1
kind: Pod
metadata:
  name: "{{ include "my-app.fullname" . }}-test-connection"
  annotations:
    helm.sh/hook: test
spec:
  containers:
    - name: wget
      image: busybox
      command: ['wget']
      args: ['{{ include "my-app.fullname" . }}:{{ .Values.service.port }}']
  restartPolicy: Never
```

```bash
# Run chart tests
helm test my-app
```

### Chart Repositories

Distribute charts through HTTP repositories or OCI registries:

```bash
# Package a chart
helm package ./my-app -d ./dist

# Index the repository directory
helm repo index ./dist --url https://charts.example.com

# Push to an OCI registry
helm push my-app-1.2.0.tgz oci://123456789.dkr.ecr.us-west-2.amazonaws.com/textbook
```

### Best Practices

- **Use `_helpers.tpl`** for reusable named templates — keeps resource templates clean
- **Pin dependency versions** — use `~` ranges or exact versions, never `*`
- **Values as the API** — keep `values.yaml` well-documented with comments for every key
- **Use `helm lint`** before committing — catches YAML and template syntax issues
- **Use `helm template --debug`** to debug rendered output during development
- **Use `helm get manifest`** to see what was actually installed on the cluster
- **Pass environment name and release name from CI** — don't hardcode them in values

## Related Tools in This Textbook

| Tool | Relationship |
|------|-------------|
| **Kubernetes** | Helm packages K8s resources; charts deploy onto K8s clusters |
| **ArgoCD** | ArgoCD can deploy Helm charts from Git repos or Helm repos |
| **Terraform** | Terraform's `helm` provider deploys charts as part of infrastructure provisioning |
| **External Secrets Operator** | Installed via Helm, manages K8s Secrets synced from cloud providers |
| **cert-manager** | Installed via Helm, provisions TLS certificates for Ingress resources |
