import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const assetVer = rel => {
  try {
    return '?v=' + createHash('sha256').update(readFileSync(join(import.meta.dirname, rel))).digest('hex').slice(0, 10)
  } catch {
    return ''
  }
}
const cssVer = assetVer('public/store.css')
const jsVer = assetVer('public/app.js')

const e = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const url = s => /^(https:\/\/|\/(?!\/))[^\\\s]+$/.test(s) ? e(s) : ''
const detailLink = p => '/products/' + encodeURIComponent(p.slug)

function ssrFallback(site, p) {
  const c = site.contact || {}
  if (p) {
    return `<main class="ws-container ws-main">
  <p><a href="/#products">← All Products</a></p>
  <h1>${e(p.name)}</h1>
  <p>${e(p.description)}</p>
  ${p.downloadUrl ? `<p><a href="${url(p.downloadUrl)}" download>${e(p.downloadLabel || 'Download Extension')}</a></p>` : ''}
  ${p.slug === 'beam' && url(p.liveUrl) ? `<p><a href="${url(p.liveUrl)}">Open Beam</a> · <a href="https://beam.andropvs.in/features.html">Features</a> · <a href="https://beam.andropvs.in/faq.html">FAQ</a> · <a href="https://beam.andropvs.in/privacy.html">Privacy</a></p>` : ''}
  <h2>What it solves</h2>
  <p>${e(p.problem)}</p>
  <h2>Key features</h2>
  <ul>${(p.features || []).map(f => `<li>${e(f)}</li>`).join('')}</ul>
  ${c.email ? `<p><a href="mailto:${e(c.email)}">${e(c.email)}</a></p>` : ''}
</main>`
  }
  return `<main class="ws-container ws-main">
  <h1>${e(site.copy.headline)}</h1>
  <p>${e(site.copy.intro)}</p>
  <section id="products">
    <h2>Product library</h2>
    <ul>${site.products.map(item => `<li><a href="${detailLink(item)}">${e(item.name)}</a> — ${e(item.description)}</li>`).join('')}</ul>
  </section>
  <section id="services">
    <h2>Developer services</h2>
    <ul>${site.services.map(([title, body]) => `<li><strong>${e(title)}</strong>: ${e(body)}</li>`).join('')}</ul>
  </section>
  <section id="about">
    <h2>About the developer</h2>
    <p>${e(site.copy.about)}</p>
  </section>
</main>`
}

export function render(site, slug, origin) {
  const p = slug && site.products.find(x => x.slug === slug)
  const title = p ? `${p.name} — ${p.category} | WebStore` : 'WebStore — Software products & developer services'
  const desc = p ? p.description : site.copy.intro
  const canonical = origin + (p ? detailLink(p) : '/')
  const image = (p || site.products[0])?.images[0]
  const social = image && (image.startsWith('/') ? origin + image : image)
  const schema = {
    '@context': 'https://schema.org',
    '@type': p ? 'SoftwareApplication' : 'WebSite',
    name: p ? p.name : 'WebStore',
    description: desc,
    url: canonical,
    image: social
  }
  const bootstrap = JSON.stringify({ site, slug: p ? p.slug : null }).replaceAll('<', '\\u003c')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#593de4">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${e(canonical)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${e(canonical)}">
${social ? `<meta property="og:image" content="${e(social)}">` : ''}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
<link rel="icon" type="image/svg+xml" href="/webstore.svg">
<link rel="apple-touch-icon" href="/webstore-192.png">
<link rel="stylesheet" href="/store.css${cssVer}">
<script type="module" src="/app.js${jsVer}"></script>
</head>
<body data-selected="${e(p?.name || '')}">
<div id="root">${ssrFallback(site, p)}</div>
<script type="application/json" id="ws-data">${bootstrap}</script>
</body>
</html>`
}
