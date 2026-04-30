pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                echo '=== Stage 1: Pulling code from GitHub ==='
                checkout scm
                sh 'echo "Commit: ${GIT_COMMIT}"'
                echo 'Code pulled from GitHub successfully!'
            }
        }

        stage('Docker Build') {
            steps {
                echo '=== Stage 2: Building Docker Images ==='
                sh 'docker build -t linkpulse-backend:latest ./backend'
                sh 'docker build -t linkpulse-frontend:latest ./frontend'
                echo 'Docker images built successfully!'
            }
        }

        stage('Terraform Validate') {
            steps {
                echo '=== Stage 3: Validating Terraform ==='
                dir('terraform') {
                    sh 'terraform init'
                    sh 'terraform validate'
                }
                echo 'Terraform configuration is valid!'
            }
        }

        stage('Deploy Ready') {
            steps {
                echo '=== Stage 4: LinkPulse Ready to Deploy! ==='
                echo 'GitHub pulled + Docker built + Terraform validated!'
                echo 'Run deploy.ps1 to deploy to AWS EKS!'
            }
        }
    }

    post {
        success {
            echo '''
            ================================
            LinkPulse Pipeline PASSED!
            All stages completed!
            ================================
            '''
        }
        failure {
            echo 'Pipeline failed! Check logs.'
        }
    }
}