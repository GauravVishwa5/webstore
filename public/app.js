const $=selector=>document.querySelector(selector)
const all=selector=>Array.from(document.querySelectorAll(selector))
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#links').classList.toggle('open'))
function collapse(){
 $('#links').classList.remove('open')
 $('#menu').setAttribute('aria-expanded','false')
}
$('#links').onclick=collapse
document.addEventListener('keydown',event=>{if(event.key==='Escape')collapse()})
all('[data-home]').forEach(button=>button.onclick=()=>{
 const name=button.querySelector('span').textContent
 all('[data-home]').forEach(b=>b.setAttribute('aria-pressed',b===button))
 $('.listing img').src='/'+button.dataset.home+'.svg'
 $('.listing img').alt='Illustration of '+name
 $('.listing strong').textContent=name
 $('.listing span').textContent=button.dataset.info
})
if($('#grid')){
 const cards=all('.card'), filters=all('#filters button')
 let active=0,onlySaved=false
 const saved=new Set(),pair=new Set()
 const key='webstore.saved.v1'
 try{
  const ids=JSON.parse(localStorage.getItem(key)||'[]')
  cards.forEach(card=>{if(Array.isArray(ids)&&ids.includes(card.dataset.id))saved.add(card.dataset.id)})
 }catch{}
 function refreshSaves(){
  $('#saved').textContent='Saved ('+saved.size+')'
  $('#saved').setAttribute('aria-pressed',onlySaved)
  for(const card of cards){
   const button=card.querySelector('.save'),on=saved.has(card.dataset.id)
   button.setAttribute('aria-pressed',on)
   button.title=on?'Remove from saved':'Save product'
  }
  $('#empty p').textContent=onlySaved&&!saved.size?'Use the bookmark on a product to save it here.':'No products match these filters.'
 }
 $('#saved').onclick=()=>{onlySaved=!onlySaved;refreshSaves();filter()}
 function compareState(){
  $('#tray').hidden=!pair.size
  $('#tray span').textContent=Array.from(pair,c=>c.dataset.name).join(' + ')+(pair.size===1?' · Choose one more product':'')
  $('#compareNow').disabled=pair.size!==2
  for(const card of cards){
   const box=card.querySelector('.compare input')
   box.checked=pair.has(card)
   box.disabled=pair.size===2&&!box.checked
  }
 }
 for(const card of cards){
  card.querySelector('.save').onclick=()=>{
   const id=card.dataset.id
   if(saved.has(id))saved.delete(id);else saved.add(id)
   try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}
   refreshSaves()
   if(onlySaved){filter();$('#saved').focus()}
  }
  card.querySelector('.compare input').onchange=event=>{
   if(event.target.checked)pair.add(card);else pair.delete(card)
   compareState()
  }
 }
 $('#clearPair').onclick=()=>{pair.clear();compareState();$('#saved').focus()}
 $('#compareNow').onclick=()=>{
  const panel=document.createElement('dialog')
  panel.className='comparison'
  panel.setAttribute('aria-label','Product comparison')
  panel.innerHTML='<button class="close" aria-label="Close comparison">×</button><h2>Compare products</h2><table><thead><tr></tr></thead><tbody></tbody></table>'
  const items=[...pair]
  for(const item of items){
   const cell=document.createElement('th')
   cell.scope='col'
   const link=item.querySelector('.content a.button').cloneNode()
   link.textContent=item.dataset.name
   cell.append(link)
   panel.querySelector('tr').append(cell)
  }
  for(const [label,get] of [['Availability',c=>c.querySelector('small').textContent],['Platforms',c=>c.dataset.platform],['Key features',c=>[...c.querySelectorAll('li')].map(li=>li.textContent).join(' · ')],['Technology',c=>c.dataset.stack],['Pricing',c=>c.querySelector('.terms b').textContent]]){
   const body=panel.querySelector('tbody')
   const heading=document.createElement('th')
   heading.colSpan=2
   heading.textContent=label
   body.insertRow().append(heading)
   const row=body.insertRow()
   items.forEach(c=>{row.insertCell().textContent=get(c)||'Ask the developer'})
  }
  panel.querySelector('button').onclick=()=>panel.close()
  panel.onclose=()=>panel.remove()
  document.body.append(panel)
  panel.showModal()
 }
 refreshSaves()
 compareState()
 function filter(){
  const query=$('#search').value.trim().toLowerCase()
  const direction=[0,1,-1][$('#sort').selectedIndex]
  const sorted=cards.slice().sort((a,b)=>direction*a.dataset.name.localeCompare(b.dataset.name))
  let count=0
  for(const item of sorted){
   const categories=JSON.parse(item.dataset.categories)
   item.hidden=(onlySaved&&!saved.has(item.dataset.id))||!!(active&&!categories.includes(filters[active].textContent)) ||
    !(item.textContent+' '+categories.join(' ')).toLowerCase().includes(query)
   if(!item.hidden)count++
   $('#grid').append(item)
  }
  $('#count').textContent='('+count+')'
  $('#empty').hidden=!!count
 }
 filters.forEach((button,i)=>button.onclick=()=>{
  active=i
  $('#category').selectedIndex=i
  filters.forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})
  filter()
 })
 $('#category').onchange=()=>filters[$('#category').selectedIndex].click()
 $('#search').oninput=$('#sort').onchange=filter
 $('#reset').onclick=()=>{onlySaved=false;refreshSaves();$('#search').value='';filters[0].click();$('#search').focus()}
 filter()
}
all('[data-image]').forEach((button,i)=>button.onclick=()=>{
 $('#preview').src=button.dataset.image
 $('#preview').alt=document.body.dataset.selected+' preview '+(i+1)
 all('[data-image]').forEach(b=>b.setAttribute('aria-pressed',b===button))
})
const dialog=$('dialog'), form=$('form'), fields=form.elements
const wa=$('#wa')
const base=wa?.href
function whatsapp(link,product){
 if(link)link.href=base+'?text='+encodeURIComponent(product?
 'Hello, I am interested in '+product+'. I would like to know more about its features, pricing and demonstration.':
 'Hello, I would like to discuss a software project.')
}
whatsapp(wa,document.body.dataset.selected)
all('#contact a').forEach(a=>{const link=a.cloneNode(true);link.removeAttribute('id');$('#direct').append(link)})
fields.product.onchange=()=>whatsapp($('#direct a[href^="https://wa.me"]'),fields.product.value)
fields.preferred.onchange=()=>{
 fields.phone.required=fields.preferred.value!=='Email'
 $('#phoneLabel span').textContent='Phone number'+(fields.phone.required?'':' (optional)')
}
$('.close').onclick=()=>dialog.close()
all('[data-product],[data-project],[data-service]').forEach(b=>b.onclick=()=>{
 collapse()
 const project=b.hasAttribute('data-project')||!!b.dataset.service
 form.reset()
 form.hidden=false
 $('#result').textContent=$('[role=alert]').textContent=''
 $('#formTitle').textContent=project?'Discuss Your Project':b.dataset.type?'Request a Demo':'Contact Developer'
 $('#messageLabel').textContent=project?'Business requirements':'Project requirements or message'
 all('.standard,.project').forEach(label=>{
  label.hidden=label.classList.contains('project')!==project
  label.querySelector('select,input,textarea').disabled=label.hidden
 })
 fields.product.value=b.dataset.product||''
 fields.type.value=b.dataset.type||(b.dataset.product?'Pricing enquiry':'Other')
 fields.projectType.value=b.dataset.service||''
 fields.preferred.onchange()
 fields.product.onchange()
 dialog.showModal()
 fields.namedItem('name').focus()
})
form.onsubmit=async event=>{
 event.preventDefault()
 const submit=$('form button'),error=$('[role=alert]')
 if(submit.disabled)return
 const data=Object.fromEntries(new FormData(form))
 if(data.projectType)data.type='Custom software development'
 error.textContent=''
 submit.disabled=true
 submit.textContent='Sending…'
 $('.close').disabled=true
 dialog.oncancel=e=>e.preventDefault()
 try{
  const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
  const result=await response.json()
  if(!response.ok||!result.ok){error.textContent=result.error||'Unable to save your enquiry. Please try again.';return}
  form.hidden=true
  $('#result').textContent='Thank you. Your enquiry has been saved.'
 }catch{error.textContent='Could not confirm submission. Please check your connection.'}
 finally{
  dialog.oncancel=null
  $('.close').disabled=submit.disabled=false
  submit.textContent='Send Enquiry'
  if(form.hidden)$('.close').focus()
 }
}
