import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {Readable} from 'node:stream'

test('hosted handler with a simulated Turso pipeline and separate instances',async t=>{
 const db=new DatabaseSync(':memory:')
 t.after(()=>db.close())
 Object.assign(process.env,{ADMIN_PASSWORD:'temporary-test-only',SERVER_ORIGIN:'',TURSO_DATABASE_URL:'',TURSO_AUTH_TOKEN:''})
 const {default:unconfigured}=await import('./api/index.mjs')
 const {createHandler}=await import('./handler.mjs')
 const host='preview.example.org'
 let cookie=''
 async function call(handler,url,status,data){
  const req=Readable.from(data?[Buffer.from(JSON.stringify(data))]:[])
  Object.assign(req,{url,method:data?'POST':'GET',headers:{host,origin:'https://'+host,cookie,'x-real-ip':'192.0.2.1','content-type':'application/json'}})
  let output
  await handler(req,{setHeader(k,v){if(k==='Set-Cookie'){assert.match(v,/Secure/);cookie=v.split(';')[0]}},writeHead(n){assert.equal(n,status,url)},end(body){output=body}})
  return output
 }
 assert.match(await call(unconfigured,'/',200),/WebStore/)
 assert.match(await call(unconfigured,'/products/beam',200),/https:\/\/beam\.andropvs\.in\/faq\.html/)
 const sitemap=await call(unconfigured,'/sitemap.xml',200)
 assert.match(sitemap,/\/products\/beam<\/loc>/)
 assert.doesNotMatch(sitemap,/beam\.andropvs\.in/)
 await call(unconfigured,'/api/enquiries',503,{})
 Object.assign(process.env,{TURSO_DATABASE_URL:'libsql://test.invalid',TURSO_AUTH_TOKEN:'fake'})
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  assert.equal(url.href,'https://test.invalid/v2/pipeline')
  const {sql,args}=JSON.parse(opts.body).requests[0].stmt
  const stmt=db.prepare(sql)
  const params=args.map(a=>a.type==='integer'?Number(a.value):a.value)
  const cols=stmt.columns()
  const result=cols.length?{cols,rows:stmt.all(...params).map(r=>Object.values(r).map(v=>({type:typeof v==='number'?'integer':'text',value:String(v)})))}:{cols,affected_row_count:stmt.run(...params).changes}
  return Response.json({results:[{response:{result}}]})
 })
 const a=createHandler(true),b=createHandler(true)
 await call(a,'/api/enquiries',201,{name:'Demo User',email:'test@example.org',type:'Request a demo',preferred:'Email',message:'Book a demo',product:'E State'})
 await call(b,'/api/admin/login',200,{password:process.env.ADMIN_PASSWORD})
 const state=JSON.parse(await call(a,'/api/admin/state',200))
 assert.equal(state.leads[0].fields.product,'E State')
 state.site.copy.headline='Updated across instances'
 delete state.site.catalogVersion
 state.site.products=state.site.products.filter(p=>p.slug!=='beam')
 await call(a,'/api/admin/content',200,state)
 assert.match(await call(b,'/',200),/Updated across instances/)
 const upgraded=JSON.parse(await call(b,'/api/admin/state',200))
 assert.equal(upgraded.site.products.filter(p=>p.slug==='beam').length,1)
 upgraded.site.products=upgraded.site.products.filter(p=>p.slug!=='beam')
 await call(b,'/api/admin/content',200,upgraded)
 await call(a,'/products/beam',404)
 const old=cookie
 await call(b,'/api/admin/logout',200,{})
 cookie=old
 await call(a,'/api/admin/state',401)
})
