---
title: Terraform
category: Infrastructure
difficulty: Advanced
---

# Terraform — Infrastructure as Code

## What It Is

Terraform is an open-source **Infrastructure as Code (IaC)** tool created by HashiCorp. It lets you define cloud resources — VPCs, databases, Kubernetes clusters, load balancers, DNS records — in declarative configuration files (`.tf`), then provision and manage them with a single command.

Unlike imperative scripts (shell, Python with boto3), Terraform describes the **desired end state** of your infrastructure. It computes a diff between the current state and the desired state, then generates an execution plan showing exactly what it will create, modify, or destroy.

## Why It's Used in This Textbook

Chapter 8 uses Terraform as the foundation layer of the deployment pipeline:

- **Provisions the EKS cluster** that will run application workloads
- **Creates supporting resources** — VPC with public/private subnets, RDS databases, ElastiCache, S3 buckets
- **Follows Terraform best practices** — modular design, remote state, workspaces for environments
- **Integrates with Helm and ArgoCD** — after Terraform creates the cluster, Helm deploys apps and ArgoCD keeps them in sync

## Key Concepts

### Providers

Providers are plugins that Terraform uses to interact with cloud APIs. Each provider exposes resources and data sources for that platform.

```hcl
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-west-2"
}
```

Common providers used in the textbook:

| Provider | Purpose |
|----------|---------|
| `hashicorp/aws` | AWS resources (VPC, EC2, RDS, EKS, S3) |
| `hashicorp/google` | GCP resources |
| `hashicorp/azurerm` | Azure resources |
| `hashicorp/kubernetes` | Manage K8s resources from Terraform |
| `hashicorp/helm` | Deploy Helm charts from Terraform |

### Resources

Resources are the fundamental building blocks — a single infrastructure object like an EC2 instance, an S3 bucket, or a DNS record.

```hcl
resource "aws_s3_bucket" "data" {
  bucket = "my-app-data-2024"
  tags = {
    Name        = "My App Data"
    Environment = "production"
  }
}

resource "aws_s3_bucket_versioning" "data" {
  bucket = aws_s3_bucket.data.id
  versioning_configuration {
    status = "Enabled"
  }
}
```

Resources have **attributes** that can be referenced elsewhere using `resource_type.resource_name.attribute` syntax.

### State Management

Terraform tracks the real-world infrastructure in a **state file** (`terraform.tfstate`). This file maps your configuration to actual resource IDs and is critical for planning and destroying resources.

For production, store state remotely so your team can share it:

```hcl
terraform {
  backend "s3" {
    bucket         = "my-app-tfstate"
    key            = "prod/terraform.tfstate"
    region         = "us-west-2"
    dynamodb_table = "tfstate-locks"
    encrypt        = true
  }
}
```

The DynamoDB table provides **state locking** — preventing two team members from running `apply` at the same time.

### Modules

Modules are reusable, composable units of Terraform configuration. They let you encapsulate infrastructure patterns (like a VPC with subnets, or an EKS cluster) and reuse them across environments.

```hcl
module "vpc" {
  source = "./modules/vpc"

  name       = "production"
  cidr_block = "10.0.0.0/16"
  public_subnets  = ["10.0.1.0/24", "10.0.2.0/24"]
  private_subnets = ["10.0.10.0/24", "10.0.11.0/24"]
}

module "eks" {
  source = "./modules/eks"

  cluster_name    = "production"
  subnet_ids      = module.vpc.private_subnet_ids
  node_group_size = 3
}
```

The textbook's Chapter 8 builds `vpc`, `rds`, and `eks` modules, each with their own variables, outputs, and internal resources.

### Plan & Apply Workflow

Terraform follows a strict three-step workflow:

```bash
# Step 1: Initialize — download providers and modules
terraform init

# Step 2: Plan — show what will change (safe, read-only)
terraform plan -out=tfplan

# Step 3: Apply — execute the plan
terraform apply tfplan

# To destroy everything:
terraform destroy
```

The `plan` step is critical. It shows a diff with `+` for creates, `-` for destroys, and `~` for modifications. Always review the plan before applying in production.

### Variables & Outputs

Input variables make configurations reusable across environments:

```hcl
variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "development"
}

variable "instance_type" {
  type = string
}
```

Outputs expose useful information after apply:

```hcl
output "cluster_endpoint" {
  description = "EKS cluster API endpoint"
  value       = module.eks.cluster_endpoint
  sensitive   = false
}
```

Use `.tfvars` files for environment-specific values:

```hcl
# prod.tfvars
environment   = "production"
instance_type = "t3.large"
```

```bash
terraform apply -var-file=prod.tfvars
```

## Basic Usage Example

Create an S3 bucket with Terraform:

```hcl
# main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

resource "aws_s3_bucket" "example" {
  bucket = "my-tf-example-bucket-12345"
  tags = {
    Environment = "dev"
  }
}
```

```bash
terraform init
terraform plan
terraform apply -auto-approve
```

Terraform will output the bucket ARN. Run `terraform destroy` to clean up.

### Workspaces

Workspaces allow you to manage multiple environments (dev, staging, prod) with the same configuration by switching between isolated state files.

```bash
terraform workspace new dev
terraform workspace new prod
terraform workspace select prod
terraform plan
```

Workspaces are useful for environment isolation but have limitations — for complex environments, directory-level separation (separate root modules per environment) is preferred.

### Data Sources

Data sources let Terraform query existing infrastructure that was created outside of Terraform. This is useful for referencing pre-existing VPCs, AMIs, or IAM roles.

```hcl
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-22.04-amd64-server-*"]
  }
}

resource "aws_instance" "web" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"
}
```

### Remote State & State Locking

Remote state enables team collaboration and CI/CD pipelines. The state is stored in a shared backend (S3, GCS, Azure Storage) with locking via DynamoDB or Consul.

```hcl
terraform {
  backend "s3" {
    bucket         = "company-terraform-state"
    key            = "eks-cluster/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
}
```

State locking prevents concurrent modifications that could corrupt the state file.

### Lifecycle Rules

Lifecycle rules control how Terraform creates, updates, and destroys resources.

```hcl
resource "aws_db_instance" "primary" {
  engine         = "postgres"
  instance_class = "db.t3.large"
  allocated_storage = 100

  lifecycle {
    prevent_destroy       = true
    ignore_changes        = [engine_version]
    create_before_destroy = true
  }
}
```

- `prevent_destroy` — prevents accidental deletion
- `ignore_changes` — ignores specific attribute changes (useful for externally-managed fields)
- `create_before_destroy` — creates new resource before destroying old one (zero-downtime)

### Count & For_Each

Create multiple resources dynamically:

```hcl
# Using count
resource "aws_iam_user" "developers" {
  count = length(var.developer_names)
  name  = var.developer_names[count.index]
}

# Using for_each
resource "aws_s3_bucket" "data" {
  for_each = var.data_buckets
  bucket   = each.value.name
  tags     = each.value.tags
}
```

### Provisioners

Provisioners run scripts or commands on local or remote machines after resource creation. They should be used sparingly — most tasks are better handled by user-data scripts, configuration management tools, or custom images.

```hcl
resource "aws_instance" "web" {
  # ...

  provisioner "remote-exec" {
    inline = [
      "sudo apt update",
      "sudo apt install -y nginx",
      "sudo systemctl start nginx",
    ]
  }
}
```

### Terraform with Kubernetes Provider

Terraform can manage K8s resources directly using the `kubernetes` provider, though Helm and ArgoCD are generally preferred for application-level resources.

```hcl
provider "kubernetes" {
  host                   = module.eks.cluster_endpoint
  cluster_ca_certificate = base64decode(module.eks.cluster_ca_certificate)
  exec {
    api_version = "client.authentication.k8s.io/v1beta1"
    command     = "aws"
    args        = ["eks", "get-token", "--cluster-name", module.eks.cluster_name]
  }
}

resource "kubernetes_namespace" "production" {
  metadata {
    name = "production"
  }
}

resource "kubernetes_deployment" "app" {
  metadata {
    name      = "my-app"
    namespace = kubernetes_namespace.production.metadata[0].name
  }
  spec {
    replicas = 3
    selector {
      match_labels = {
        app = "my-app"
      }
    }
    template {
      metadata {
        labels = {
          app = "my-app"
        }
      }
      spec {
        container {
          image = "nginx:latest"
          name  = "nginx"
        }
      }
    }
  }
}
```

### Best Practices

- **Use modules** — don't copy-paste resource blocks across projects
- **Pin provider versions** — avoid unexpected breaking changes
- **Use remote state** — never commit `terraform.tfstate` to Git
- **Run plan in CI/CD** — review the plan before applying, especially `-destroy` operations
- **Use `terraform validate` and `terraform fmt`** — catch syntax errors and enforce style
- **Tag everything** — enables cost tracking and resource identification

## Related Tools in This Textbook

| Tool | Relationship |
|------|-------------|
| **Kubernetes** | The cluster Terraform provisions runs application workloads |
| **Helm** | Terraform's `helm` provider can deploy charts after cluster creation |
| **ArgoCD** | GitOps layer on top of the K8s cluster Terraform creates |
| **Docker** | Container images are defined in Dockerfiles, deployed onto K8s |
| **External Secrets Operator** | Syncs secrets from AWS Secrets Manager (provisioned by Terraform) to K8s |
| **cert-manager** | Provisions TLS certs for the K8s Ingress created by Terraform |
