const $=selector=>document.querySelector(selector)
const all=selector=>Array.from(document.querySelectorAll(selector))
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#links').classList.toggle('open'))
function collapse(){
 $('#links').classList.remove('open')
 $('#menu').setAttribute('aria-expanded','false')
}
$('#links').onclick=collapse
document.addEventListener('keydown',event=>{if(event.key==='Escape')collapse()})
if($('#grid')){
 const cards=all('.card'), filters=all('#filters button')
 let active=0
 function filter(){
  const query=$('#search').value.trim().toLowerCase()
  const direction=[0,1,-1][$('#sort').selectedIndex]
  const sorted=cards.slice().sort((a,b)=>direction*a.dataset.name.localeCompare(b.dataset.name))
  let count=0
  for(const item of sorted){
   const categories=JSON.parse(item.dataset.categories)
   item.hidden=!!(active&&!categories.includes(filters[active].textContent)) ||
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
 $('#reset').onclick=()=>{$('#search').value='';filters[0].click();$('#search').focus()}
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
