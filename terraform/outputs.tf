output "jenkins_public_ip" {
  description = "Jenkins EC2 public IP — open port 8080 to access UI"
  value       = aws_instance.jenkins.public_ip
}

output "eks_cluster_name" {
  description = "EKS cluster name — use in aws eks update-kubeconfig"
  value       = aws_eks_cluster.main.name
}

output "eks_cluster_endpoint" {
  description = "EKS API server endpoint"
  value       = aws_eks_cluster.main.endpoint
}

output "rds_endpoint" {
  description = "RDS PostgreSQL endpoint — use as DB_HOST in k8s secret"
  value       = aws_db_instance.postgres.address
  sensitive   = true
}

output "redis_endpoint" {
  description = "ElastiCache Redis endpoint — use as REDIS_HOST in k8s secret"
  value       = aws_elasticache_cluster.redis.cache_nodes[0].address
  sensitive   = true
}

output "ecr_backend_url" {
  description = "ECR URL for backend Docker image"
  value       = aws_ecr_repository.backend.repository_url
}

output "ecr_frontend_url" {
  description = "ECR URL for frontend Docker image"
  value       = aws_ecr_repository.frontend.repository_url
}
