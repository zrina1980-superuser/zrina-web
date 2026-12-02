# Changelog

All notable changes to this project are documented here.

## [Unreleased]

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

### Deployment
- **Added**: Automatic GitHub Actions deployment workflow
  - Automatic build and deploy on push to main branch
  - Integration with Cloudflare Pages deployment
  - Build output validation (295 files)

## [2.0.0] - 2026-12-02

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
