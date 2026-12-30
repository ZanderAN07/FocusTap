const el=id=>document.getElementById(id)
let offset=0,s
const pad=n=>String(n).padStart(2,'0')
function duration(ms,full=false){
  const t=Math.floor(Math.max(0,ms)/1000)
  return (full||t>=3600?pad(Math.floor(t/3600))+':':'')+pad(Math.floor(t/60)%60)+':'+pad(t%60)
}
function time(ms){const d=new Date(ms);return pad(d.getHours())+':'+pad(d.getMinutes())}
function tick(){
  if(!s)return
  const now=Date.now()
  el('timer').textContent=duration(s.mode==='idle'?0:now-s.since,true)
  const live=s.mode==='focus'?Math.max(0,Math.min(now,s.until)-Math.max(s.day,s.since)):0
  el('sum').textContent=duration(s.total+live)
  if(!offset && now>=s.until)render()
}
function key(p){return s.mac?p.replace('Control','⌃').replace('Alt','⌥').replace('Shift','⇧').replaceAll('+',''):p.replace('Control','Ctrl')+'+'}
async function render(){
  s=await api.read(offset)
  const t=texts[s.locale]
  document.documentElement.lang=s.locale
  localize(el('settings').open?draftText():t)
  applyAppearance(el('settings').open?readOptions():s)
  el('hide').title=t.hide
  el('stop').title=t.stop
  el('stop').setAttribute('aria-label',t.stop)
  const index=['idle','focus','away'].indexOf(s.mode)
  document.body.className=s.mode
  el('mode').textContent=index?t.modes[index]:'FocusTap'
  el('toggle').textContent=t.actions[index]
  el('stop').hidden=!index
  el('toggle').title=key(s.prefix)+s.toggleKey
  el('warning').textContent=s.failed.length?t.warning+s.failed.join(', '):''
  el('date').textContent=offset?new Date(s.day).toLocaleDateString(s.locale):t.today
  el('next').disabled=!offset
  el('today').hidden=!offset
  el('median').textContent=s.rows.length?duration(s.median):'—'
  el('count').textContent=s.rows.filter(r=>r.reason!==null).length
  tick()
  const list=el('list')
  list.replaceChildren()
  if(!s.rows.length){
    const empty=document.createElement('div')
    empty.className='empty'
    empty.textContent=offset?t.empty:t.hint+key(s.prefix)+s.toggleKey
    list.append(empty)
  }
  for(const r of s.rows){
    const row=document.createElement('div')
    row.className='row'
    const label=document.createElement('span'),len=document.createElement('b')
    label.textContent=time(r.start)+' – '+time(r.end)
    if(s.showRecovery&&r.resume!==null){
      const sub=document.createElement('small')
      sub.textContent=t.recovery+duration(r.resume-r.end)
      label.append(document.createElement('br'),sub)
    }
    len.textContent=duration(r.end-r.start)
    row.append(label,len)
    if(r.reason!==null){
      const input=document.createElement('input')
      input.value=r.custom?r.reason:t.reasons[s.reasons.indexOf(r.reason)]||r.reason
      input.title=input.value
      input.maxLength=80
      input.onfocus=()=>{api.act('editing',true);input.select()}
      input.onblur=()=>api.act('editing',false)
      input.onchange=()=>api.act('edit',{id:r.id,text:input.value})
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()}
      row.append(input)
    }else row.append(Object.assign(document.createElement('small'),{textContent:t.done}))
    const remove=document.createElement('button')
    remove.className='removeRow'
    remove.title=t.deleteRecord
    remove.setAttribute('aria-label',t.deleteRecord+' '+time(r.start)+' – '+time(r.end))
    remove.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>'
    remove.onclick=()=>{
      document.querySelector('.cancelRemoval')?.click()
      const cancel=document.createElement('button'),confirm=document.createElement('button')
      cancel.className='cancelRemoval'
      cancel.textContent=t.cancel
      confirm.className='confirmRemoval'
      confirm.textContent=t.deleteRecord
      const field=remove.previousElementSibling
      field.hidden=remove.hidden=true
      cancel.onclick=()=>{
        field.hidden=remove.hidden=false
        cancel.remove()
        confirm.remove()
        remove.focus({preventScroll:true})
      }
      confirm.onclick=()=>{
        confirm.disabled=true
        api.act('removeRow',{id:r.id,start:r.start,end:r.end})
      }
      row.append(confirm,cancel)
      cancel.focus({preventScroll:true})
    }
    row.append(remove)
    list.append(row)
  }
}
for(const id of ['toggle','stop','hide','quit'])el(id).onclick=()=>api.act(id)
for(const [id,delta] of [['prev',-1],['next',1],['today',0]])el(id).onclick=()=>{
  offset=delta?Math.min(0,offset+delta):0
  render()
}
function localize(t){
  for(const item of document.querySelectorAll('[data-t]'))item.textContent=t[item.dataset.t]
  el('reset').title=t.resetTip
}
const draftText=()=>texts[el('lang').value]||texts[s.systemLocale]
function page(name){
  for(const tab of document.querySelectorAll('[data-page]')){
    const active=tab.dataset.page===name
    tab.classList.toggle('active',active)
    el(tab.dataset.page).hidden=!active
  }
  document.querySelector('.pages').scrollTop=0
}
for(const tab of document.querySelectorAll('[data-page]'))tab.onclick=()=>page(tab.dataset.page)
let slots=[]
function drawSlots(){
  const t=draftText()
  el('slots').replaceChildren()
  slots.forEach((value,i)=>{
    const div=document.createElement('div')
    const input=document.createElement('input')
    const label=typeof value==='number'?t.reasons[value]:value
    input.value=label
    input.placeholder=t.newReason
    input.maxLength=32
    input.oninput=()=>slots[i]=input.value===label?value:input.value
    const up=document.createElement('button'),remove=document.createElement('button')
    up.textContent='↑'
    up.title=t.up
    up.disabled=i===0
    up.onclick=()=>{[slots[i-1],slots[i]]=[slots[i],slots[i-1]];drawSlots()}
    remove.textContent='×'
    remove.title=t.remove
    remove.onclick=()=>{slots.splice(i,1);drawSlots()}
    div.append(Object.assign(document.createElement('b'),{textContent:i+1}),input,up,remove)
    el('slots').append(div)
  })
  el('add').disabled=slots.length>=9
}
el('add').onclick=()=>{
 slots.push('')
 drawSlots()
 el('slots').lastChild.querySelector('input').focus()
}
function applyAppearance(p){
 document.documentElement.style.colorScheme=p.theme==='system'?'light dark':p.theme
 document.querySelector('header i').style.backgroundColor=s.mode==='focus'?p.focusColor:s.mode==='away'?p.awayColor:''
 for(const k of ['Sum','Median','Count']){
   const b=el(k.toLowerCase())
   b.hidden=b.previousElementSibling.hidden=!p['show'+k]
 }
 document.querySelector('footer').hidden=!(p.showSum||p.showMedian||p.showCount)
}
function readOptions(){
 const draft={slots}
 for(const [k,v] of Object.entries(defaults)){
   if(k==='slots')continue
   draft[k]=typeof v==='boolean'?el(k).checked:typeof v==='number'?Number(el(k).value):el(k).value
 }
 return draft
}
function preview(){
 const draft=readOptions()
 applyAppearance(draft)
 el('widthValue').textContent=draft.stripWidth+' px'
 el('delayValue').textContent=draft.delay+' ms'
 el('duplicate').hidden=draft.toggleKey!==draft.endKey
 el('save').disabled=!el('duplicate').hidden
 el('position').disabled=draft.side==='off'
 el('slots').hidden=el('add').hidden=!draft.numbers
}
function populate(p){
 for(const k of ['prefix','toggleKey','endKey']){
   el(k).replaceChildren(...choices[k].map(v=>new Option(k==='prefix'?key(v).replace(/\+$/,''):v,v)))
 }
 for(const [k,v] of Object.entries(defaults)){
   if(k!=='slots')el(k)[typeof v==='boolean'?'checked':'value']=p[k]
 }
 slots=p.slots.slice()
 localize(draftText())
 drawSlots()
 preview()
}
el('settings').oninput=preview
el('lang').onchange=()=>{localize(draftText());drawSlots()}
el('reset').onclick=()=>populate(defaults)
el('cancel').onclick=()=>{el('settings').close();applyAppearance(s);localize(texts[s.locale])}
el('settings').onclose=()=>{api.act('editing',false);localize(texts[s.locale]);applyAppearance(s)}
el('prefs').onclick=()=>{
 api.act('editing',true)
 populate(s)
 page('general')
 el('settings').showModal()
}
el('save').onclick=()=>{
 api.act('config',readOptions())
 el('settings').close()
}
document.onkeydown=e=>{
  if(e.key!=='Escape'||el('settings').open)return
  const cancel=document.querySelector('.cancelRemoval')
  if(cancel)cancel.click()
  else api.act('hide')
}
api.onChange(render)
setInterval(tick,1000)
render()
