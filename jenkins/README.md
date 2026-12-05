# Jenkins Dockerized CI/CD Setup (CO2)

## 1. Start Jenkins via Docker Compose Profile

Jenkins is configured under the optional `ci` Compose profile so it does not consume RAM unless needed:

```powershell
docker compose --profile ci up --build -d jenkins
```

Open **http://localhost:8080** and sign in with `JENKINS_ADMIN_USER` and `JENKINS_ADMIN_PASSWORD` from `.env`.

## 2. Configure Jenkins Credentials

In **Manage Jenkins → Credentials → System → Global credentials**, add:

| Credential ID | Kind | Purpose |
|---|---|---|
| `securetrack-jwt-secret` | Secret text | JWT signing secret for staging deployment checks |
| `securetrack-db-url` | Secret text | PostgreSQL connection string for deployment |
| `github-credentials` | Username with password (PAT) | GitHub checkout & status updates (for private repos) |
| `sonarqube-token` | Secret text | SonarQube analysis token (used in Phase 4) |

## 3. Connect Repository to Jenkins

1. Click **New Item** → Enter `SecureTrack-DevSecOps` → Choose **Pipeline** (or **Multibranch Pipeline**).
2. Under **Pipeline**:
   - **Definition:** Pipeline script from SCM
   - **SCM:** Git
   - **Repository URL:** Your GitHub repo URL (or `/workspace-repo` for local offline testing inside the container)
   - **Branch Specifier:** `*/main` (or `*/develop`)
   - **Script Path:** `Jenkinsfile`
3. Click **Save** and **Build Now**.

