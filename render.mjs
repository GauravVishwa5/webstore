const e = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const url = s => /^(https:\/\/|\/(?!\/))[^\\\s]+$/.test(s) ? e(s) : ''
const list = xs => xs.map(x=>`<li>${e(x)}</li>`).join('')
const contact = (name='',label='Contact Developer',type='') =>
  `<button class="primary" data-product="${e(name)}" data-type="${e(type)}">${label}</button>`
const detailLink = p => '/products/'+encodeURIComponent(p.slug)
const previewLink = p => url(p?.previewUrl) ? `<a class="try" href="${url(p.previewUrl)}" target="_blank" rel="noopener noreferrer">Try preview ↗</a>` : ''
const card = p => `<article class="card" data-categories="${e(JSON.stringify(p.categories))}" data-name="${e(p.name)}" data-id="${e(p.slug)}" data-platform="${e(p.platforms)}" data-stack="${e(p.stack)}">
<button class="save" aria-label="Save ${e(p.name)}" aria-pressed="false" title="Save product"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z"/></svg></button>
<a href="${detailLink(p)}"><img loading="lazy" width="800" height="480" src="${url(p.images[0])}" alt="${e(p.name)} — ${e(p.previewLabel)}"></a>
<div class="content"><div class="tag">${e(p.category)}</div><h3>${e(p.name)}</h3>
<details class="quick"><summary>Overview</summary><p>${e(p.description)}</p><ul>${list(p.features.slice(0,3))}</ul>
<div class="spec">${e(p.platforms)} ${e(p.stack)}</div><small>${e(p.status)}</small>${contact(p.name)}</details>
<label class="compare"><input type="checkbox" aria-label="Compare ${e(p.name)}">Compare</label><div class="terms"><b>${e(p.price)}</b>${previewLink(p)}</div>
<div class="actions"><a class="button" href="${detailLink(p)}">View details</a>${url(p.liveUrl)?`<a class="button primary" href="${url(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Open app ↗</a>`:''}</div></div></article>`

function home({products,categories,services,copy}){
 const beam=products.find(p=>p.slug==='beam'&&url(p.liveUrl))
 const feature=beam?`<aside class="spotlight" data-step="0" aria-label="Beam walkthrough">
 <div class="beam-head"><a href="/products/beam"><img src="/beam-mark.svg" width="30" height="30" alt="">Beam</a><a href="${url(beam.liveUrl)}" target="_blank" rel="noopener noreferrer">Open Beam ↗</a></div>
 <div class="scene"><img src="/beam.svg" alt="Beam file folder" width="800" height="480">
 <div class="share-art" aria-hidden="true"><i></i><i></i></div>
 <div class="done-art" aria-hidden="true">✓</div></div>
 <div id="beam-demo"></div><p id="demo-caption" aria-live="polite">Choose a file on your device, like a project proposal.</p>
 </aside><script type="module" src="/demo.js"></script>`:estateDemo(products.find(p=>p.slug==='e-state'))
return `<section class="hero"><div>
<h1>${e(copy.headline)}</h1><p>${e(copy.intro)}</p>
<div class="actions"><a class="button primary" href="#products">Browse products</a>${contact()}</div></div>
${feature}</section>
<section id="products"><div class="sectionhead"><h2>Product library <span id="count" role="status"></span></h2>
<div class="tools"><button id="saved" aria-pressed="false">Saved (0)</button><label class="searchbox"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="search" aria-label="Search products" placeholder="Search products"></label>
<select id="category" aria-label="Product category">${options(categories)}</select>
<select id="sort" aria-label="Sort products"><option>Featured</option><option>Name A–Z</option><option>Name Z–A</option></select></div></div>
<div id="filters" class="filters">${categories.map((c,i)=>`<button aria-pressed="${!i}" class="${i?'':'active'}">${e(c)}</button>`).join('')}</div>

<div id="tray" hidden><span role="status"></span><button id="compareNow" class="primary">Compare</button><button id="clearPair">Clear</button></div>
<div id="grid" class="grid">${products.map(card).join('')}</div>
<div id="empty" hidden><p>No products match these filters.</p><button id="reset">Clear filters</button> <button data-project>Discuss Your Project</button></div></section>
<section id="services"><h2>Developer services</h2><div class="grid">${services.map(([title,body])=>`<details class="service"><summary>${e(title)}</summary><p>${e(body)}</p><button data-service="${e(title)}">Contact developer</button></details>`).join('')}</div></section>
<section class="banner"><h2>Discuss a project</h2><p>${e(copy.projectIntro)}</p><button class="primary" data-project>Discuss Your Project</button></section>
<section><h2>How it works</h2><ol class="grid">${[['Explore products','Choose a product.'],['Request a Demo','Try a walkthrough.'],['Discuss Requirements','Agree on scope and pricing.'],['Get Started','Start implementation.']].map(([t,b],i)=>`<li><strong>0${i+1}</strong><h3>${t}</h3>${b}</li>`).join('')}</ol></section>
<section id="about"><h2>About the developer</h2><p>${e(copy.about)}</p></section>`
}

function estateDemo(estate){return estate ? `<aside class="showcase" aria-label="E State sample">
 <div class="samplehead"><strong>E State</strong><span>Sample data</span>${previewLink(estate)}</div>
 <div class="samplebody"><div class="listing" aria-live="polite"><img src="/garden.svg" alt="Illustration of Garden Heights apartments"><strong>Garden Heights</strong><span>Baner, Pune · 2 BHK</span></div>
 <div class="visits"><strong>Today’s site visits</strong>
 <ol>${[['10:30 am','Garden Heights','Baner','2','garden'],['2:15 pm','Park View','Aundh','3','park'],['4:30 pm','Lake Residency','Kothrud','2','lake']].map(([time,name,area,beds,image],i)=>`<li><button aria-pressed="${i===0}" data-home="${image}" data-info="${area}, Pune · ${beds} BHK"><time>${time}</time><span>${name}</span></button></li>`).join('')}</ol></div></div></aside>` : ''
}
function details(p){
 const facts = {Modules:p.modules,'User roles':p.roles,'Supported devices':p.platforms,'Technology stack':p.stack,Deployment:p.deployment,Customisation:p.customisation,'Pricing & licensing':p.price,'Support & maintenance':p.support}
 return `<a href="/#products">← All Products</a><section class="detail">
<div><div class="tag">${e(p.category)} · ${e(p.status)}</div><h1>${e(p.name)}</h1><p>${e(p.description)}</p>
<div class="actions">${p.slug==='beam'&&url(p.liveUrl)?`<a class="button primary" href="${url(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Open Beam ↗</a>`:contact(p.name,'Request a Demo','Request a demo')}${contact(p.name)}</div>
<p class="muted">Request a personal walkthrough and suggest a time in your message.</p></div>
<figure><img id="preview" src="${url(p.images[0])}" alt="${e(p.name)} preview 1" width="800" height="480">
<figcaption>${e(p.previewLabel)}</figcaption><div class="actions">${p.images.map((src,i)=>`<button aria-pressed="${!i}" data-image="${url(src)}">View ${i+1}</button>`).join('')}</div></figure></section>
 ${p.slug==='e-state'?estateDemo(p):''}
${p.slug==='beam'&&url(p.liveUrl)?`<div class="actions beam-links">${contact(p.name,'Request a Demo','Request a demo')}${['features','faq','privacy'].map(k=>`<a href="https://beam.andropvs.in/${k}.html">${k==='faq'?'FAQ':k==='privacy'?'Privacy':'Features'}</a>`).join('')}</div>`:''}
<div class="actions">${[[p.slug==='beam'?null:p.liveUrl,'View Live Demo · sample data'],[p.previewUrl,'Try preview · sample data'],[p.videoUrl,'Recorded walkthrough'],[p.apkEnabled && p.apkUrl,'Download demo APK']].map(([src,label])=>url(src)?`<a class="button" target="_blank" rel="noopener noreferrer" href="${url(src)}">${label} ↗</a>`:'').join('')}</div>
<section class="detail facts"><div><h2>What it solves</h2><p>${e(p.problem)}</p><h2>Key features</h2><ul>${list(p.features)}</ul></div>
<details class="specs"><summary>Technical details, pricing and support</summary><dl>${Object.entries(facts).filter(([,v])=>v).map(([k,v])=>`<dt>${k}</dt><dd>${e(v)}</dd>`).join('')}</dl></details></section>
<section><h2>Frequently asked questions</h2>${p.faq.map(([q,a])=>`<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</section>`
}
const options = values => values.map(v=>`<option>${e(v)}</option>`).join('')
function form(products){
return `<dialog aria-labelledby="formTitle"><button class="close" aria-label="Close">×</button><h2 id="formTitle">Contact Developer</h2>
<form>
<label>Full name<input name="name" required minlength="2" maxlength="120" autocomplete="name"></label>
<label>Company name (optional)<input name="company" maxlength="120" autocomplete="organization"></label>
<label>Email address<input name="email" required type="email" maxlength="200" autocomplete="email"></label>
<label id="phoneLabel"><span>Phone number (optional)</span><input name="phone" type="tel" pattern="[+0-9 \\(\\)\\-]{7,25}" autocomplete="tel"></label>
<label class="standard">Product of interest<select name="product"><option value="">General enquiry</option>${options(products.map(p=>p.name))}</select></label>
<label class="standard">Enquiry type<select name="type">${options(['Pricing enquiry','Product purchase','Request a demo','Product customisation','Custom software development','Technical support','Business partnership','Other'])}</select></label>
<label class="project">Project type<input name="projectType" required maxlength="120" placeholder="Website, app, automation…"></label>
<label class="project">Required platforms<input name="platforms" required maxlength="120"></label>
<label>Estimated budget (optional)<input name="budget" maxlength="80"></label>
<label class="project">Expected timeline<input name="timeline" required maxlength="100"></label>
<label>Preferred contact method<select name="preferred">${options(['Email','Phone','WhatsApp'])}</select></label>
<label class="wide"><span id="messageLabel">Project requirements or message</span><textarea name="message" required minlength="5" maxlength="5000" rows="3"></textarea></label>
<label class="wide project">Additional information (optional)<textarea name="additional" maxlength="2000"></textarea></label>
<input type="hidden" name="website"><div class="wide" role="alert"></div>
<button class="wide primary">Send Enquiry</button></form><div id="direct"></div><p role="status" id="result"></p></dialog>`
}
export function render(site,slug,origin){
 const p=slug && site.products.find(x=>x.slug===slug)
 const title=p?p.name+' — '+p.category+' | WebStore':'WebStore — Software products & developer services'
 const desc=p?p.description:site.copy.intro
 const canonical=origin+(p?detailLink(p):'/')
 const image=(p||site.products[0])?.images[0]
 const social=image && (image.startsWith('/')?origin+image:image)
 const schema={'@context':'https://schema.org','@type':p?'SoftwareApplication':'WebSite',name:p?p.name:'WebStore',description:desc,url:canonical,image:social}
 const c=site.contact
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${e(canonical)}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${e(canonical)}">
${social?`<meta property="og:image" content="${e(social)}">`:''}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<link rel="icon" type="image/svg+xml" href="/webstore.svg"><link rel="apple-touch-icon" href="/webstore-192.png"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/store.css"><script defer src="/app.js"></script></head>
<body data-selected="${e(p?.name)}"><header><nav><a class="logo" href="/"><img src="/webstore.svg" alt="" width="36" height="36">Web<span>Store</span></a>
<div id="links">${['Home','Products','Services','About','Contact'].map(t=>`<a href="${t==='Home'?'/':t==='Contact'?'#contact':'/#'+t.toLowerCase()}">${t}</a>`).join('')}</div>
<div class="spacer"></div>${contact(p?.name)}<button id="menu" aria-label="Menu" aria-expanded="false" aria-controls="links">☰</button></nav></header>
<main>${p?details(p):home(site)}<section id="contact"><h2>Contact the developer</h2><div class="actions">${contact(p?.name)}
${c.email?`<a href="mailto:${e(c.email)}">${e(c.email)}</a>`:''}
${c.phone?`<a href="tel:${e(c.phone)}">${e(c.phone)}</a>`:''}
${c.whatsapp?`<a id="wa" href="https://wa.me/${e(c.whatsapp.replace(/\D/g,''))}">WhatsApp</a>`:''}</div></section></main>
<footer>WebStore</footer>${form(site.products)}</body></html>`
}

