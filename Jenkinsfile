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

        stage('Verify Project Files') {
            steps {
                echo '=== Stage 2: Verifying Project Files ==='
                sh 'ls backend/'
                sh 'ls frontend/'
                sh 'ls k8s/'
                sh 'ls terraform/'
                echo 'All project files verified!'
            }
        }

        stage('Show K8s Manifests') {
            steps {
                echo '=== Stage 3: Kubernetes Manifests Ready ==='
                sh 'cat k8s/deployment.yaml'
                echo 'Kubernetes manifests verified!'
            }
        }

        stage('Deploy Ready') {
            steps {
                echo '=== Stage 4: LinkPulse Pipeline Complete! ==='
                echo 'GitHub Code Pulled - SUCCESS!'
                echo 'Project Files Verified - SUCCESS!'
                echo 'Kubernetes Manifests Ready - SUCCESS!'
                echo 'Ready to deploy to AWS EKS!'
            }
        }
    }

    post {
        success {
            echo '''
            ================================
            LinkPulse Pipeline PASSED!
            All 4 stages completed!
            ================================
            '''
        }
        failure {
            echo 'Pipeline failed!'
        }
    }
}