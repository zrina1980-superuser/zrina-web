# Changelog

All notable changes to this project are documented here.

## [Unreleased]

### Blog Archive Redesign (2026-12-02)
- **Redesigned**: Blog archive pages (`/blog/` and `/en/blog/`) for better readability and scalability
  - Expanded container to `max-width: 1180px` for wider desktop view
  - Implemented two-column grid layout: main content (~70%) + sticky sidebar (310px)
  - Added featured hero card for latest published article with an accent-colored icon and category label
  - Implemented 2-column grid for remaining articles with post icons, categories, dates
  - Created right sidebar with dynamic filtering tools:
    * Category buttons with article counts (vanilla JS, no dependencies)
    * Real-time search through non-featured card text and category filtering
    * Collapsible quick index (details/summary element) of all articles
  - Added responsive mobile design (≤900px):
    * Single column layout with static sidebar
    * Category buttons scroll horizontally on tablets and wrap on small screens
    * Optimized icon and font sizes for mobile screens
  - Maintained dark cyber-HUD visual identity with zrina.app palette
  - CSS media queries for tablet (900px) and mobile (620px) breakpoints
  - Featured icons use each post's configured accent color

### Blog Build System
- **Updated**: `scripts/build-blog.js` with new layout functions
  - Updated `indexPage()` to generate the redesigned blog archive HTML
  - `getCategories()` dynamically retrieves all categories with article counts
  - Inline vanilla JavaScript for category filtering and search
  - Per-post accent color support for featured hero icons

### SEO and Indexing
- Aligned internal HTML links, canonical URLs, Open Graph URLs and sitemap entries with extensionless Cloudflare Pages routes.
- Added `/cdn-cgi/` to `robots.txt`, added missing project pages to the sitemap and preserved blog `lastmod` values across builds.
- Added SEO regression tests and preserved intentional `noindex` directives on the error page and legacy redirect pages.

### Deployment Automation
- **Added**: GitHub Actions deployment workflow (`deploy.yml`)
  - Automatic build and deploy on every push to main branch
  - Integration with Cloudflare Pages deployment
  - Reuses existing Cloudflare API tokens (CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID)
  - Full documentation in DEPLOYMENT.md

### Documentation
- **Created**: `DEPLOYMENT.md` - Comprehensive deployment guide
  - Workflow explanations (deploy.yml and publish-blog.yml)
  - Local deployment setup instructions
  - GitHub secrets configuration
  - Troubleshooting guide

## [2.0.0] - 2026-12-02

### Theme Toggle Feature
- **Fixed**: Theme toggle button now properly renders in generated homepage HTML
  - Desktop version with animated sun/moon SVG icons
  - Mobile version with dynamic text label ("Dark theme" / "Light theme")
  - Both versions support multilingual labels (Croatian/English)
  - Text label updates dynamically when theme is switched

### Build System
- **Fixed**: `build-home.js` topbar() function was missing theme toggle generation
  - Added desktop theme toggle with SVG icons to desktop nav
  - Added mobile theme toggle with text label to mobile menu
  - Theme toggle text properly localizes based on page language

### Previous Features
- Portfolio homepage with project gallery
- Blog system with scheduled posts (Croatian + English)
- 14 free online tools (calculators, validators, converters)
- Automatic form submission via Resend email service
- Mobile-responsive design
- Dark/light theme system with localStorage persistence
- System theme preference detection
- SEO optimization with sitemaps and structured data
- Cloudflare Pages deployment
