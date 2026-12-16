import {mkdirSync} from 'node:fs'
import {join} from 'node:path'

const schema=[
 "CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY,created TEXT,fields TEXT,status TEXT DEFAULT 'New',notes TEXT DEFAULT '',followUp TEXT DEFAULT '',version INTEGER DEFAULT 1)",
 "CREATE TABLE IF NOT EXISTS content(id INTEGER PRIMARY KEY,site TEXT,version INTEGER)",
 "CREATE TABLE IF NOT EXISTS access(key TEXT PRIMARY KEY,expires INTEGER,hits INTEGER)"
]

export function storage(hosted){
 const env=process.env
 const remote=hosted||env.TURSO_DATABASE_URL||env.TURSO_AUTH_TOKEN
 let db,ready
 async function execute(sql,...params){
  if(!remote){
   const stmt=db.prepare(sql)
   return stmt.columns().length?stmt.all(...params):stmt.run(...params)
  }
  const endpoint=new URL(env.TURSO_DATABASE_URL.replace(/^libsql:/,'https:'))
  if(endpoint.protocol!=='https:')throw Error('HTTPS required')
  const args=params.map(v=>({type:typeof v==='number'?'integer':'text',value:String(v)}))
  const response=await fetch(new URL('/v2/pipeline',endpoint),{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(9000),
   headers:{Authorization:'Bearer '+env.TURSO_AUTH_TOKEN,'Content-Type':'application/json'},
   body:JSON.stringify({requests:[{type:'execute',stmt:{sql,args}},{type:'close'}]})
  })
  if(!response.ok)throw Error('Database unavailable')
  const result=(await response.json()).results[0]?.response?.result
  if(!result)throw Error('Database operation failed')
  if(!result.cols.length)return {changes:result.affected_row_count}
  return result.rows.map(row=>Object.fromEntries(row.map((cell,i)=>[result.cols[i].name,cell.type==='integer'?Number(cell.value):cell.value])))
 }
 async function init(){
  if(!remote){
   const {DatabaseSync}=await import('node:sqlite')
   const dir=env.DATA_DIR||join(import.meta.dirname,'data')
   mkdirSync(dir,{recursive:true,mode:0o700})
   db=new DatabaseSync(join(dir,'private.sqlite'))
  }
  for(const sql of schema)await execute(sql)
 }
 return {
  configured:!remote||!!(env.TURSO_DATABASE_URL&&env.TURSO_AUTH_TOKEN),
  async query(...args){
   ready??=init().catch(error=>{ready=null;throw error})
   await ready
   return execute(...args)
  }
 }
}