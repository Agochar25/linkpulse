pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                echo '=== Stage 1: Pulling code from GitHub ==='
                checkout scm
                echo 'Code pulled successfully!'
            }
        }

        stage('Test') {
            steps {
                echo '=== Stage 2: Running Tests ==='
                dir('backend') {
                    sh 'npm install && npm test'
                }
                echo 'All tests passed!'
            }
        }

        stage('Docker Build') {
            steps {
                echo '=== Stage 3: Building Docker Images ==='
                sh 'docker build -t linkpulse-backend:latest ./backend'
                sh 'docker build -t linkpulse-frontend:latest ./frontend'
                echo 'Docker images built successfully!'
            }
        }

        stage('Terraform Validate') {
            steps {
                echo '=== Stage 4: Validating Terraform ==='
                dir('terraform') {
                    sh 'terraform init'
                    sh 'terraform validate'
                }
                echo 'Terraform is valid!'
            }
        }

        stage('Deploy Ready') {
            steps {
                echo '=== Stage 5: LinkPulse Ready! ==='
                echo 'All stages passed!'
                echo 'Run deploy.ps1 to deploy to AWS EKS!'
            }
        }
    }

    post {
        success {
            echo '''
            ================================
            LinkPulse Pipeline PASSED!
            All 5 stages completed!
            ================================
            '''
        }
        failure {
            echo 'Pipeline failed! Check logs.'
        }
    }
}