# Architecture

> **Note**: For detailed information about the build process, source vs. generated files, and troubleshooting, see [BUILD_PROCESS.md](./BUILD_PROCESS.md). For deployment information, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Project Structure

```
zrina-web/
├── scripts/              # Build scripts
│   ├── build.js         # Main build: validate projects, embed data
│   ├── build-home.js    # Generate bilingual homepage & suggest pages
│   ├── build-blog.js    # Generate bilingual blog archive & articles
│   ├── build-dist.js    # Copy publishable files to dist/
│   ├── site-assets.js   # Asset version hashing
│   └── ...
├── functions/           # Cloudflare Pages Functions (serverless)
│   ├── api/suggest.js   # Form submission handler (email via Resend)
│   └── hostvitals/api/  # DNS probe function
├── assets/
│   ├── brand/           # Logos, favicons
│   ├── portfolio/       # Project screenshots, social preview
│   ├── blog/            # Blog article images
│   └── tool-icons/      # Tool logos
├── tools/               # Shared tool pages (About, Terms, Privacy)
├── blog/                # Generated blog archive (Croatian)
├── en/blog/             # Generated blog archive (English)
├── projects.json        # Single source of truth for projects
├── site.css             # Homepage/blog styles
├── site.js              # Homepage theme toggle and background animation
├── navigation.js        # Shared mobile menu behavior
├── blog.css             # Blog-specific styling & responsive layout
├── project-page.css/js  # Project page styles/scripts
├── _headers             # Cloudflare security headers
├── _redirects           # URL rewrites and redirects
├── robots.txt           # SEO: search engine directives
├── sitemap.xml          # SEO: sitemap
├── DEPLOYMENT.md        # Deployment workflow documentation
├── ARCHITECTURE.md      # This file
├── CHANGELOG.md         # Project changelog
├── TASKS.md             # Task tracking and progress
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

### 3. App entry pages, share cards and metadata
- `build-app-entry-pages.js` generates project entry pages.
- `build-project-share-cards.js` and `build-share-metadata.js` generate social cards and metadata.

### 4. Blog Generation (build-blog.js)
- Generates bilingual blog archive pages (`/blog/` + `/en/blog/`)
- Generates individual blog article pages for each published post
- Includes:
  - `indexPage()`: Blog archive page with featured hero, 2-column grid, sidebar filtering
  - `article()`: Individual article page with metadata
  - `getCategories()`: Dynamically collects all categories with article counts
  - Inline vanilla JavaScript for real-time filtering and search
  - Per-post accent colors for featured hero icon styling
- Croatian source posts are in the `posts` array in `build-blog.js`; translations are in `blog-english.js`.

### 5. QR bundle and distribution
- `build-qr.js` bundles the QR tool; `build-dist.js` copies files to `dist/`.
- The copy excludes `node_modules`, `scripts`, `functions`, `projects.json`, `README.md`, `content` and test directories. Other root Markdown documents and `.github/` currently remain in the output.

## Blog Archive System

### Archive Pages (`/blog/` and `/en/blog/`)

#### Layout
- **Desktop** (>900px):
  - Two-column CSS Grid: main content (1fr) + sidebar (310px)
  - Main column: Featured hero card + 2-column article grid
  - Sidebar: Sticky (top: 24px) with search, categories, quick index

- **Tablet/Mobile** (≤900px):
  - Single column layout (1fr)
  - Sidebar: Static positioning (after articles)
  - Featured card: Single column with icon on top

- **Small Mobile** (≤620px):
  - Compact padding and font sizes
  - Category buttons wrap instead of scrolling horizontally
  - Featured icon: 130px (desktop: 160px)
  - Card icons: 50px (desktop: 60px)

#### Featured Hero Card
- Displays latest published article
- Icon border color comes from the post's configured accent
- Left side: Category label, title, description, read link
- Right side: Cyber-square icon (160px × 160px, 120px image inside)
- Icon background: `rgba(0, 240, 255, .05)` with shadow
- Border color: the post's configured accent color

#### Article Grid
- 2-column layout on desktop (`grid-template-columns: repeat(2, 1fr)`)
- 1-column on mobile
- Each card includes:
  - Icon (60px square with cyber styling)
  - Category + date (meta row)
  - Title (linked)
  - Description
  - "Read article →" link

#### Sidebar - Filtering Tools
1. **Search** (`.search-input`)
   - Real-time filtering by text content of non-featured cards
   - The featured card currently responds only to category filtering
   - Vanilla JavaScript event listener (`input` event)

2. **Categories** (`.category-buttons`)
   - Dynamic buttons generated from all article categories
   - "All articles" button (default selected)
   - Each button shows category name + article count
   - On click: filters articles by category
   - Active state: cyan background + border
   - Tablet: horizontal scrolling; small mobile: wrapping
   - Category buttons currently use Croatian category names even on the English archive, while cards use translated categories

3. **Quick Index** (`<details>` element)
   - Collapsible list of all published articles
   - Chronological order (newest first)
   - Each link goes directly to article page
   - `max-height: 300px` with scrolling on desktop
   - Hidden by default (`<summary>` acts as toggle button)

#### Filtering Logic
- Vanilla ES6+ JavaScript (no dependencies)
- Event listeners on search input and category buttons
- Filtering sets each card's inline `display` style
- Featured card visibility also respects category filter
- Real-time updates as user interacts

### Article Pages (`/blog/[slug]/` and `/en/blog/[slug]/`)
- Individual article layout with full content
- Metadata: category, date, author
- Body content: formatted HTML with custom styling
- Share card metadata for social sharing
- Back link to blog archive

## Theme Toggle System

### Components
1. **Desktop Version** (`.theme-toggle`)
   - SVG icons: sun ☀️ and moon 🌙
   - Hidden at widths ≤800px
   - Located in main navigation bar

2. **Mobile Version** (`.theme-toggle-mobile`)
   - Text label: "Dark theme" / "Light theme" (or Croatian equivalent)
   - Hidden above 800px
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
- **Scope**: `site.js` is loaded on homepages. Suggestion pages render the controls without loading it; blog headers have no theme controls.

## Styling System

### CSS Architecture
- Base styles in `site.css`
- Blog-specific styles in `blog.css`
- Responsive breakpoints:
  - Mobile: <620px (compact layout)
  - Tablet: 620px-900px (intermediate layout)
  - Desktop: >900px (full two-column layout)
- CSS variables for theming:
  ```css
  html[data-theme="light"] { --bg: #f8fafc; --text: #0f172a; }
  html[data-theme="dark"] { --bg: #050811; --text: #f1f5fb; }
  ```

### Blog-Specific Styling (blog.css)
- `.blog-main`: Main container (max-width: 1180px, centered)
- `.blog-container`: Two-column grid on desktop
- `.blog-featured-card`: Featured article styling with dynamic accent color
- `.blog-card`: Article card styling
- `.blog-sidebar`: Sticky sidebar on desktop
- `.category-buttons`: Dynamic filtering buttons
- `.search-input`: Real-time search field
- `.quick-index`: Collapsible article index

## Deployment

### GitHub Actions Workflows

#### Deploy on Every Push (deploy.yml)
- **Trigger**: Push to `main` branch or manual workflow dispatch
- **Process**:
  1. Check out code
  2. Set up Node.js (v22)
  3. Install dependencies
  4. Build site (`npm run build`)
  5. Deploy to Cloudflare Pages
- **Secrets Required**: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`

#### Publish Scheduled Blog Posts (publish-blog.yml)
- **Trigger**: Every Wednesday at 06:17 and 07:17 UTC (08:17 and 09:17 in Zagreb during daylight saving time; 07:17 and 08:17 during standard time), or manual dispatch
- **Process**:
  1. Check if posts are ready for publishing
  2. Build site if needed
  3. Deploy to Cloudflare Pages
- **Logic**: The scheduled run deploys when a post's `date` matches today in Zagreb and the local hour is at least 08:00. Manual dispatch builds and deploys regardless of that check.

### SEO
- Directory index pages use trailing-slash canonical URLs; standalone HTML pages use extensionless URLs. Canonical and `og:url` metadata, internal links and sitemap entries should agree.
- `robots.txt` disallows `/cdn-cgi/`; `404.html` and legacy HostVitals policy redirect pages intentionally use `noindex`.
- The blog build updates published HR/EN sitemap entries and retains existing blog `lastmod` values. Search Console discovery or sitemap inclusion does not guarantee indexing.

### Cloudflare Pages Configuration
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Functions**: Auto-deployed from `functions/` directory
- **Custom Domain**: zrina.app

## Localization

### Supported Languages
- **Croatian** (`lang="hr"`) - `/blog/`, `/`
- **English** (`lang="en"`) - `/en/blog/`, `/en/`

### Implementation
- Homepage copy in `scripts/build-home.js` (`copy.hr`, `copy.en`)
- Blog articles translated in `scripts/blog-english.js`
- UI labels in blog sidebar (categories, search placeholder, etc.) localized in `build-blog.js`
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
