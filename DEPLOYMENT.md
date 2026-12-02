# Deployment Guide

> **Before deploying**: Make sure you understand the [Build Process & dist/ Folder Management](./BUILD_PROCESS.md). The `/dist` folder is **generated** and must never be edited manually!

## Automatic Deployment

This project is automatically deployed to Cloudflare Pages using GitHub Actions workflows.

### Workflows

#### 1. **Deploy to Cloudflare Pages** (`deploy.yml`)
- **Trigger**: Push to `main` branch or manual workflow dispatch
- **What it does**:
  1. Checks out the latest code
  2. Sets up Node.js (v22)
  3. Installs dependencies (`npm ci`)
  4. Builds the site (`npm run build`)
  5. Validates Cloudflare credentials
  6. Deploys to Cloudflare Pages

**To deploy**: Simply push to the `main` branch
```bash
git push origin main
```

Manual trigger via GitHub UI: Go to Actions → "Deploy to Cloudflare Pages" → "Run workflow"

#### 2. **Publish Scheduled Blog Posts** (`publish-blog.yml`)
- **Trigger**: Every Wednesday at 06:17 and 07:17 UTC (08:17 and 09:17 Zagreb time)
- **Manual trigger**: Yes
- **What it does**:
  1. Checks if any blog posts are scheduled for publishing
  2. Builds the site
  3. Deploys to Cloudflare Pages

This workflow automatically publishes blog posts that have `publishDate` set for the current day.

## Local Deployment (Alternative)

### Prerequisites
- Node.js 22+
- npm installed
- Cloudflare API token with Pages permissions
- Cloudflare Account ID

### Setup

1. Create a Cloudflare API token:
   - Go to [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens)
   - Create a token with "Pages" permissions

2. Set environment variables:
   ```bash
   # Windows (PowerShell)
   $env:CLOUDFLARE_API_TOKEN = "your-token-here"
   $env:CLOUDFLARE_ACCOUNT_ID = "your-account-id"

   # Windows (CMD)
   set CLOUDFLARE_API_TOKEN=your-token-here
   set CLOUDFLARE_ACCOUNT_ID=your-account-id

   # Linux/macOS
   export CLOUDFLARE_API_TOKEN="your-token-here"
   export CLOUDFLARE_ACCOUNT_ID="your-account-id"
   ```

3. Deploy:
   ```bash
   npm run deploy
   ```

## GitHub Secrets Required

The following secrets must be configured in the GitHub repository settings:

| Secret | Description |
|--------|-------------|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token with Pages permissions |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare Account ID |

To add secrets:
1. Go to GitHub repository Settings
2. Navigate to "Secrets and variables" → "Actions"
3. Click "New repository secret"
4. Add the secrets above

## Project Configuration

- **Cloudflare Pages Project**: `zrina-app-web`
- **Build Command**: `npm run build`
- **Build Output Directory**: `dist`
- **GitHub Repository**: `zrina1980-superuser/zrina-web`

## Build Script

The `npm run build` command runs:
1. `scripts/build.js` - Homepage and project pages
2. `scripts/build-app-entry-pages.js` - App entry pages
3. `scripts/build-project-share-cards.js` - Project share cards
4. `scripts/build-share-metadata.js` - Metadata for sharing
5. `scripts/build-blog.js` - Blog index and articles
6. `scripts/build-qr.js` - QR codes
7. `scripts/build-dist.js` - Final distribution

> **IMPORTANT**: This generates the `/dist` folder which is then deployed to production. Never edit files in `/dist` directly! See [BUILD_PROCESS.md](./BUILD_PROCESS.md) for detailed explanation.

**Always run this locally before pushing:**
```bash
npm run build
# Then verify dist/ folder contains your changes
# Then commit and push
```

## Blog Publishing

Blog posts are published automatically on Wednesdays. To publish a post:

1. Create a new post in the `posts` array in `scripts/build-blog.js`
2. Set the `publishDate` to the current or future date
3. The post will automatically appear in the blog archive on the specified date

## Deployment Status

Check deployment status:
- GitHub Actions: Go to "Actions" tab in the repository
- Cloudflare Pages: Go to [Cloudflare Dashboard](https://dash.cloudflare.com) → Pages → zrina-app-web

## Troubleshooting

### Deployment fails with "Cloudflare credentials not found"
- Ensure `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets are set in GitHub
- Check that the token has "Pages" permissions
- Try regenerating the token

### Build fails
- Check the GitHub Actions logs for specific errors
- Ensure all dependencies are installed: `npm ci`
- Verify Node.js version matches (22+)

### Site doesn't update after push
- Wait for the GitHub Actions workflow to complete (usually < 2 minutes)
- Check the "Actions" tab to see if the workflow ran successfully
- Clear browser cache (Ctrl+Shift+Delete) or use Incognito mode

## Manual Commands

```bash
# Build only
npm run build

# Deploy only (requires environment variables)
npm run deploy

# Full build and deploy
npm run build && npx wrangler pages deploy dist --project-name zrina-app-web --branch main
```

## References

- [Cloudflare Pages Documentation](https://developers.cloudflare.com/pages/)
- [Wrangler CLI Documentation](https://developers.cloudflare.com/workers/cli-wrangler/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
