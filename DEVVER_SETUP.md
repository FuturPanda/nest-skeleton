# Devver Deployment Setup for skeleton_nestjs

This NestJS project is now configured for deployment with Devver!

## 🚀 Quick Start

### 1. Prerequisites

Make sure the Devver server is running:
```bash
cd /Users/user/Developer/master-esgi/devver/rd-test
docker-compose up -d

# Verify it's running
curl http://localhost:3333/health
# Should return: {"status":"ok"}
```

### 2. Configuration

The `devver.config.json` file has been created with the following settings:

```json
{
  "project": "skeleton-nestjs",
  "runtime": "node",
  "buildCommand": "npm run build",
  "startCommand": "npm run start:prod"
}
```

**Important:** Update the `repository` field with your git remote URL:
```bash
# Get your git remote URL
git remote -v

# Edit devver.config.json and add:
"repository": "https://github.com/yourusername/skeleton_nestjs.git"
```

### 3. Setup Project on Server (First Time Only)

```bash
# From the skeleton_nestjs directory
cd /Users/user/Developer/skeleton_nestjs

# Setup the project (clones repo to server)
bun run /Users/user/Developer/master-esgi/devver/rd-test/packages/cli/src/index.ts setup
```

This will:
- Clone your repository to the Devver server
- Create the project directory structure

### 4. Deploy Your First Branch

```bash
# Deploy current branch
bun run /Users/user/Developer/master-esgi/devver/rd-test/packages/cli/src/index.ts deploy

# Or deploy a specific branch
bun run /Users/user/Developer/master-esgi/devver/rd-test/packages/cli/src/index.ts deploy --branch=main
```

The deployment will:
1. Calculate git diff (only changed files)
2. Upload files to server
3. Run `npm install`
4. Run `npm run build` (TypeScript compilation)
5. Start with PM2: `npm run start:prod`
6. Configure nginx reverse proxy

### 5. Access Your Deployed App

Your app will be available at:
```
http://main.skeleton-nestjs.localhost (if on main branch)
http://your-branch.skeleton-nestjs.localhost (for other branches)
```

**API endpoints:**
- Swagger docs: `http://main.skeleton-nestjs.localhost/api/doc`
- Health check: `http://main.skeleton-nestjs.localhost/api/v1/health`

### 6. Check Deployment Status

```bash
bun run /Users/user/Developer/master-esgi/devver/rd-test/packages/cli/src/index.ts status
```

## 📝 Common Commands

Create an alias for convenience:
```bash
# Add to your ~/.zshrc or ~/.bashrc
alias dvr="bun run /Users/user/Developer/master-esgi/devver/rd-test/packages/cli/src/index.ts"

# Then you can use:
dvr deploy
dvr status
```

## 🔧 How It Works

### Environment Variables

Devver automatically sets the `PORT` environment variable for your app. Your NestJS app already reads it correctly:

```typescript
// src/main.ts
const configService = app.get(ConfigService<EnvironmentVariables, true>);
return app.listen(configService.get('PORT')); // ✅ Already configured!
```

### Build Process

1. **First Deployment:**
   - Uploads all files
   - Runs `npm install`
   - Runs `npm run build` (compiles TypeScript)
   - Starts app with PM2 on unique port (e.g., 4123)
   - Configures nginx: `main.skeleton-nestjs.localhost → :4123`

2. **Subsequent Deployments:**
   - Finds closest deployed branch
   - Uploads only changed files
   - Skips `npm install` if package.json unchanged
   - Runs build (fast incremental)
   - Hot restarts PM2 process (~500ms)
   - Updates nginx config if needed

3. **Performance:**
   - First deploy: ~30-60 seconds
   - Code changes: ~5-10 seconds
   - Dependency changes: ~20-30 seconds

## 🐛 Troubleshooting

### MongoDB Connection

Your app uses MongoDB. Make sure your `.env` file has:
```env
MONGODB_URI=mongodb://your-host:27017/skeleton
```

Or configure it in `devver.config.json`:
```json
{
  "env": {
    "MONGODB_URI": "mongodb://localhost:27017/skeleton",
    "NODE_ENV": "production"
  }
}
```

### Check Server Logs

```bash
# View Devver server logs
docker logs -f devver-server

# View your app logs via PM2 (inside container)
docker exec devver-server pm2 logs skeleton-nestjs-main
```

### Port Allocation

Each branch gets a deterministic port based on hash:
- `main` branch: always same port (e.g., 4123)
- `dev` branch: different port (e.g., 7890)
- `feature-x` branch: different port (e.g., 5678)

Ports range: 4000-14000

## 🎯 Next Steps

1. ✅ Update `repository` in `devver.config.json`
2. ✅ Run `dvr setup` to initialize project on server
3. ✅ Run `dvr deploy` to deploy your first branch
4. ✅ Test your API at `http://main.skeleton-nestjs.localhost/api/doc`
5. ✅ Create feature branches and deploy them instantly!

---

**Built with ❤️ using Devver - Ultra-fast deployment system**
