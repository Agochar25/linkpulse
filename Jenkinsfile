pipeline {
    agent any

    environment {
        AWS_REGION      = 'us-east-1'
        PROJECT_NAME    = 'linkpulse'
        AWS_ACCOUNT_ID  = sh(script: 'aws sts get-caller-identity --query Account --output text', returnStdout: true).trim()
        ECR_BACKEND     = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${PROJECT_NAME}-backend"
        ECR_FRONTEND    = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${PROJECT_NAME}-frontend"
        IMAGE_TAG       = "${BUILD_NUMBER}-${GIT_COMMIT[0..6]}"
        KUBECONFIG      = '/var/lib/jenkins/.kube/config'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 30, unit: 'MINUTES')
        timestamps()
    }

    stages {

        // ── Stage 1: Checkout ─────────────────────────────────────────────
        stage('Checkout') {
            steps {
                echo '=== Pulling latest code from GitHub ==='
                checkout scm
                sh 'echo "Branch: ${GIT_BRANCH} | Commit: ${GIT_COMMIT}"'
            }
        }

        // ── Stage 2: Test ─────────────────────────────────────────────────
        stage('Test') {
            steps {
                echo '=== Running backend unit tests ==='
                dir('backend') {
                    sh 'npm ci'
                    sh 'npm test'
                }
                echo '=== All tests passed ==='
            }
        }

        // ── Stage 3: Docker Build & Push to ECR ───────────────────────────
        stage('Docker Build & Push') {
            steps {
                echo '=== Logging into AWS ECR ==='
                sh """
                    aws ecr get-login-password --region ${AWS_REGION} | \
                    docker login --username AWS --password-stdin \
                    ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com
                """

                echo '=== Building backend Docker image ==='
                sh """
                    docker build -t ${ECR_BACKEND}:${IMAGE_TAG} \
                                 -t ${ECR_BACKEND}:latest \
                                 ./backend
                """

                echo '=== Building frontend Docker image ==='
                sh """
                    docker build \
                        --build-arg REACT_APP_API_URL=http://\$(kubectl get ingress linkpulse-ingress \
                            -o jsonpath='{.status.loadBalancer.ingress[0].hostname}' 2>/dev/null || echo 'pending') \
                        -t ${ECR_FRONTEND}:${IMAGE_TAG} \
                        -t ${ECR_FRONTEND}:latest \
                        ./frontend
                """

                echo '=== Pushing images to ECR ==='
                sh "docker push ${ECR_BACKEND}:${IMAGE_TAG}"
                sh "docker push ${ECR_BACKEND}:latest"
                sh "docker push ${ECR_FRONTEND}:${IMAGE_TAG}"
                sh "docker push ${ECR_FRONTEND}:latest"

                echo '=== Cleaning up local Docker images ==='
                sh "docker rmi ${ECR_BACKEND}:${IMAGE_TAG} ${ECR_FRONTEND}:${IMAGE_TAG} || true"
            }
        }

        // ── Stage 4: Terraform — Provision AWS Infrastructure ─────────────
        stage('Terraform Apply') {
            steps {
                echo '=== Provisioning AWS infrastructure with Terraform ==='
                dir('terraform') {
                    sh 'terraform init -input=false'
                    sh 'terraform validate'
                    sh 'terraform plan -input=false -out=tfplan'
                    sh 'terraform apply -input=false -auto-approve tfplan'

                    echo '=== Updating kubeconfig for EKS ==='
                    sh """
                        aws eks update-kubeconfig \
                            --region ${AWS_REGION} \
                            --name ${PROJECT_NAME} \
                            --kubeconfig ${KUBECONFIG}
                    """
                }
            }
        }

        // ── Stage 5: Kubernetes Deploy ────────────────────────────────────
        stage('Kubernetes Deploy') {
            steps {
                echo '=== Deploying to AWS EKS ==='

                // Inject real image tags into manifests
                sh """
                    sed -i 's|BACKEND_IMAGE_PLACEHOLDER|${ECR_BACKEND}:${IMAGE_TAG}|g' k8s/deployment.yaml
                    sed -i 's|FRONTEND_IMAGE_PLACEHOLDER|${ECR_FRONTEND}:${IMAGE_TAG}|g' k8s/deployment.yaml
                """

                // Create/update Kubernetes secrets from Jenkins credentials
                withCredentials([
                    string(credentialsId: 'db-host',     variable: 'DB_HOST'),
                    string(credentialsId: 'db-user',     variable: 'DB_USER'),
                    string(credentialsId: 'db-password', variable: 'DB_PASSWORD'),
                    string(credentialsId: 'redis-host',  variable: 'REDIS_HOST'),
                    string(credentialsId: 'base-url',    variable: 'BASE_URL'),
                ]) {
                    sh """
                        kubectl create secret generic linkpulse-secrets \
                            --from-literal=db-host=${DB_HOST} \
                            --from-literal=db-user=${DB_USER} \
                            --from-literal=db-password=${DB_PASSWORD} \
                            --from-literal=redis-host=${REDIS_HOST} \
                            --from-literal=base-url=${BASE_URL} \
                            --dry-run=client -o yaml | kubectl apply -f -
                    """
                }

                // Apply all Kubernetes manifests
                sh 'kubectl apply -f k8s/deployment.yaml'
                sh 'kubectl apply -f k8s/service.yaml'
                sh 'kubectl apply -f k8s/ingress.yaml'
                sh 'kubectl apply -f k8s/hpa.yaml'

                echo '=== Waiting for rollout to complete ==='
                sh 'kubectl rollout status deployment/linkpulse-backend  --timeout=120s'
                sh 'kubectl rollout status deployment/linkpulse-frontend --timeout=120s'

                echo '=== Current pod status ==='
                sh 'kubectl get pods -o wide'
            }
        }

        // ── Stage 6: Health Check ─────────────────────────────────────────
        stage('Health Check') {
            steps {
                echo '=== Running post-deploy health check ==='
                script {
                    def alb = sh(
                        script: "kubectl get ingress linkpulse-ingress -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'",
                        returnStdout: true
                    ).trim()

                    if (alb) {
                        echo "ALB URL: http://${alb}"
                        // Wait a moment for ALB to propagate
                        sleep(15)
                        def status = sh(
                            script: "curl -s -o /dev/null -w '%{http_code}' http://${alb}/health || echo '000'",
                            returnStdout: true
                        ).trim()
                        echo "Health check HTTP status: ${status}"
                        if (status != '200') {
                            echo "WARNING: Health check returned ${status}. ALB may still be warming up."
                        } else {
                            echo "SUCCESS: LinkPulse is live at http://${alb}"
                        }
                    } else {
                        echo 'WARNING: ALB not yet assigned. Check ingress status manually.'
                    }
                }
            }
        }
    }

    post {
        success {
            echo """
            ╔══════════════════════════════════════════════╗
            ║   LinkPulse deployed successfully!           ║
            ║   Build #${BUILD_NUMBER} is live on AWS EKS  ║
            ╚══════════════════════════════════════════════╝
            """
        }
        failure {
            echo "Pipeline failed at stage. Check logs above."
            // Rollback on failure
            sh 'kubectl rollout undo deployment/linkpulse-backend  || true'
            sh 'kubectl rollout undo deployment/linkpulse-frontend || true'
            echo 'Rolled back to previous deployment.'
        }
        always {
            // Clean workspace
            cleanWs()
        }
    }
}
