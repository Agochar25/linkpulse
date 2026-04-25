# LinkPulse

> Cloud-native URL shortener with real-time analytics, deployed on AWS EKS via a fully automated Jenkins CI/CD pipeline.

---

## Architecture

```
Developer → GitHub Push
    ↓
GitHub Webhook → Jenkins Pipeline
    ↓
Stage 1: Checkout  →  Stage 2: Test  →  Stage 3: Docker Build + ECR Push
    ↓
Stage 4: Terraform Apply (VPC, EKS, RDS, Redis, ALB)
    ↓
Stage 5: kubectl apply (Deployment, Service, Ingress, HPA)
    ↓
Stage 6: Health Check
    ↓
App Live on AWS EKS via ALB Public URL
```

## Tech Stack

| Layer         | Technology                          |
|---------------|-------------------------------------|
| Frontend      | React (polling analytics every 2s)  |
| Backend       | Node.js + Express (3 routes only)   |
| Database      | PostgreSQL on AWS RDS               |
| Cache         | Redis on AWS ElastiCache            |
| Containers    | Docker → AWS ECR                    |
| Orchestration | Kubernetes on AWS EKS + HPA         |
| Infra-as-Code | Terraform                           |
| CI/CD         | Jenkins on EC2                      |
| Source        | Git / GitHub                        |

---

## Prerequisites

- AWS account with admin IAM access
- AWS CLI configured locally
- Terraform >= 1.5.0
- Node.js >= 18
- Docker installed
- kubectl installed

---

## Step-by-step Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/linkpulse.git
cd linkpulse
```

### 2. Create S3 bucket for Terraform state (one-time)

```bash
aws s3 mb s3://linkpulse-terraform-state --region us-east-1

aws dynamodb create-table \
  --table-name linkpulse-terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

### 3. Create an EC2 key pair (for Jenkins SSH)

```bash
aws ec2 create-key-pair \
  --key-name linkpulse-key \
  --query 'KeyMaterial' \
  --output text > linkpulse-key.pem
chmod 400 linkpulse-key.pem
```

### 4. Run Terraform

```bash
cd terraform

terraform init

terraform apply \
  -var="db_password=YourStrongPassword123" \
  -var="key_pair_name=linkpulse-key"
```

This provisions: VPC, subnets, NAT gateway, EKS cluster, worker nodes, RDS PostgreSQL, ElastiCache Redis, ECR repositories, Jenkins EC2.

Note the outputs — you will need `jenkins_public_ip`, `rds_endpoint`, and `redis_endpoint`.

### 5. Set up Jenkins

1. Open `http://<jenkins_public_ip>:8080` in your browser
2. SSH into the Jenkins EC2 to get the initial password:
   ```bash
   ssh -i linkpulse-key.pem ubuntu@<jenkins_public_ip>
   sudo cat /var/lib/jenkins/secrets/initialAdminPassword
   ```
3. Install suggested plugins + install these additionally:
   - Pipeline
   - Git
   - Docker Pipeline
   - Kubernetes CLI
   - Credentials Binding

4. Add the following **Jenkins Credentials** (Manage Jenkins → Credentials):

   | ID            | Kind   | Value                          |
   |---------------|--------|--------------------------------|
   | `db-host`     | Secret text | RDS endpoint from Terraform output |
   | `db-user`     | Secret text | `postgres`                    |
   | `db-password` | Secret text | Your DB password              |
   | `redis-host`  | Secret text | Redis endpoint from Terraform |
   | `base-url`    | Secret text | `http://<ALB-URL>` (update after first deploy) |

5. Create a new **Pipeline** job in Jenkins:
   - Select "Pipeline script from SCM"
   - SCM: Git
   - Repository URL: your GitHub repo URL
   - Branch: `*/main`
   - Script Path: `Jenkinsfile`

6. Set up **GitHub Webhook** for auto-trigger:
   - Go to your GitHub repo → Settings → Webhooks → Add webhook
   - Payload URL: `http://<jenkins_public_ip>:8080/github-webhook/`
   - Content type: `application/json`
   - Event: Just the push event

### 6. First deployment

Push any commit to the `main` branch:

```bash
git add .
git commit -m "Initial LinkPulse deployment"
git push origin main
```

Watch the Jenkins pipeline run automatically through all 6 stages.

---

## API Reference

| Method | Route            | Description                               |
|--------|------------------|-------------------------------------------|
| POST   | `/api/shorten`   | Accepts `{ "url": "https://..." }` → returns short code |
| GET    | `/:code`         | Redirects to original URL, logs the click |
| GET    | `/api/analytics` | Returns click counts for all links (Redis-backed) |
| GET    | `/health`        | Health check endpoint                     |

---

## Kubernetes Commands (useful for demo)

```bash
# Update kubeconfig
aws eks update-kubeconfig --region us-east-1 --name linkpulse

# Watch pods in real-time
kubectl get pods -w

# Check HPA (auto-scaling)
kubectl get hpa

# Check ingress / ALB URL
kubectl get ingress

# View logs
kubectl logs -l app=linkpulse-backend --tail=50

# Force a rollout (re-deploy without code change)
kubectl rollout restart deployment/linkpulse-backend
```

---

## Project Structure

```
linkpulse/
├── backend/
│   ├── src/
│   │   ├── index.js          ← Express app (3 routes)
│   │   └── index.test.js     ← Unit tests (runs in Jenkins Stage 2)
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx           ← React dashboard (polls analytics every 2s)
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   ├── nginx.conf
│   ├── package.json
│   └── Dockerfile
├── terraform/
│   ├── main.tf               ← VPC, ECR, Jenkins EC2, IAM
│   ├── eks.tf                ← EKS cluster + node group
│   ├── rds.tf                ← PostgreSQL RDS + ElastiCache Redis
│   ├── variables.tf
│   └── outputs.tf
├── k8s/
│   ├── deployment.yaml       ← Frontend + Backend deployments
│   ├── service.yaml          ← ClusterIP services
│   ├── ingress.yaml          ← ALB ingress (public URL)
│   └── hpa.yaml              ← HPA auto-scaling (2–6 pods)
├── Jenkinsfile               ← Full 6-stage CI/CD pipeline
└── README.md
```

---

## Team

| Person   | Responsibilities                                           |
|----------|------------------------------------------------------------|
| Person A | Terraform, Jenkins setup, Jenkinsfile, AWS IAM, S3 state  |
| Person B | Node.js backend, React frontend, Dockerfiles, K8s manifests, Redis |

---

## Deadline

April last week — all commits must be merged to `main` by then.
