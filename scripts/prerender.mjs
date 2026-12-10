import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, '.prerender-tmp');
const ssrEntry = path.join(ssrDir, 'entry-server.js');
const templatePath = path.join(distDir, 'index.html');

function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectHeadTags(templateHtml, meta, jsonLd) {
  let html = templateHtml;

  const titleTag = `<title>${escapeHtmlAttr(meta.title)}</title>`;
  if (/<title>[\s\S]*?<\/title>/i.test(html)) {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, titleTag);
  }

  // Replace route-specific SEO tags marked between <!-- SEO_DYNAMIC_START --> and <!-- SEO_DYNAMIC_END -->
  const preloadHero =
    meta.path === '/'
      ? '\n    <link rel="preload" as="image" type="image/webp" imagesrcset="/images/vivek-portrait-480.webp 400w, /images/vivek-portrait.webp 800w" imagesizes="(max-width: 640px) 290px, (max-width: 1024px) 340px, 385px" fetchpriority="high" />'
      : '';

  const dynamicBlock = `<!-- SEO_DYNAMIC_START -->
    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />
    <meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />
    <meta name="robots" content="${escapeHtmlAttr(meta.robots)}" />
    <link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />
    <meta property="og:type" content="${escapeHtmlAttr(meta.ogType)}" />
    <meta property="og:site_name" content="Vivek Rathod" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />
    <meta property="og:image" content="https://vivekrathod-portfolio.vercel.app/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Vivek Rathod — Cybersecurity Student Portfolio" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />
    <meta name="twitter:image" content="https://vivekrathod-portfolio.vercel.app/og-image.png" />
    <script id="structured-data-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>${preloadHero}
    <!-- SEO_DYNAMIC_END -->`;

  html = html.replace(
    /<!-- SEO_DYNAMIC_START -->[\s\S]*?<!-- SEO_DYNAMIC_END -->/,
    dynamicBlock
  );

  return html;
}

async function run() {
  const templateHtml = fs.readFileSync(templatePath, 'utf8');
  const { render, PRERENDER_ROUTES } = await import(pathToFileURL(ssrEntry).href);

  const routes = [...PRERENDER_ROUTES, '/404'];

  for (const route of routes) {
    const { html: appHtml, meta, jsonLd } = render(route);
    let pageHtml = injectHeadTags(templateHtml, meta, jsonLd);
    pageHtml = pageHtml.replace(
      '<div id="root"></div>',
      `<div id="root">${appHtml}</div>`
    );

    let outFile;
    if (route === '/') {
      outFile = path.join(distDir, 'index.html');
    } else if (route === '/404') {
      outFile = path.join(distDir, '404.html');
    } else {
      const cleanRoute = route.replace(/^\/+|\/+$/g, '');
      outFile = path.join(distDir, `${cleanRoute}.html`);
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
    }

    fs.writeFileSync(outFile, pageHtml, 'utf8');
    console.log(`[prerender] Wrote ${path.relative(rootDir, outFile)} (${meta.title})`);
  }

  fs.rmSync(ssrDir, { recursive: true, force: true });
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
