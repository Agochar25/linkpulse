# ============================================================
# LinkPulse - ONE CLICK FULL DEPLOYMENT SCRIPT
# Run this script: Right click -> Run with PowerShell
# OR in VS Code terminal: .\deploy.ps1
# ============================================================

$AWS_ACCOUNT_ID = "428152374102"
$AWS_REGION     = "us-east-1"
$PROJECT_NAME   = "linkpulse"
$DB_PASSWORD    = "LinkPulse123!"
$KEY_PAIR_NAME  = "linkpulse-key"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   LINKPULSE - ONE CLICK DEPLOYMENT" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ── STEP 1: Terraform Apply ──────────────────────────────────
Write-Host "STEP 1: Provisioning AWS Infrastructure with Terraform..." -ForegroundColor Yellow
Set-Location D:\linkpulse\terraform
terraform apply -auto-approve `
  -var="db_password=$DB_PASSWORD" `
  -var="key_pair_name=$KEY_PAIR_NAME"

if ($LASTEXITCODE -ne 0) {
    Write-Host "Terraform failed! Check errors above." -ForegroundColor Red
    exit 1
}
Write-Host "AWS Infrastructure created successfully!" -ForegroundColor Green
Write-Host ""

# ── STEP 2: Get Terraform Outputs ───────────────────────────
Write-Host "STEP 2: Getting AWS resource details..." -ForegroundColor Yellow
$ECR_BACKEND  = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${PROJECT_NAME}-backend"
$ECR_FRONTEND = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${PROJECT_NAME}-frontend"
Write-Host "ECR Backend:  $ECR_BACKEND" -ForegroundColor Green
Write-Host "ECR Frontend: $ECR_FRONTEND" -ForegroundColor Green
Write-Host ""

# ── STEP 3: Login to ECR ────────────────────────────────────
Write-Host "STEP 3: Logging into AWS ECR..." -ForegroundColor Yellow
aws ecr get-login-password --region $AWS_REGION | `
  docker login --username AWS --password-stdin `
  "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

if ($LASTEXITCODE -ne 0) {
    Write-Host "ECR login failed!" -ForegroundColor Red
    exit 1
}
Write-Host "ECR login successful!" -ForegroundColor Green
Write-Host ""

# ── STEP 4: Build & Push Backend Docker Image ───────────────
Write-Host "STEP 4: Building and pushing Backend Docker image..." -ForegroundColor Yellow
Set-Location D:\linkpulse
docker build -t "${ECR_BACKEND}:latest" ./backend

if ($LASTEXITCODE -ne 0) {
    Write-Host "Backend Docker build failed!" -ForegroundColor Red
    exit 1
}

docker push "${ECR_BACKEND}:latest"
Write-Host "Backend image pushed to ECR!" -ForegroundColor Green
Write-Host ""

# ── STEP 5: Build & Push Frontend Docker Image ──────────────
Write-Host "STEP 5: Building and pushing Frontend Docker image..." -ForegroundColor Yellow
docker build -t "${ECR_FRONTEND}:latest" ./frontend

if ($LASTEXITCODE -ne 0) {
    Write-Host "Frontend Docker build failed!" -ForegroundColor Red
    exit 1
}

docker push "${ECR_FRONTEND}:latest"
Write-Host "Frontend image pushed to ECR!" -ForegroundColor Green
Write-Host ""

# ── STEP 6: Update Kubernetes manifests with ECR URLs ───────
Write-Host "STEP 6: Updating Kubernetes manifests..." -ForegroundColor Yellow
(Get-Content D:\linkpulse\k8s\deployment.yaml) `
  -replace "BACKEND_IMAGE_PLACEHOLDER",  "${ECR_BACKEND}:latest" `
  -replace "FRONTEND_IMAGE_PLACEHOLDER", "${ECR_FRONTEND}:latest" | `
  Set-Content D:\linkpulse\k8s\deployment.yaml
Write-Host "Kubernetes manifests updated!" -ForegroundColor Green
Write-Host ""

# ── STEP 7: Connect to EKS ──────────────────────────────────
Write-Host "STEP 7: Connecting to EKS cluster..." -ForegroundColor Yellow
aws eks update-kubeconfig --region $AWS_REGION --name $PROJECT_NAME

if ($LASTEXITCODE -ne 0) {
    Write-Host "EKS connection failed!" -ForegroundColor Red
    exit 1
}
Write-Host "Connected to EKS!" -ForegroundColor Green
Write-Host ""

# ── STEP 8: Create Kubernetes Secrets ───────────────────────
Write-Host "STEP 8: Creating Kubernetes secrets..." -ForegroundColor Yellow
$RDS_ENDPOINT   = terraform output -raw rds_endpoint
$REDIS_ENDPOINT = terraform output -raw redis_endpoint

kubectl create secret generic linkpulse-secrets `
  --from-literal=db-host=$RDS_ENDPOINT `
  --from-literal=db-user=postgres `
  --from-literal=db-password=$DB_PASSWORD `
  --from-literal=redis-host=$REDIS_ENDPOINT `
  --from-literal=base-url="http://localhost" `
  --dry-run=client -o yaml | kubectl apply -f -

Write-Host "Secrets created!" -ForegroundColor Green
Write-Host ""

# ── STEP 9: Deploy to Kubernetes ────────────────────────────
Write-Host "STEP 9: Deploying LinkPulse to AWS EKS..." -ForegroundColor Yellow
kubectl apply -f D:\linkpulse\k8s\

if ($LASTEXITCODE -ne 0) {
    Write-Host "Kubernetes deployment failed!" -ForegroundColor Red
    exit 1
}

Write-Host "Waiting for deployment to complete..." -ForegroundColor Yellow
kubectl rollout status deployment/linkpulse-backend  --timeout=120s
kubectl rollout status deployment/linkpulse-frontend --timeout=120s
Write-Host "Deployment successful!" -ForegroundColor Green
Write-Host ""

# ── STEP 10: Get Live URL ────────────────────────────────────
Write-Host "STEP 10: Getting your live application URL..." -ForegroundColor Yellow
Write-Host "Waiting for LoadBalancer URL..." -ForegroundColor Yellow

$URL = ""
$attempts = 0
while ($URL -eq "" -and $attempts -lt 15) {
    Start-Sleep -Seconds 10
    $URL = kubectl get svc linkpulse-frontend-svc -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
    $attempts++
    Write-Host "Waiting for URL... ($attempts/15)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   LINKPULSE IS LIVE ON AWS!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "YOUR LIVE APP URL:" -ForegroundColor Yellow
Write-Host "http://$URL" -ForegroundColor Cyan
Write-Host ""
Write-Host "After demo - run destroy.ps1 to stop charges!" -ForegroundColor Red
Write-Host "============================================" -ForegroundColor Cyan