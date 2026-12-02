# Build Process & dist/ Folder Management

## ⚠️ CRITICAL: Generated Files - NEVER Edit dist/ Directly!

The `/dist` folder is **completely generated** by build scripts. Any manual edits to files in `/dist` will be **lost and overwritten** the next time `npm run build` runs.

```
❌ WRONG: Editing dist/index.html manually
❌ WRONG: Editing dist/style.css manually  
❌ WRONG: Trying to fix dist/ bugs directly

✅ RIGHT: Identify source file → Edit source → Run npm run build
```

---

## How the Build System Works

### Source Files vs Generated Files

| Location | Type | Editable? | Purpose |
|----------|------|-----------|---------|
| `src/index.html` | Source | ✅ Yes | Homepage template (not used in build) |
| `src/index-en.html` | Source | ✅ Yes | English homepage template (not used in build) |
| `scripts/build-home.js` | Source | ✅ Yes | **Generates** dist/index.html & dist/en/index.html |
| `dist/index.html` | Generated | ❌ **NO!** | Output from build-home.js |
| `dist/en/index.html` | Generated | ❌ **NO!** | Output from build-home.js |
| `site.css` | Source | ✅ Yes | Main stylesheet (included in build) |
| `site.js` | Source | ✅ Yes | Main JavaScript (included in build) |

### Build Pipeline Flow

```
npm run build
    ↓
runs "scripts/build.js"
    ↓
Calls build-home.js → Generates dist/index.html and dist/en/index.html
Calls build-app-entry-pages.js → Generates dist/app/*/index.html
Calls build-project-share-cards.js → Generates share card metadata
Calls build-share-metadata.js → Generates share metadata
Calls build-blog.js → Generates dist/blog/*/index.html
Calls build-qr.js → Generates QR codes
Calls build-dist.js → Final processing
    ↓
Complete dist/ folder is ready
    ↓
GitHub Actions uploads dist/ to Cloudflare Pages
```

---

## Critical Build Scripts

### 1. **build-home.js** - Homepage Generation
**File**: `scripts/build-home.js`

Generates the complete homepage HTML from JavaScript objects:

```javascript
// Theme toggle, navbar, content all defined here
// Output: dist/index.html and dist/en/index.html

function topbar() {
  // Desktop theme toggle with SVG icons
  // Mobile theme toggle with text label
  // Returns HTML string
}

function head() {
  // Metadata, styles, scripts
}

fs.writeFileSync('dist/index.html', '<html>...</html>');
fs.writeFileSync('dist/en/index.html', '<html>...</html>');
```

**When to edit**: 
- Adding theme toggle? Edit `topbar()` function
- Changing navbar? Edit `topbar()` or relevant helper
- Updating hero text? Edit `copy.hr` or `copy.en` objects

**NOT dist/index.html!**

### 2. **build-app-entry-pages.js** - App Pages
**File**: `scripts/build-app-entry-pages.js`

Generates HTML for apps in `/app/*` folder.

### 3. **build-blog.js** - Blog Pages  
**File**: `scripts/build-blog.js`

Generates blog index and individual blog post pages.

---

## The Theme Toggle Example (Recent Issue)

### What Happened

**Problem**: Theme toggle wasn't visible on production (zrina.app)

**Wrong Approach** (what could have caused more issues):
```bash
❌ Edit dist/index.html manually to add <button class="theme-toggle">
❌ Push changes
❌ Next time someone runs npm run build, changes are lost
```

**Correct Approach**:
```bash
✅ Edit scripts/build-home.js → topbar() function
✅ Add theme toggle button generation to topbar() 
✅ Run: npm run build
✅ Verify: dist/index.html now contains theme toggle
✅ Commit: build-home.js changes
✅ Push: Triggers GitHub Actions
✅ GitHub Actions runs npm run build → regenerates dist/
✅ Cloudflare deploys dist/
```

**Root Cause**: `build-home.js` topbar() wasn't generating theme toggle HTML
**Solution**: Updated topbar() to generate desktop and mobile theme toggles
**Files Changed**: Only `scripts/build-home.js`
**NOT**: dist/index.html (it's auto-generated!)

---

## Build & Deploy Workflow

### Local Development

```bash
# 1. Make changes to source files
# (edit site.css, site.js, scripts/build-home.js, etc.)

# 2. Build locally to verify changes
npm run build

# 3. Inspect generated files in dist/
# Check dist/index.html to see your changes
# Test locally: open dist/index.html in browser

# 4. If good, commit and push
git add .
git commit -m "Description of changes"
git push origin main
```

### Production Deployment (Automatic)

```
You push to main
    ↓
GitHub Actions triggered
    ↓
GitHub Actions runs: npm run build
    ↓
GitHub Actions runs: wrangler pages deploy dist/
    ↓
Cloudflare Pages receives dist/ folder
    ↓
Site updated at https://zrina.app/
```

**Important**: GitHub Actions **always** runs `npm run build` before deploying!

---

## Common Build Issues & Solutions

### Issue: Changes don't appear on production

**Symptoms**:
- You edited `site.css` or `scripts/build-home.js` locally
- Pushed to GitHub
- Production site doesn't show changes

**Solution**:
1. Run `npm run build` locally to verify dist/ updated
2. Check dist/ folder was modified
3. If dist/ wasn't modified, the build failed
4. Run `npm run build` again and check console for errors
5. Fix the error in source files
6. Commit and push again

### Issue: Accidental manual edit to dist/

**Symptoms**:
- You edited `dist/index.html` manually
- Next time `npm run build` runs, your changes are gone

**Solution**:
1. Don't edit dist/ files manually!
2. Find the source file (usually in `scripts/build-*.js`)
3. Make your change there
4. Run `npm run build`

### Issue: dist/ folder doesn't match source

**Symptoms**:
- You modified `site.css` but it's not in `dist/style.css`
- You changed `scripts/build-home.js` but dist/index.html is unchanged

**Possible causes**:
1. You didn't run `npm run build` after editing
2. The build script has an error (check console output)
3. The build script doesn't include that file

**Solution**:
1. Run `npm run build` and carefully read the output
2. If there's an error, fix it and try again
3. Verify dist/ files were actually modified
4. If still not working, check which build script handles that file

### Issue: GitHub Actions build fails

**Symptoms**:
- You pushed to main
- GitHub Actions workflow ran but failed
- Site didn't update

**Solution**:
1. Go to GitHub repository → "Actions" tab
2. Find the failed "Deploy to Cloudflare Pages" workflow
3. Click on it to see the full logs
4. Look for error messages in the build step
5. Common errors:
   - Node.js module errors → Check `package.json` dependencies
   - Build script syntax errors → Run `npm run build` locally to replicate
   - Missing environment variables → Check GitHub Secrets (CLOUDFLARE_API_TOKEN, etc.)
6. Fix the error locally
7. Run `npm run build` to verify
8. Commit and push again

---

## Best Practices

### ✅ DO

1. **Always run `npm run build` locally** before pushing changes that touch source files
2. **Inspect `dist/` output** to verify your changes were included
3. **Commit `package.json` and `package-lock.json`** so others get same dependencies
4. **Document changes** in source files (not dist/)
5. **Test locally** by opening `dist/` files in browser
6. **Use meaningful commit messages** that describe what was changed and where
7. **Keep build scripts organized** - each script has a clear purpose

### ❌ DON'T

1. **Never edit files in `dist/`** - they're generated
2. **Never push dist/ changes** - they'll be overwritten by build
3. **Never manually copy code** from one place to another - update the source
4. **Never skip `npm run build`** before pushing - GitHub Actions will run it, but verify locally first
5. **Never delete dist/ folder** - it's recreated by build
6. **Never commit changes to dist/** unless testing a specific scenario

---

## Troubleshooting Checklist

**Site changes don't appear on production:**
- [ ] Did you run `npm run build` locally? 
- [ ] Did dist/ files get modified?
- [ ] Did you commit and push?
- [ ] Did GitHub Actions workflow complete successfully?
- [ ] Check GitHub Actions logs for errors
- [ ] Clear browser cache (Shift+F5 or Ctrl+Shift+Delete)
- [ ] Try opening in private/incognito mode
- [ ] Check Cloudflare Pages deployment dashboard

**Build fails locally:**
- [ ] Do you have Node.js 22+ installed?
- [ ] Did you run `npm ci` to install dependencies?
- [ ] Are there syntax errors in build scripts? (node scripts/build-home.js)
- [ ] Do all required files exist?
- [ ] Check the full console error message

**GitHub Actions build fails:**
- [ ] Go to GitHub Actions logs
- [ ] Read the error message carefully
- [ ] Run `npm run build` locally to replicate
- [ ] Check all GitHub Secrets are configured
- [ ] Check GitHub Actions workflow file (.github/workflows/*.yml)

---

## References

- [Build Scripts Location](./scripts/)
- [Source Files Location](./src/)
- [Generated Output Location](./dist/)
- [Main Deployment Guide](./DEPLOYMENT.md)
- [Project Architecture](./ARCHITECTURE.md)
- [Recent Changes](./CHANGELOG.md)
