pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                echo '=== Stage 1: Pulling code from GitHub ==='
                checkout scm
                sh 'echo "Commit: ${GIT_COMMIT}"'
                sh 'ls -la'
                echo 'Code pulled from GitHub successfully!'
            }
        }

        stage('Verify Files') {
            steps {
                echo '=== Stage 2: Verifying Project Files ==='
                sh 'ls backend/'
                sh 'ls frontend/'
                sh 'ls k8s/'
                sh 'ls terraform/'
                echo 'All project files verified!'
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
                echo '=== Stage 4: LinkPulse Ready! ==='
                echo 'GitHub Code Pulled!'
                echo 'Project Files Verified!'
                echo 'Terraform Validated!'
                echo 'Ready to deploy to AWS EKS!'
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
            echo 'Pipeline failed!'
        }
    }
}