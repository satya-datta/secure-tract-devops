# SecureTrack Git & Collaborative Workflow (CO1)

## Branching Strategy

- **`main`**: Production-ready branch. Protected; receives changes only via reviewed merges from `develop` or hotfix branches after passing Jenkins CI/CD gates.
- **`develop`**: Integration branch for completed features across phases.
- **`feature/<topic>`**: Short-lived feature branches created from `develop` (e.g., `feature/auth-rbac`, `feature/jenkins-pipeline`).
- **`fix/<issue>`**: Bugfix branches created from `develop` or `main`.

## Standard Collaborative Workflow

```bash
# 1. Sync latest develop branch
git checkout develop
git pull origin develop

# 2. Create a feature branch
git checkout -b feature/student-search-filter

# 3. Stage, inspect, and commit changes
git status
git add .
git commit -m "feat(students): add department and status search filters"

# 4. Push branch and open a Pull Request to develop
git push -u origin feature/student-search-filter
```

## Connecting to GitHub & Jenkins

1. Create a GitHub repository (e.g. `SecureTrack-DevSecOps`).
2. Add the remote and push branches:
   ```bash
   git remote add origin https://github.com/<your-username>/SecureTrack-DevSecOps.git
   git push -u origin main
   git push -u origin develop
   ```
3. In Jenkins (`http://localhost:8080`), create a **Pipeline** or **Multibranch Pipeline** job pointing to your GitHub repository URL and set Script Path to `Jenkinsfile`.
4. Add a GitHub webhook (`http://<your-jenkins-host>/github-webhook/`) for automatic CI triggers on push and pull requests.

