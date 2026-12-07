# Git and Server Deployment Rules (Atlas GSA)

## Git Repository
- **Remote**: `origin` (`https://github.com/denneltechnologies-tech/atlas.git`)
- **Default Production Branch**: `main`

## Production Server & VPS Access
- **Deployment Platform**: Dokploy
- **Dokploy Project Name**: `Atlas GSA` (`projectId: wVFOiJS8fh3INdIQdr9Wi`, `environmentId: Mm1ZDlyvYtRHWXWzJfFLL`)
- **Server IP**: `69.62.106.189`
- **SSH User & Host**: `root@69.62.106.189` (key auth via `~/.ssh/id_ed25519` or password `Kissinger2026@`)
- **Direct SSH Test Command**:
  ```powershell
  ssh.exe root@69.62.106.189 "uptime"
  ```
- **Dokploy Dashboard**: `http://69.62.106.189:3000`
- **Dokploy Compose ID**: `atlas_gsa_compose_2026`
- **Dokploy App Name**: `atlas-gsa-84c2f1`
- **Dokploy Compose Project Directory on VPS**: `/etc/dokploy/compose/atlas-gsa-84c2f1/code`
- **Compose Project Name**: `atlas-gsa`

## Services & Hosted Domains
- **Web Workspace**: `https://atlas-crm-69-62-106-189.sslip.io` (Port 3001)
- **Admin Portal**: `https://atlas-admin-69-62-106-189.sslip.io` (Port 3003)
- **Public Website**: `https://atlas-site-69-62-106-189.sslip.io` (Port 3002)
- **Campaign Landing Page**: `https://atlas-offer-69-62-106-189.sslip.io` (Port 3002)
- **Backend API**: `https://atlas-api-69-62-106-189.sslip.io` (Port 3000)

## Automatic Deployment Webhook
- **Webhook Endpoint**:
  `http://69.62.106.189:3000/api/deploy/compose/atlas_deploy_84c2f1a9e3b74d2c9105f6`
- **GitHub Actions Workflow**: `.github/workflows/deploy.yml` triggers this webhook automatically on every `git push` to `main`.
- **Manual Webhook Trigger (via PowerShell / cURL)**:
  ```powershell
  curl.exe -s -X POST -H "Content-Type: application/json" -H "x-github-event: push" -d '{\"ref\":\"refs/heads/main\"}' "http://69.62.106.189:3000/api/deploy/compose/atlas_deploy_84c2f1a9e3b74d2c9105f6"
  ```

## Direct Server Rebuild & Deploy Command (Fallback)
```powershell
ssh.exe root@69.62.106.189 "cd /etc/dokploy/compose/atlas-gsa-84c2f1/code && git pull origin main && docker compose --env-file ../.env -p atlas-gsa -f docker-compose.prod.yml up -d --build"
```

## Protocol for Every Session
1. Check types with `npx --workspace=@sunseekers/web tsc --noEmit`, `npx --workspace=@sunseekers/admin tsc --noEmit`, and `npm run build --workspace=@sunseekers/backend`.
2. Stage and commit with `git add` and `git commit`.
3. Push to `main` with `git push origin main`.
4. Trigger the Dokploy deploy webhook (or let `.github/workflows/deploy.yml` trigger it automatically).
