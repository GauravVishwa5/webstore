import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

test('public routes, submission safeguards, admin and content lifecycle',async t=>{
  const ADMIN_PASSWORD=randomBytes(32).toString('hex')
  const DATA_DIR=mkdtempSync(join(tmpdir(),'webstore-test-'))
  const PORT=String(20000+Math.floor(Math.random()*20000))
  const origin='http://127.0.0.1:'+PORT
  const proc=spawn(process.execPath,['server.mjs'],{cwd:import.meta.dirname,env:{...process.env,TURSO_DATABASE_URL:'',TURSO_AUTH_TOKEN:'',PORT,DATA_DIR,ADMIN_PASSWORD,SERVER_ORIGIN:'',NODE_ENV:'test'},stdio:['ignore','pipe','inherit']})
  t.after(async()=>{
    if(proc.exitCode===null){const done=once(proc,'exit');proc.kill();await done}
    rmSync(DATA_DIR,{recursive:true,force:true})
  })
  await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>{throw Error('Server exited early')})])
  let cookie=''
  async function call(path,status,data,headers={}){
    const res=await fetch(origin+path,{method:data?'POST':'GET',headers:{origin,cookie,'content-type':'application/json',...headers},body:data?JSON.stringify(data):undefined})
    assert.equal(res.status,status,path+' '+(res.status===status?'':await res.text()))
    return res
  }
  await call('/',200);await call('/sitemap.xml',200)
  for(const path of ['/data/private.sqlite','/site.json','/server.mjs','/products/missing'])await call(path,404)
  const forms='/api/enquiries',admin='/api/admin/',state=admin+'state',login=admin+'login'
  await call(state,401)
  await call(login,401,{password:'incorrect'})
  await call(login,403,{password:ADMIN_PASSWORD},{origin:'https://example.invalid'})
  const lead={name:'Example visitor',email:'visitor@example.invalid',type:'Request a demo',preferred:'Email',message:'Please arrange a demonstration.'}
  await call(forms,403,lead,{origin:'https://example.invalid'})
  for(const update of [{website:'spam'},{email:'bad'},{preferred:'Phone'},{projectType:'Mobile'},{name:{}},{message:' '}])await call(forms,400,{...lead,...update})
  await call(forms,201,lead)
  await call(forms,201,{...lead,type:'Custom software development',projectType:'Mobile',platforms:'Android',timeline:'Flexible'})
  const session=(await call(login,200,{password:ADMIN_PASSWORD})).headers.get('set-cookie')
  assert.match(session,/HttpOnly; SameSite=Strict/)
  cookie=session.split(';')[0]
  const {site,version,leads}=await (await call(state,200)).json()
  assert.equal(leads.length,2)
  for(const p of site.products)await call('/products/'+p.slug,200)
  const update={id:leads[0].id,version:1,status:'Contacted',notes:'Internal',followUp:'2030-01-01'}
  await call(admin+'lead',400,{...update,status:'Invalid'})
  await call(admin+'lead',200,update)
  await call(admin+'lead',409,update)
  assert.equal((await (await call(state,200)).json()).leads[0].notes,'Internal')
  await call(admin+'content',400,{site:{...site,categories:[]},version})
  site.copy.headline='Test headline'
  await call(admin+'content',200,{site,version})
  assert.match(await (await call('/',200)).text(),/Test headline/)
  await call(admin+'logout',200,{})
  await call(state,401)
  for(let i=0;i<12;i++)await call(forms,201,lead)
  await call(forms,429,lead)
})


