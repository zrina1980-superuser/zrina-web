# Architecture

> **Note**: For detailed information about the build process, source vs. generated files, and troubleshooting, see [BUILD_PROCESS.md](./BUILD_PROCESS.md).

## Project Structure

```
zrina-web/
├── scripts/              # Build scripts
│   ├── build.js         # Main build: validate projects, embed data
│   ├── build-home.js    # Generate bilingual homepage & suggest pages
│   ├── build-dist.js    # Copy publishable files to dist/
│   ├── site-assets.js   # Asset version hashing
│   └── ...
├── functions/           # Cloudflare Pages Functions (serverless)
│   ├── api/suggest.js   # Form submission handler (email via Resend)
│   └── hostvitals/api/  # DNS probe function
├── assets/
│   ├── brand/           # Logos, favicons
│   ├── portfolio/       # Project screenshots, social preview
│   └── tool-icons/      # Tool logos
├── tools/               # Shared tool pages (About, Terms, Privacy)
├── blog/                # Generated blog (Croatian)
├── en/blog/             # Generated blog (English)
├── projects.json        # Single source of truth for projects
├── site.css             # Homepage/project styles
├── site.js              # Theme toggle, navigation logic
├── project-page.css/js  # Project page styles/scripts
├── _headers             # Cloudflare security headers
├── _redirects           # URL rewrites and redirects
├── robots.txt           # SEO: search engine directives
├── sitemap.xml          # SEO: sitemap
└── dist/                # Build output (published to Cloudflare)
```

## Build Pipeline

### 1. Validation & Data Embedding (build.js)
- Validates `projects.json` structure and all asset files
- Embeds project data as JSON into each project page
- Generates 10 required projects, validates video data

### 2. Homepage Generation (build-home.js)
- Generates bilingual homepage (`/` + `/en/`)
- Generates bilingual suggest pages (`/predlozi/` + `/en/suggest/`)
- Includes:
  - `topbar()`: Header with navigation and theme toggle
  - `card()`: Project cards with metadata
  - `head()`: SEO head with structured data
  - All copy localized in `copy.hr` and `copy.en` objects

### 3. Distribution (build-dist.js)
- Copies only publishable files to `dist/`
- Excludes: `node_modules`, `scripts`, `projects.json`, dev files
- Result: 295 files ready for deployment

## Theme Toggle System

### Components
1. **Desktop Version** (`.theme-toggle`)
   - SVG icons: sun ☀️ and moon 🌙
   - Hidden on mobile (<768px)
   - Located in main navigation bar

2. **Mobile Version** (`.theme-toggle-mobile`)
   - Text label: "Dark theme" / "Light theme" (or Croatian equivalent)
   - Hidden on desktop (≥768px)
   - Located inside hamburger menu

### Functionality (site.js)
- **Storage**: `localStorage.theme` persists user choice
- **System Detection**: `matchMedia('(prefers-color-scheme: dark)')`
- **Fallback**: System preference if no stored value
- **Dynamic Update**: 
  - Toggles `data-theme` attribute on `<html>`
  - Updates aria-label for accessibility
  - Updates label text (.theme-label) in real-time
  - Applies CSS class for icon rotation animation

### HTML Generation
- **Generated in**: `scripts/build-home.js` → `topbar()` function
- **Desktop button**: Includes SVG icons for both themes
- **Mobile button**: Includes text label span
- **Labels**: Localized based on `document.documentElement.lang`

## Styling System

### CSS Architecture
- Base styles in `site.css`
- Responsive breakpoints:
  - Mobile: <768px (hamburger menu, mobile theme toggle)
  - Desktop: ≥768px (full navigation, desktop theme toggle with SVG)
- CSS variables for theming:
  ```css
  :root[data-theme="light"] { --bg: #fff; --text: #000; }
  :root[data-theme="dark"] { --bg: #050811; --text: #fff; }
  ```
- Theme toggle button animation (icon rotation)

## Deployment

### GitHub Actions Workflow
- **Trigger**: Push to `main` branch
- **Build**: `npm run build` (output: `dist/`)
- **Deploy**: `npx wrangler pages deploy dist`
- **Secrets Required**:
  - `CLOUDFLARE_API_TOKEN`
  - `CLOUDFLARE_ACCOUNT_ID`

### Cloudflare Pages Configuration
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Functions**: Auto-deployed from `functions/` directory
- **Custom Domain**: zrina.app

## Localization

### Supported Languages
- **Croatian** (`lang="hr"`)
- **English** (`lang="en"`)

### Implementation
- Homepage copy in `scripts/build-home.js` (`copy.hr`, `copy.en`)
- Blog articles translated in `scripts/blog-english.js`
- Theme labels dynamically set based on `document.documentElement.lang`
- URL structure: `/` (HR) and `/en/` (EN)

## Testing

### Available Tests
```bash
npm run test:qr                    # QR code tests
node --test tests/*.test.cjs       # Navigation, blog, SEO, etc.
```

### Key Test Files
- `tests/navigation.test.cjs` - Menu, language links
- `tests/blog-languages.test.cjs` - Translation consistency
- `tests/seo.test.cjs` - Sitemap, canonical URLs
- `tests/calculators.test.cjs` - Tool functionality
- `tests/suggest.test.cjs` - Form validation
