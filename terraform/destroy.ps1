# ============================================================
# LinkPulse - ONE CLICK DESTROY SCRIPT
# Run IMMEDIATELY after presentation to stop AWS charges!
# .\destroy.ps1
# ============================================================

$DB_PASSWORD   = "LinkPulse123!"
$KEY_PAIR_NAME = "linkpulse-key"

Write-Host "============================================" -ForegroundColor Red
Write-Host "   LINKPULSE - DESTROYING AWS RESOURCES" -ForegroundColor Red
Write-Host "   This will stop all AWS charges!" -ForegroundColor Red
Write-Host "============================================" -ForegroundColor Red
Write-Host ""

# Delete Kubernetes resources first
Write-Host "STEP 1: Removing Kubernetes deployments..." -ForegroundColor Yellow
kubectl delete -f D:\linkpulse\k8s\ --ignore-not-found
Write-Host "Kubernetes resources removed!" -ForegroundColor Green
Write-Host ""

# Destroy Terraform infrastructure
Write-Host "STEP 2: Destroying all AWS infrastructure..." -ForegroundColor Yellow
Set-Location D:\linkpulse\terraform
terraform destroy -auto-approve `
  -var="db_password=$DB_PASSWORD" `
  -var="key_pair_name=$KEY_PAIR_NAME"

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "   ALL AWS RESOURCES DESTROYED!" -ForegroundColor Green
Write-Host "   No more charges will occur." -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green