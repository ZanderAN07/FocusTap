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
  localize(t)
  el('hide').title=t.hide
  el('stop').title=t.stop
  el('stop').setAttribute('aria-label',t.stop)
  const index=['idle','focus','away'].indexOf(s.mode)
  document.body.className=s.mode
  el('mode').textContent=index?t.modes[index]:'FocusTap'
  el('toggle').textContent=t.actions[index]
  el('stop').hidden=!index
  el('toggle').title=key(s.prefix)+'Space'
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
    empty.textContent=offset?t.empty:t.hint+key(s.prefix)+'Space'
    list.append(empty)
  }
  for(const r of s.rows){
    const row=document.createElement('div')
    row.className='row'
    const label=document.createElement('span'),len=document.createElement('b')
    label.textContent=time(r.start)+' – '+time(r.end)
    if(r.resume!==null){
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
  el('tags').textContent=t.reasons.slice(1).map((r,i)=>(i+1)+' '+r).join(' · ')
}
el('lang').onchange=()=>localize(texts[el('lang').value]||texts[s.systemLocale])
el('side').onchange=()=>el('position').disabled=el('side').value==='off'
el('cancel').onclick=()=>el('settings').close()
el('settings').onclose=()=>{api.act('editing',false);localize(texts[s.locale])}
el('prefs').onclick=()=>{
  api.act('editing',true)
  for(const k of ['lang','side','position'])el(k).value=s[k]
  el('side').onchange()
  el('prefix').replaceChildren(...['Control+Alt','Control+Shift','Alt+Shift','Control+Alt+Shift'].map(p=>new Option(key(p).replace(/\+$/,''),p)))
  el('prefix').value=s.prefix
  el('numbers').checked=s.numbers
  el('settings').showModal()
}
el('save').onclick=()=>{
  api.act('config',{lang:el('lang').value,side:el('side').value,position:el('position').value,prefix:el('prefix').value,numbers:el('numbers').checked})
  el('settings').close()
}
document.onkeydown=e=>{if(e.key==='Escape'&&!el('settings').open)api.act('hide')}
api.onChange(render)
setInterval(tick,1000)
render()
