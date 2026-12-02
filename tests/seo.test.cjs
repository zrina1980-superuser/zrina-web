const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { getPublishedPosts, postForLanguage } = require("../scripts/build-blog");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const site = "https://zrina.app";
const read = (file) => fs.readFileSync(file, "utf8");

function htmlFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(file) : entry.name.endsWith(".html") ? [file] : [];
  });
}

function routeFor(file) {
  const relative = path.relative(dist, file).split(path.sep).join("/");
  return relative === "index.html" ? "/" :
    relative.endsWith("/index.html") ? `/${relative.slice(0, -"index.html".length)}` :
      `/${relative.slice(0, -".html".length)}`;
}

test("published internal links use extensionless URLs", () => {
  for (const file of htmlFiles(dist)) {
    const html = read(file);
    for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1/gi)) {
      const url = new URL(match[2], `${site}${routeFor(file)}`);
      if (url.hostname === "zrina.app" || url.hostname === "www.zrina.app") {
        assert.doesNotMatch(url.pathname, /\.html$/i, `${file}: ${match[2]}`);
      }
    }
  }
});

test("published pages and sitemap agree on clean canonical URLs", () => {
  const sitemap = read(path.join(dist, "sitemap.xml"));
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.equal(new Set(urls).size, urls.length);
  const sitemapUrls = new Set(urls);
  const redirects = new Set([
    "/gljivobook/project", "/drone-logbook/project", "/teka/project", "/shoplist/project",
    "/wood/project", "/radio/project", "/tv/project", "/hostvitals/privacy", "/hostvitals/terms"
  ]);
  for (const file of htmlFiles(dist)) {
    const route = routeFor(file);
    const html = read(file);
    if (route === "/404" || redirects.has(route)) continue;
    const canonical = `${site}${route}`;
    assert.match(html, new RegExp(`<link\\s+rel="canonical"\\s+href="${canonical.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), file);
    assert.ok(html.includes(`property="og:url" content="${canonical}"`), file);
    assert.doesNotMatch(html, /<meta\b[^>]*\bcontent=["'][^"']*\bnoindex\b/i, file);
    assert.ok(sitemapUrls.delete(canonical), `Missing sitemap URL: ${canonical}`);
  }
  assert.deepEqual([...sitemapUrls], [], "Sitemap contains noncanonical or unpublished URLs");
  assert.ok(urls.includes(`${site}/tirehotel/`));
  for (const post of getPublishedPosts()) {
    assert.ok(urls.includes(`${site}/blog/${post.slug}/`));
    assert.ok(urls.includes(`${site}/en/blog/${postForLanguage(post, "en").slug}/`));
  }
});

test("robots and legacy policy redirects use the intended targets", () => {
  const robots = read(path.join(dist, "robots.txt"));
  assert.match(robots, /^Disallow:\s*\/cdn-cgi\/\s*$/m);
  assert.match(robots, /^Sitemap:\s*https:\/\/zrina\.app\/sitemap\.xml\s*$/m);
  const redirects = read(path.join(dist, "_redirects"));
  for (const page of ["privacy", "terms"]) {
    assert.ok(redirects.includes(`/hostvitals/${page} /tools/${page} 301`));
  }
});

test("project home links follow language changes without restoring index.html", () => {
  const record = JSON.parse(read(path.join(root, "projects.json"))).find((project) => project.id === "fm");
  delete record.caseStudy;
  delete record.videos;
  const element = () => ({ setAttribute() {}, classList: { contains: () => false } });
  const elements = new Map([["project-data", { textContent: JSON.stringify(record) }]]);
  const links = [{ href: "../" }, { href: "../" }, { href: "./" }];
  const buttons = ["hr", "en"].map((lang) => ({
    ...element(), dataset: { lang }, addEventListener(_type, callback) { this.click = callback; }
  }));
  const document = {
    body: { dataset: { project: record.id } },
    documentElement: { style: { setProperty() {} } },
    getElementById(id) {
      if (id === "case-study") return null;
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    querySelector() { return element(); },
    querySelectorAll(selector) {
      if (selector === "[data-lang]") return buttons;
      if (selector === ".page-section:not(.case-section) .page-label") return Array.from({ length: 4 }, element);
      if (selector.startsWith("a[")) {
        const hrefs = [...selector.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
        return links.filter((link) => hrefs.includes(link.href));
      }
      return [];
    }
  };
  vm.runInNewContext(read(path.join(dist, "project-page.js")), {
    document, localStorage: { getItem: () => null, setItem() {} }, console
  });
  buttons[1].click();
  assert.deepEqual(links.map((link) => link.href), ["../en/", "../en/", "./"]);
  buttons[0].click();
  assert.deepEqual(links.map((link) => link.href), ["../", "../", "./"]);
});
