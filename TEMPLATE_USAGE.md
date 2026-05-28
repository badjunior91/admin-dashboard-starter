# Reusing This Admin Starter

This repo can be used as a starter for a new login/dashboard/admin project.

## Create a New Project From This Point

Use the stable starter tag:

```bash
git clone <this-repo-url> new-project-name
cd new-project-name
git checkout starter-dashboard-base
npm install
cp .env.example .env
npm run dev:sqlite
```

If you want the new project to have its own git history:

```bash
rm -rf .git
git init
git add .
git commit -m "Initial admin dashboard starter"
```

## Continue as a Normal Project

After creating the new project, update these first:

- `package.json` name
- `.env` database and JWT values
- app name and visible labels
- routes/categories for the new business case

## Use Under `/admin`

For a website where the admin app lives at:

```text
domain.gr/admin
```

configure the hosting/web server to serve this app under `/admin`. The frontend can also be adjusted later with a Vite base path if the deployment needs built assets to resolve from `/admin/`.

## Restore This Starter Later

To return to this saved base:

```bash
git checkout starter-dashboard-base
```

Or create a new branch from it:

```bash
git checkout -b new-admin-project starter-dashboard-base
```
