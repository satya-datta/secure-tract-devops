pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '15'))
  }

  environment {
    IMAGE_TAG        = "${env.BUILD_NUMBER}"
    BACKEND_IMAGE    = "securetrack-backend"
    FRONTEND_IMAGE   = "securetrack-frontend"
    DOCKERHUB_USER   = "satyadatta"
    BACKEND_REPO     = "satyadatta/securetrack-backend"
    FRONTEND_REPO    = "satyadatta/securetrack-frontend"
    REPORTS_DIR      = "security-reports"
  }

  stages {
    stage('GitHub Checkout') {
      steps {
        checkout scm
        sh '''
          mkdir -p "${REPORTS_DIR}"
          git log -1 --oneline
          echo "Branch: ${GIT_BRANCH:-local} | Commit: ${GIT_COMMIT:-unknown}"
        '''
      }
    }

    stage('Backend Install & Tests') {
      steps {
        sh '''
          docker run --rm --user 1000:1000 -e HOME=/tmp \
            --volumes-from securetrack-jenkins \
            -w "${WORKSPACE}/backend" \
            node:22-alpine \
            sh -c "npm ci && npx prisma generate && npm run test:ci"
        '''
      }
      post {
        always {
          junit allowEmptyResults: false, testResults: 'backend/reports/junit.xml'
        }
      }
    }

    stage('Frontend Install, Tests & Build') {
      steps {
        sh '''
          docker run --rm --user 1000:1000 -e HOME=/tmp \
            --volumes-from securetrack-jenkins \
            -w "${WORKSPACE}/frontend" \
            node:22-alpine \
            sh -c "npm ci && npm run test:ci && npm run build"
        '''
      }
      post {
        always {
          junit allowEmptyResults: false, testResults: 'frontend/reports/junit.xml'
        }
      }
    }

    stage('Security Audit (Baseline)') {
      steps {
        sh '''
          docker run --rm --user 1000:1000 -e HOME=/tmp --volumes-from securetrack-jenkins -w "${WORKSPACE}/backend" node:22-alpine \
            sh -c "npm audit --omit=dev --json > npm-audit-backend.json || true"
          docker run --rm --user 1000:1000 -e HOME=/tmp --volumes-from securetrack-jenkins -w "${WORKSPACE}/frontend" node:22-alpine \
            sh -c "npm audit --omit=dev --json > npm-audit-frontend.json || true"
          cp backend/npm-audit-backend.json "${REPORTS_DIR}/"
          cp frontend/npm-audit-frontend.json "${REPORTS_DIR}/"
        '''
      }
    }

    stage('Docker Image Build') {
      steps {
        sh '''
          docker build --target production -t "${BACKEND_IMAGE}:${IMAGE_TAG}" ./backend
          docker build --target production -t "${FRONTEND_IMAGE}:${IMAGE_TAG}" ./frontend
          docker tag "${BACKEND_IMAGE}:${IMAGE_TAG}" "${BACKEND_IMAGE}:latest"
          docker tag "${FRONTEND_IMAGE}:${IMAGE_TAG}" "${FRONTEND_IMAGE}:latest"
          docker tag "${BACKEND_IMAGE}:${IMAGE_TAG}" "${BACKEND_REPO}:${IMAGE_TAG}"
          docker tag "${FRONTEND_IMAGE}:${IMAGE_TAG}" "${FRONTEND_REPO}:${IMAGE_TAG}"
          docker tag "${BACKEND_IMAGE}:latest" "${BACKEND_REPO}:latest"
          docker tag "${FRONTEND_IMAGE}:latest" "${FRONTEND_REPO}:latest"
        '''
      }
    }

    stage('Push to Docker Hub') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
          sh '''
            echo "${DH_PASS}" | docker login -u "${DH_USER}" --password-stdin
            for i in 1 2 3; do docker push "${BACKEND_REPO}:${IMAGE_TAG}" && break || sleep 15; done
            for i in 1 2 3; do docker push "${FRONTEND_REPO}:${IMAGE_TAG}" && break || sleep 15; done
            for i in 1 2 3; do docker push "${BACKEND_REPO}:latest" && break || sleep 15; done
            for i in 1 2 3; do docker push "${FRONTEND_REPO}:latest" && break || sleep 15; done
            docker logout
          '''
        }
      }
    }

    stage('Deploy Verification') {
      steps {
        withCredentials([
          string(credentialsId: 'securetrack-jwt-secret', variable: 'CI_JWT_SECRET'),
          string(credentialsId: 'securetrack-db-url', variable: 'CI_DATABASE_URL')
        ]) {
          sh '''
            echo "Verified deployment credentials and built production images:"
            docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}" | grep securetrack || true
          '''
        }
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'security-reports/*,backend/reports/*,frontend/reports/*', allowEmptyArchive: true
      cleanWs(cleanWhenNotBuilt: false, deleteDirs: true, disableDeferredWipeout: true, notFailBuild: true)
    }
    success {
      echo "SecureTrack CI/CD pipeline #${env.BUILD_NUMBER} succeeded."
    }
    failure {
      echo "SecureTrack CI/CD pipeline #${env.BUILD_NUMBER} failed. Inspect test or security reports."
    }
  }
}
