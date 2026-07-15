---
title: Kubernetes
category: Infrastructure
difficulty: Advanced
---

# Kubernetes — Container Orchestration

## What It Is

Kubernetes (K8s) is an open-source platform for automating deployment, scaling, and management of containerized applications. Originally designed by Google and now maintained by the Cloud Native Computing Foundation (CNCF), it has become the de-facto standard for running containers in production.

At its core, Kubernetes manages a **cluster** of machines (nodes) and schedules containers across them intelligently. It handles:

- **Auto-scaling** — spin up more replicas when traffic spikes and tear them down when demand drops
- **Self-healing** — restart failed containers, reschedule them when nodes die, kill unresponsive ones
- **Rolling updates** — update applications with zero downtime
- **Service discovery & load balancing** — route traffic to healthy pods automatically
- **Secret & configuration management** — decouple config from container images

## Why It's Used in This Textbook

Chapter 8 (Infrastructure & Deployment) covers Kubernetes as the runtime layer that Terraform provisions and Helm/ArgoCD manage. Understanding K8s concepts is essential because:

- Terraform modules in Chapter 8 provision **EKS (Elastic Kubernetes Service)** clusters
- **Helm** packages apps into K8s-native chart templates
- **ArgoCD** syncs K8s manifests declaratively from Git
- Observability tools (Chapter 9) like Prometheus and Grafana deploy onto K8s clusters

## Key Concepts

### Pods

A **Pod** is the smallest deployable unit in Kubernetes — one or more containers that share storage, network, and a specification for how to run. Every workload in K8s runs inside a Pod.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-app
  labels:
    app: my-app
spec:
  containers:
    - name: app
      image: nginx:1.25
      ports:
        - containerPort: 80
```

In practice, you rarely create Pods directly. Instead, you use **Controllers** like Deployments.

### Deployments

A **Deployment** manages a set of identical Pods (a ReplicaSet) and handles rolling updates and rollbacks. It's the most common way to run stateless workloads.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: app
          image: my-app:v2
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              cpu: 500m
              memory: 512Mi
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
```

Key fields:

- `replicas` — desired number of running Pods
- `selector` — which Pods this Deployment manages
- `template` — the Pod template to create
- `strategy` — rolling update configuration (e.g. `maxSurge`, `maxUnavailable`)

### Services

A **Service** is an abstraction that exposes a set of Pods as a network endpoint. Because Pods are ephemeral (they come and go), Services provide a stable IP and DNS name.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: my-app-service
spec:
  selector:
    app: my-app
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: ClusterIP
```

Service types:

| Type | Description |
|------|-------------|
| `ClusterIP` | Exposes within the cluster only (default) |
| `NodePort` | Exposes on each node's IP at a static port |
| `LoadBalancer` | Provisions a cloud load balancer (AWS ALB, GCP LB) |

### Ingress

An **Ingress** exposes HTTP/HTTPS routes from outside the cluster to Services inside. It provides host-based and path-based routing, TLS termination, and rate limiting.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-app-ingress
  annotations:
    kubernetes.io/ingress.class: nginx
spec:
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: my-app-service
                port:
                  number: 80
  tls:
    - hosts:
        - app.example.com
      secretName: app-tls
```

An Ingress Controller (like NGINX Ingress or AWS ALB Ingress Controller) must be running in the cluster to satisfy Ingress resources.

### Horizontal Pod Autoscaler (HPA)

The **HPA** automatically scales the number of Pods based on observed CPU, memory, or custom metrics.

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: my-app-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: my-app
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

When CPU averages above 70% across all Pods, the HPA increases replicas up to the max of 10.

### ConfigMaps & Secrets

**ConfigMaps** store non-sensitive configuration as key-value pairs. **Secrets** store sensitive data (base64-encoded, but should be encrypted at rest).

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  NODE_ENV: production
  LOG_LEVEL: info
---
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
type: Opaque
stringData:
  DB_PASSWORD: s3cret-value
```

Mount them as environment variables or volumes:

```yaml
spec:
  containers:
    - name: app
      envFrom:
        - configMapRef:
            name: app-config
        - secretRef:
            name: app-secrets
```

### Probes

Kubernetes uses three types of probes to keep your application healthy:

- **Liveness probe** — tells K8s when to restart a container (container is deadlocked)
- **Readiness probe** — tells K8s when a Pod is ready to receive traffic (app is still starting up)
- **Startup probe** — tells K8s when the application has started (slow-starting containers)

```yaml
livenessProbe:
  httpGet:
    path: /healthz
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 10
readinessProbe:
  httpGet:
    path: /ready
    port: 8080
  initialDelaySeconds: 3
  periodSeconds: 5
```

## Basic Usage Example

A typical workflow to deploy a web app on Kubernetes:

```bash
# 1. Create a Deployment
kubectl apply -f deployment.yaml

# 2. Expose it as a Service
kubectl apply -f service.yaml

# 3. Set up Ingress for external access
kubectl apply -f ingress.yaml

# 4. Scale manually (or let HPA do it)
kubectl scale deployment my-app --replicas=5

# 5. View logs
kubectl logs -l app=my-app

# 6. Roll out an update
kubectl set image deployment/my-app app=my-app:v3

# 7. Rollback if something breaks
kubectl rollout undo deployment/my-app
```

### Namespaces

Namespaces provide virtual cluster isolation. They're useful for separating environments (dev, staging, prod) or team boundaries within a single cluster.

```bash
kubectl create namespace staging
kubectl get namespaces
kubectl config set-context --current --namespace=staging
```

Most resources are namespace-scoped. Some (Nodes, ClusterRoles, PersistentVolumes) are cluster-scoped and cannot be namespaced.

### Persistent Volumes & Claims

Stateful applications (databases, message queues) need persistent storage. **PersistentVolumes (PV)** are cluster storage resources; **PersistentVolumeClaims (PVC)** are requests for storage by a Pod.

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data-claim
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 10Gi
```

```yaml
spec:
  containers:
    - name: postgres
      volumeMounts:
        - mountPath: /var/lib/postgresql/data
          name: data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: data-claim
```

### RBAC (Role-Based Access Control)

Kubernetes RBAC controls who can access which resources and what actions they can perform.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: production
  name: pod-manager
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch", "create", "update", "delete"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  namespace: production
  name: alice-pod-manager
subjects:
  - kind: User
    name: alice
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-manager
  apiGroup: rbac.authorization.k8s.io
```

### Jobs & CronJobs

**Jobs** run Pods to completion (one-off tasks). **CronJobs** run Jobs on a schedule.

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: daily-backup
spec:
  schedule: "0 2 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          containers:
            - name: backup
              image: my-backup-image:latest
          restartPolicy: OnFailure
```

### Networking Model

Kubernetes assigns every Pod its own IP address, and Pods on any node can communicate with any other Pod without NAT. The **Container Network Interface (CNI)** plugin (Calico, Cilium, AWS VPC CNI) implements this model.

Network policies control traffic flow:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-allow
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: frontend
      ports:
        - port: 3000
```

### kubectl Commands Cheat Sheet

```bash
# Cluster info
kubectl cluster-info
kubectl get nodes

# Workloads
kubectl get pods -o wide
kubectl get deployments
kubectl get statefulsets
kubectl describe pod my-pod

# Debugging
kubectl logs -f deployment/my-app
kubectl exec -it my-pod -- /bin/sh
kubectl port-forward pod/my-pod 8080:80
kubectl get events --sort-by='.lastTimestamp'

# Configuration
kubectl get configmaps
kubectl get secrets
kubectl apply -f ./manifests/
kubectl delete -f ./manifests/
```

## Related Tools in This Textbook

| Tool | Relationship |
|------|-------------|
| **Terraform** | Provisions K8s clusters (EKS, AKS, GKE) and cloud resources |
| **Helm** | Packages K8s YAML into reusable, parameterized charts |
| **ArgoCD** | GitOps tool that syncs K8s manifests from Git repositories |
| **Docker** | Builds the container images that K8s runs |
| **Prometheus** | Scrapes metrics from K8s nodes and Pods (Chapter 9) |
| **External Secrets Operator** | Syncs secrets from AWS Secrets Manager into K8s Secrets |
| **cert-manager** | Automates TLS certificate provisioning for K8s Ingress |
