import {storage} from './storage.mjs'
import {readFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {randomBytes, timingSafeEqual, createHash} from 'node:crypto'
import {join, extname} from 'node:path'
import {render} from './render.mjs'

const root=import.meta.dirname, env=process.env, port=Number(env.PORT||4173)
const password=env.ADMIN_PASSWORD||''
const defaults=JSON.parse(readFileSync(join(root,'site.json'),'utf8').replace(/^\uFEFF/,''))
const steps=['New','Contacted','Demo Scheduled','Proposal Sent','In Discussion','Converted','Closed']
function check(ok,message='Check the submitted fields.',status=400) {
  if(!ok)throw Object.assign(Error(message),{status})
}
const object=v=>v && typeof v==='object' && !Array.isArray(v)
const validEmail=v=>/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v)
const validPhone=v=>/^\+?[\d ().-]+$/.test(v)&&/^\d{7,15}$/.test(v.replace(/\D/g,''))
async function body(req,max=40000){
  check(req.headers['content-type']?.split(';')[0]==='application/json','JSON required.',415)
  if(req.readableEnded && req.body!==undefined){
    check(object(req.body))
    check(Buffer.byteLength(JSON.stringify(req.body))<=max,"Request too large.",413)
    return req.body
  }
  const chunks=[]
  let size=0
  for await(const chunk of req){
    size+=chunk.length
    check(size<=max,'Request too large.',413)
    chunks.push(chunk)
  }
  let parsed
  try{parsed=JSON.parse(Buffer.concat(chunks).toString())}catch{}
  check(object(parsed))
  return parsed
}
function validateEnquiry(input) {
  check(!input.website)
  const fields={}
  for(const [key,max] of Object.entries({name:120,company:180,email:254,phone:36,product:180,type:90,budget:120,message:5000,preferred:30,projectType:180,platforms:500,timeline:160,additional:5000})){
    let v=input[key]??''
    if(key==='platforms'&&Array.isArray(v)&&v.every(x=>typeof x==='string'))v=v.join(', ')
    check(typeof v==='string' && v.length<=max && !v.includes('\0'),'Please check '+key+' (maximum '+max+' characters).')
    fields[key]=v.trim()
  }
  const {name,email,phone,type,message,preferred,projectType,platforms,timeline}=fields
  check(name.length>=2&&validEmail(email),'Enter your full name and a valid email address.')
  check(message.length>=5,'Please describe your requirements in at least five characters.')
  check(/^(email|phone|whatsapp)$/i.test(preferred),'Choose how we should contact you.')
  check((!phone&&/^email$/i.test(preferred))||validPhone(phone),'Enter a valid phone number with 7 to 15 digits.')
  check(/^(product purchase|request a demo|pricing enquiry|product customisation|custom software development|technical support|business partnership|other)$/i.test(type),'Choose an enquiry type.')
  if(projectType)check(platforms&&timeline,'Please specify required platforms and expected timeline.')
  return fields
}
function validateSite(next){
  check(object(next)&&object(next.copy)&&object(next.contact)&&['categories','products','services'].every(k=>Array.isArray(next[k])),'Missing a content section.')
  const text=v=>typeof v==='string' && v.trim().length>0
  check(next.categories[0]==="All Products"&&next.categories.every(text)&&new Set(next.categories).size===next.categories.length,'Use unique category names.')
  check(next.services.every(s=>Array.isArray(s)&&s.length===2&&s.every(text)),'Each service needs a title and description.')
  const {phone,email,whatsapp}=next.contact
  check([phone,email,whatsapp].every(v=>typeof v==='string')&&(!email||validEmail(email))&&(!phone||validPhone(phone))&&(!whatsapp||validPhone(whatsapp)),'Check your contact fields. Use empty strings to disable methods.')
  check(Object.keys(defaults.copy).every(k=>text(next.copy[k])),'Complete each website text field.')
  const slugs=new Set()
  for(const p of next.products){
    check(object(p)&&text(p.name)&&text(p.slug)&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)&&!slugs.has(p.slug),'Use a name and a unique lowercase URL slug for each product.')
    slugs.add(p.slug)
    const safeUrl=v=>text(v)&&/^(https:\/\/|\/(?!\/))[^\\\s]+$/.test(v)
    check(Array.isArray(p.images)&&p.images.length&&p.images.every(safeUrl),'Provide at least one image via a local path or HTTPS.')
    check(Array.isArray(p.features)&&p.features.length&&p.features.every(text),'Enter each feature as text.')
    check(Array.isArray(p.categories)&&p.categories.every(c=>next.categories.includes(c)),'Choose existing product categories.')
    check(Array.isArray(p.faq)&&p.faq.every(f=>Array.isArray(f)&&f.length===2&&f.every(text)),'Each FAQ needs a question and answer.')
    for(const k of ['liveUrl','previewUrl','videoUrl','apkUrl','downloadUrl'])check(!p[k]||safeUrl(p[k]),'Use HTTPS or local paths for '+k)
    check(p.apkEnabled===undefined||typeof p.apkEnabled==='boolean','apkEnabled must be true or false.')
    check(p.downloadLabel===undefined||text(p.downloadLabel),'Use text for downloadLabel.')
    check(p.installSteps===undefined||(Array.isArray(p.installSteps)&&p.installSteps.every(text)),'Use text items for installSteps.')
    for(const [k,v] of Object.entries(defaults.products[0]||{})){
      if(['previewUrl','videoUrl','liveUrl','apkUrl','apkEnabled','downloadUrl','downloadLabel','installSteps'].includes(k))continue
      if(Array.isArray(v))check(Array.isArray(p[k]),'Expected a list for '+k)
      else if(typeof v==='string')check(typeof p[k]==='string','Expected text for '+k)
    }
  }
  const inspect=(v,depth=0)=>{
    check(depth<12,'Too many nested fields.')
    if(typeof v==='string')check(!/^(javascript|vbscript|data|file|http):/i.test(v.replace(/[\s\u0000-\u001f]/g,'')),'Use HTTPS links or local paths.')
    if(v&&typeof v==='object')for(const val of Object.values(v))inspect(val,depth+1)
  }
  inspect(next)
  try{for(const slug of ['',...slugs])render(next,slug,'https://example.invalid')}catch{check(false,'Cannot render this content. Check product fields and lists.')}
}
const hash=s=>createHash('sha256').update(s).digest()
const mime={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.avif':'image/avif','.woff2':'font/woff2','.mp4':'video/mp4','.apk':'application/vnd.android.package-archive','.zip':'application/zip','.html':'text/html'}
export function createHandler(hosted=false){
 const external=env.SERVER_ORIGIN && new URL(env.SERVER_ORIGIN)
 if(external && external.protocol!=='https:' || !hosted && env.NODE_ENV==='production' && !external)throw Error('Set HTTPS SERVER_ORIGIN')
 const {configured,query}=storage(hosted)
 const sessionKey=token=>'session:'+hash(password+':'+token).toString('hex')
 async function allow(key,max){
  const now=Date.now()
  await query('DELETE FROM access WHERE expires<=?',now)
  const [row]=await query('INSERT INTO access VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits',hash(key).toString('hex'),now+600000)
  return row.hits<=max
 }
 return async(req,res)=>{
  const send=(status,value,type='application/json')=>{
    res.writeHead(status,{'Content-Type':type+(type.startsWith('text/')?'; charset=utf-8':'')})
    res.end(type==='application/json'?JSON.stringify(value):value)
  }
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' https:; frame-src 'self' https:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'")
  if(hosted||external)res.setHeader('Strict-Transport-Security','max-age=31536000')
  try{
    const host=req.headers.host
    check(hosted?/^[a-z0-9.-]+$/i.test(host):external?host===external.host:['127.0.0.1:'+port,'localhost:'+port].includes(host),'Invalid host.',403)
    const origin=hosted?'https://'+host:external?.origin||'http://'+host
    const canonical=external?.origin||origin
    const path=new URL(req.url,origin).pathname
    const ip=(hosted||external)&&req.headers['x-real-ip']||req.socket.remoteAddress
    const post=req.method==='POST'
    check(post||['HEAD','GET'].includes(req.method),'Method unavailable.',405)
    if(post)check(req.headers.origin===origin,'Submit from the website.',403)
    const needsDB=post||path.startsWith('/api/admin/')||path==='/admin'
    check(configured||!needsDB,'Enquiries and administration require database configuration.',503)
    const dynamic=needsDB||path==='/'||path.startsWith('/products/')||path==='/sitemap.xml'
    const [saved]=configured&&dynamic?await query('SELECT * FROM content WHERE id=1'):[]
    const site=saved?JSON.parse(saved.site):defaults
    // Merge into older admin snapshots until their next explicit save.
    // The version marker lets later edits (including removal) take precedence.
    if(saved && (site.catalogVersion??1)<4){
      if((site.catalogVersion??1)<2 && !site.products.some(p=>p.slug==='beam')){
        const beam=defaults.products.find(p=>p.slug==='beam')
        if(beam)site.products.unshift({...beam,categories:beam.categories.filter(c=>site.categories.includes(c))})
      }
      if(!site.categories.includes('Chrome Extensions'))site.categories.splice(1,0,'Chrome Extensions')
      const velDef=defaults.products.find(p=>p.slug==='velocity')
      const existingVel=site.products.find(p=>p.slug==='velocity')
      if(!existingVel && velDef){
        const idx=site.products.findIndex(p=>p.slug==='beam')
        site.products.splice(idx>=0?idx+1:0,0,{...velDef,categories:velDef.categories.filter(c=>site.categories.includes(c))})
      }else if(existingVel && velDef && (site.catalogVersion??1)<4){
        existingVel.downloadUrl=velDef.downloadUrl
        existingVel.downloadLabel=velDef.downloadLabel
        existingVel.installSteps=velDef.installSteps
      }
      site.catalogVersion=4
    }
    const version=saved?.version||0
    if(path==='/api/enquiries'&&post){
      check(await allow('form:'+ip,20),'Please wait ten minutes before trying again.',429)
      const fields=validateEnquiry(await body(req))
      check(!fields.product||site.products.some(p=>p.name===fields.product),"Choose an available product.")
      await query('INSERT INTO leads(created,fields) VALUES(?,?)',new Date().toISOString(),JSON.stringify(fields))
      return send(201,{ok:true})
    }
    if(path==='/admin'||path==='/admin.js'||path.startsWith('/api/admin/')){
      res.setHeader('X-Robots-Tag','noindex')
      res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'")
      check(password.length>=16,'Administration disabled.',404)
      if(!post&&(path==='/admin'||path==='/admin.js'))return send(200,await readFile(join(root,path==='/admin'?'admin.html':'admin.js')),path==='/admin'?'text/html':'text/javascript')
      const sid=req.headers.cookie?.match(/(?:^|;\s*)wsadmin=([a-f0-9]{64})(?:;|$)/)?.[1]
      const cookie=(token,age)=>res.setHeader('Set-Cookie','wsadmin='+token+'; Path=/api/admin/; Max-Age='+age+'; HttpOnly; SameSite=Strict'+(hosted||external?'; Secure':''))
      if(post&&path==='/api/admin/login'){
        check(await allow('login:'+ip,8)&&await allow('login:all',80),'Try again in ten minutes.',429)
        const input=await body(req,2000)
        check(typeof input.password==='string'&&timingSafeEqual(hash(password),hash(input.password)),'Sign-in failed.',401)
        const token=randomBytes(32).toString('hex')
        if(sid)await query('DELETE FROM access WHERE key=?',sessionKey(sid))
        await query('INSERT INTO access VALUES(?,?,0)',sessionKey(token),Date.now()+3600000)
        cookie(token,3600)
        return send(200,{ok:true})
      }
      check(sid&&(await query('SELECT expires FROM access WHERE key=?',sessionKey(sid)))[0]?.expires>Date.now(),'Sign in again.',401)
      if(post&&path==='/api/admin/logout'){
        if(sid)await query('DELETE FROM access WHERE key=?',sessionKey(sid));cookie('',0)
        return send(200,{ok:true})
      }
      if(!post&&path==='/api/admin/state'){
        const leads=(await query('SELECT * FROM leads ORDER BY id DESC')).map(row=>({...row,fields:JSON.parse(row.fields)}))
        return send(200,{site,version,steps,leads})
      }
      if(post&&path==='/api/admin/content'){
        const input=await body(req,1000000)
        check(input.version===version,'Content has changed. Reload before saving.',409)
        validateSite(input.site)
        const result=await query('INSERT INTO content VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET site=excluded.site,version=excluded.version WHERE content.version=?',JSON.stringify(input.site),version+1,version)
        check(result.changes,'Content has changed. Reload before saving.',409)
        return send(200,{ok:true,version:version+1})
      }
      if(post&&path==='/api/admin/lead'){
        const {notes,status,followUp,id,version}=await body(req)
        check(Number.isSafeInteger(id)&&Number.isSafeInteger(version)&&steps.includes(status)&&typeof notes==='string'&&notes.length<=5000&&typeof followUp==='string')
        check(!followUp||(/^\d{4}-\d{2}-\d{2}$/.test(followUp)&&Number.isFinite(Date.parse(followUp))&&new Date(followUp).toISOString().slice(0,10)===followUp),'Invalid date.')
        check((await query('UPDATE leads SET notes=?,status=?,followUp=?,version=version+1 WHERE id=? AND version=?',notes,status,followUp,id,version)).changes,'Enquiry changed. Reload before saving.',409)
        return send(200,{ok:true})
      }
    }
    if(!post){
      if(path==='/'||site.products.some(p=>path==='/products/'+p.slug))return send(200,render(site,path.slice(10),canonical),'text/html')
      if(path==='/sitemap.xml')return send(200,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...site.products.map(p=>'/products/'+p.slug)].map(p=>'<url><loc>'+canonical+p+'</loc></url>').join('')+'</urlset>','application/xml')
      if(path==='/robots.txt')return send(200,'User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: '+canonical+'/sitemap.xml','text/plain')
      const type=mime[extname(path)]
      if(type&&/^\/(?:[\w-]+\/)*[\w-][\w.-]*$/.test(path)){
        if(type==='text/html')res.setHeader('Content-Security-Policy', "sandbox allow-scripts; default-src 'none'; img-src data: 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'")
        const file=await readFile(join(root,'public',path))
        if(extname(path)==='.zip')res.setHeader('Content-Disposition','attachment; filename="'+path.split('/').pop()+'"')
        res.setHeader('Cache-Control','public, max-age=120, must-revalidate')
        return send(200,file,type)
      }
    }
    return send(404,'Page not found. <a href="/">Return home</a>','text/html')
  }catch(err){
    if(err.code==='ENOENT')return send(404,'Not found','text/plain')
    if(!err.status)console.error(err.code||err.name)
    send(err.status||500,{error:err.status?err.message:'Unable to complete the request. Please try again.'})
  }
 }
}
