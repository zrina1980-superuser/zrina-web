# zrina.app

## Project content and homepage build

`projects.json` is the single source for portfolio cards and the generic project pages. Each entry may have a `projectPage` (technical overview) and a `caseStudy` (role, facts, problem, solution, decisions, learned, optional gallery; all in `hr` and `en`). Entries with `featuredRank` appear as flagship projects.

Project entries may also list YouTube `videos` with an ID, kind (`video` or `short`) and HR/EN titles. Their optimised thumbnails are stored locally in `assets/portfolio/video-thumbnails/`; links open YouTube only when selected. The build validates the IDs, titles and thumbnail files.

`npm run build` does seven things: validates `projects.json` and its assets, embeds each project's data into its page, generates the bilingual homepage (`/` and `/en/`) and the suggest pages (`/predlozi/`, `/en/suggest/`) from `scripts/build-home.js` (all homepage copy lives there), generates the bilingual blog archive and individual articles from `scripts/build-blog.js`, generates theme-aware stylesheets with content hashes, and finally copies only publishable files into `dist/` (`scripts/build-dist.js`) so developer files are never served. Homepage styles and scripts: `site.css`, `site.js`; blog archive and article styles: `blog.css`; project pages: `project-page.css/js`.

Run `npm run optimize:images` after adding large PNG/JPG screenshots. Carwash, Tirehotel and Alatnica keep hand-authored pages.

## Blog archive and articles

The blog is generated in Croatian (`/blog/`) and English (`/en/blog/`); article translations live in `scripts/blog-english.js` and share the Croatian article's publication date. Add both language versions for new posts in `scripts/blog-data.js` and translations in `scripts/blog-english.js`. Scheduled posts appear in neither language until their Zagreb publication date; check publication status in `scripts/blog-publish-due.js`.

The blog archive pages feature a modern, fully responsive layout:
- **Desktop** (>900px): Two-column CSS Grid with featured hero card for the latest article and 2-column article grid below, plus a sticky sidebar (310px) with real-time search, dynamic category filtering, and a quick index of all articles.
- **Tablet/Mobile** (620–900px): Single column with featured card, featured card followed by 1-column article grid, and a horizontal-scrolling category filter bar; quick index remains a collapsible `<details>` element.
- **Small Mobile** (<620px): Compact layout with smaller icons, optimized spacing, and simplified typography.

**Filtering and search** (vanilla JavaScript, no external dependencies):
- Real-time search by article title and keywords (`.search-input` → updates visible cards)
- Dynamic category buttons with article counts (`.category-buttons` → filters by selected category)
- Quick index of all published articles (`.quick-index` → collapsible list with direct links)

**Featured hero card** styling:
- Latest article displayed with dynamic accent border color (derived from post category)
- Cyber-square icon (140px–160px on desktop, 130px on mobile) with subtle glow
- Article metadata (category, date, title, description) on the left side
- "NAJNOVIJE" (HR) / "LATEST" (EN) label

The article grid below displays all other published articles with smaller Z-icons (60px on desktop, 50px on mobile), category, date, title, snippet, and a "Read article →" link. Image paths are correctly resolved for both Croatian and English versions (relative paths from each respective index.html).

Run `node --test tests/navigation.test.cjs tests/blog-languages.test.cjs` after building to check navigation, translation links and scheduling. Run `npm run build` and check the console for any image path or build errors.

## Header and navigation

The homepage, suggestion and blog headers share a mobile menu with a direct contact link. Their generated stylesheet and navigation script URLs use content hashes, so a rebuild publishes new URLs when these assets change. The header includes a theme toggle for switching between dark and light modes:
- **Desktop**: Animated sun/moon SVG icon in the navigation bar
- **Mobile**: "Tamna tema" / "Dark theme" text label in the hamburger menu
- **Persistence**: Theme preference is stored in `localStorage.theme`
- **System preference**: Falls back to system `prefers-color-scheme` if no saved preference

## Suggest-an-app form

`functions/api/suggest.js` sends form submissions by email through Resend. Set these environment variables (Cloudflare Pages > Settings > Variables and Secrets): `RESEND_API_KEY` (secret), `SUGGEST_TO` (destination mailbox) and `SUGGEST_FROM` (a sender on a domain verified in Resend, e.g. `zrina.app <noreply@zrina.app>`). Without them the function returns 503 and the page falls back to a pre-filled `mailto:`.

The problem description must contain at least 10 characters after trimming whitespace and removing control characters. The form explains this requirement in both languages and keeps the entered values when validation fails. Run `node --test tests/suggest.test.cjs` to test the client-side validation.

## Suggest-an-app form

`functions/api/suggest.js` sends form submissions by email through Resend. Set these environment variables (Cloudflare Pages > Settings > Variables and Secrets): `RESEND_API_KEY` (secret), `SUGGEST_TO` (destination mailbox) and `SUGGEST_FROM` (a sender on a domain verified in Resend, e.g. `zrina.app <noreply@zrina.app>`). Without them the function returns 503 and the page falls back to a pre-filled `mailto:`.

The problem description must contain at least 10 characters after trimming whitespace and removing control characters. The form explains this requirement in both languages and keeps the entered values when validation fails. Run `node --test tests/suggest.test.cjs` to test the client-side validation.
## Tool policies and Cloudflare Pages

The shared About, Terms, and Privacy pages for the nine utilities live in `tools/`. The portfolio homepage and generated project pages remain separate and ad-free. `_headers` scopes security headers to tool URL paths and to the portfolio/project pages; `_redirects` sends tool paths without a trailing slash to their canonical paths and legacy HostVitals policy URLs to the shared pages.

The homepage wordmark and resized brand icons are in `assets/brand/`. Portfolio screenshots and the portfolio social preview are in `assets/portfolio/`. Tool logos live in `assets/tool-icons/`: the original tools use compact 96px JPEGs on the homepage and 180px Apple touch icons with 192px PNG favicons on their pages. UUID Inspector and Network Planner use dedicated SVG icons. There is no 512px app icon because the tools do not currently ship a web app manifest. The standalone utility pages share `assets/tool-shell.css` for a consistent responsive layout and theme; HostVitals keeps its own purpose-built interface. Tool pages use system fonts and do not request Google Fonts.

For Cloudflare Pages, keep the project root at the repository root so `index.html`, `404.html`, `_headers`, `_redirects`, `robots.txt`, and `sitemap.xml` are published from this directory. The build command is `npm run build`; the static output directory is `dist`. HostVitals also uses the Pages Function at `functions/hostvitals/api/probe.js`, so deploy from this root with Wrangler (not dashboard drag-and-drop), or connect the GitHub repository to Cloudflare Pages with build command `npm run build` and output directory `dist` (Pages Functions are picked up from `functions/` at the repository root):

```powershell
npx wrangler pages deploy dist --project-name YOUR_PAGES_PROJECT --branch main
```

Replace `YOUR_PAGES_PROJECT` with the existing Cloudflare Pages project name. After deployment, verify `https://zrina.app/hostvitals/api/probe?url=https%3A%2F%2Fexample.com` returns JSON instead of 404; without the Pages Function, HostVitals falls back to public gateways that may rate-limit or time out.

The root `ads.txt` declares Google as the direct seller for the existing publisher account. It only identifies authorized sellers; it does not display ads. Before enabling AdSense, add ad units and the required consent flow only to tool pages, and validate/update the tool-path CSP for the actual providers. Do not apply ad or consent scripts globally or to portfolio/project pages.

Reserved ad positions are planning notes only, not active ad units. Create the European regulations message in AdSense, but load its CMP/AdSense code only on tool pages after approval and before ads are enabled. Do not install a site-wide script or enable Auto ads.

The JSON tool formats source tokens directly so large number spellings, duplicate keys, and original key order are not silently changed; sorting is an explicit action. Its repair action is limited to converting single-quoted strings and removing trailing commas. The Cron tool supports Linux/POSIX, Kubernetes, GitHub Actions, and AWS EventBridge syntax, and previews upcoming runs in an IANA time zone while warning about platform-specific time-zone behavior.

The HostVitals DNS guide uses the extensionless URL `/hostvitals/guides/flush-dns`: Cloudflare redirects its `.html` URL to that address. Keep its canonical, sitemap entry and internal links aligned. Run `node --test tests/flush-dns-guide.test.cjs` to check these signals and guide navigation.

Use extensionless URLs for internal HTML links, canonical and Open Graph URLs, and sitemap entries. Directory index URLs end in `/`; standalone HTML pages do not. Update sitemap `lastmod` when a page changes. After building, run `node --test tests/seo.test.cjs tests/blog-languages.test.cjs` to check the published SEO signals.

The CIDR calculator recognizes selected IPv4 address types but does not determine reachability; /31 host counts assume a point-to-point link. Download calculator presets use decimal units and select the decimal convention. Run `node --test tests/calculators.test.cjs` for calculator regression tests.

The UUID Inspector decodes UUID/ULID/ObjectId and selected Snowflake identifiers in the browser. The Network Planner supports IPv4/IPv6 CIDRs, overlap and gap checks, aligned next-subnet selection, VLSM, CSV export, and share links; share links include the entered address plan.

The QR tool supports square, rounded and dot modules, as well as local scanning from an image or camera. Camera access requires browser permission and a secure context; the scanner does not open decoded links automatically. Styled codes should be tested before printing. Only the QR path permits camera access in `_headers`.

The JSON comparison preserves numeric spelling and rejects duplicate keys, and limits displayed differences to 100. Cron and Timestamp can compare time zones, including daylight-saving transitions. HostVitals suggests follow-up checks based on observed results rather than asserting a global outage. Network Planner's allocation map is approximate and does not include proposed VLSM assignments. The remaining tools include transfer-size examples, CIDR bit boundaries, password presets, and clearer explanations of Base64 size, timestamp provenance and inconclusive WebRTC tests.

Run `npm run test:qr` for QR generation and decoding tests. Run `node --test tests/calculators.test.cjs tests/cron.test.cjs tests/hostvitals-next-steps.test.cjs tests/json-compare.test.cjs tests/network-map.test.mjs tests/timestamp.test.cjs tests/myip.test.cjs tests/uuid-warning.test.cjs tests/suggest.test.cjs` for the related regression tests.

## Support

If these tools have been useful, you can support their development on [Ko-fi](https://ko-fi.com/I2I61XNULM).
