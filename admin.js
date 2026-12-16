'use strict'
const $=id=>document.getElementById(id)
const main=document.querySelector('main')
let state,current,section
function notice(message){ $('notice').textContent=message }
async function api(path,data){
  const res=await fetch('/api/admin/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
  const result=await res.json()
  if(res.status===401){main.hidden=true;$('login').hidden=false}
  if(!res.ok)throw Error(result.error||'Could not complete the request.')
  return result
}
function run(fn){return async event=>{
  event?.preventDefault()
  notice('')
  try{await fn()}catch(e){notice(e.message)}
}}
function populate(id,values){$(id).replaceChildren(...values.map(v=>new Option(v,v)))}
function read(row){
  current=row
  $('title').textContent=row?.fields.name||'Select an enquiry'
  $('fields').replaceChildren()
  $('update').hidden=!row
  for(const btn of $('list').children)btn.setAttribute('aria-pressed',String(row?.id===Number(btn.dataset.id)))
  if(!row)return
  for(const [key,value] of Object.entries({received:new Date(row.created).toLocaleString(),...row.fields})){
    if(!value)continue
    const label=document.createElement('dt'),detail=document.createElement('dd')
    label.textContent=key[0].toUpperCase()+key.slice(1).replace(/[A-Z]/g,' $&')
    detail.textContent=value
    $('fields').append(label,detail)
  }
  $('stage').value=row.status
  $('date').value=row.followUp
  $('notes').value=row.notes
}
function list(){
  const rows=state.leads.filter(r=>$('filter').selectedIndex===0||r.status===$('filter').value)
  $('total').textContent=rows.length+' matching requests'
  $('list').replaceChildren(...rows.map(row=>{
    const btn=document.createElement('button')
    btn.textContent=[row.fields.name,row.fields.projectType||row.fields.product||row.fields.type,row.status,row.followUp?'Follow up '+row.followUp:''].filter(Boolean).join('\n')
    btn.dataset.id=row.id
    btn.onclick=()=>{notice('');read(row)}
    return btn
  }))
  read(rows.find(r=>r.id===current?.id)||rows[0])
}
function edit(){
  section=$('section').value
  $('json').value=JSON.stringify(state.site[section],null,2)
}
async function load(){
  state=await api('state')
  $('login').hidden=true;main.hidden=false
  const filter=$('filter').value
  populate('filter',['All stages',...state.steps])
  if(filter)$('filter').value=filter
  populate('stage',state.steps)
  populate('section',Object.keys(state.site))
  if(section)$('section').value=section
  list();edit()
}
$('login').onsubmit=run(async()=>{
  const password=$('password').value
  $('password').value=''
  await api('login',{password})
  await load()
})
$('logout').onclick=run(async()=>{await api('logout',{});location.replace('/admin')})
$('filter').onchange=list
$('reload').onclick=run(load)
$('update').onsubmit=run(async()=>{
  const change={id:current.id,version:current.version,status:$('stage').value,notes:$('notes').value,followUp:$('date').value}
  await api('lead',change)
  Object.assign(state.leads.find(r=>r.id===change.id),change,{version:change.version+1})
  list();notice('Enquiry saved.')
})
function tab(editing){
  notice('')
  $('inbox').hidden=editing;$('editor').hidden=!editing
  $('showEditor').setAttribute('aria-pressed',String(editing))
  $('showInbox').setAttribute('aria-pressed',String(!editing))
}
$('showInbox').onclick=()=>tab(false)
$('showEditor').onclick=()=>tab(true)
$('discard').onclick=edit
$('section').onchange=()=>{
  if($('json').value!==JSON.stringify(state.site[section],null,2)&&!confirm('Discard unsaved edits?')){$('section').value=section;return}
  notice('');edit()
}
$('editor').onsubmit=run(async()=>{
  const site={...state.site,[section]:JSON.parse($('json').value)}
  const result=await api('content',{site,version:state.version})
  state.site=site;state.version=result.version
  edit();notice('Published. Refresh the website to see your changes.')
})
load().catch(e=>{if(e.message!=='Sign in again.')notice(e.message)})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

