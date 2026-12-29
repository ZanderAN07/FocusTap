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
  const index=['idle','focus','away'].indexOf(s.mode)
  document.body.className=s.mode
  el('mode').textContent=['FocusTap','专注中','走神中'][index]
  el('toggle').textContent=['开始','走神','继续'][index]
  el('stop').hidden=!index
  el('toggle').title=key(s.prefix)+'Space'
  el('warning').textContent=s.failed.length?'快捷键被占用或不可用 '+s.failed.join('、')+'，请更换组合键':''
  el('date').textContent=offset?new Date(s.day).toLocaleDateString('zh-CN'):'今天'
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
    empty.textContent=offset?'当天没有结束的专注时段':'按 '+key(s.prefix)+'Space 开始或记录走神'
    list.append(empty)
  }
  for(const r of s.rows){
    const row=document.createElement('div')
    row.className='row'
    const label=document.createElement('span'),len=document.createElement('b')
    label.textContent=time(r.start)+' – '+time(r.end)
    if(r.resume!==null){
      const sub=document.createElement('small')
      sub.textContent='恢复用时 '+duration(r.resume-r.end)
      label.append(document.createElement('br'),sub)
    }
    len.textContent=duration(r.end-r.start)
    row.append(label,len)
    if(r.reason!==null){
      const input=document.createElement('input')
      input.value=r.reason
      input.title=r.reason
      input.maxLength=80
      input.onfocus=()=>input.select()
      input.onchange=()=>api.act('edit',{id:r.id,text:input.value})
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()}
      row.append(input)
    }else row.append(Object.assign(document.createElement('small'),{textContent:'结束'}))
    list.append(row)
  }
}
for(const id of ['toggle','stop','hide','quit'])el(id).onclick=()=>api.act(id)
for(const [id,delta] of [['prev',-1],['next',1],['today',0]])el(id).onclick=()=>{
  offset=delta?Math.min(0,offset+delta):0
  render()
}
el('prefs').onclick=()=>{
  el('prefix').replaceChildren(...['Control+Alt','Control+Shift','Alt+Shift','Control+Alt+Shift'].map(p=>new Option(key(p).replace(/\+$/,''),p)))
  el('prefix').value=s.prefix
  el('numbers').checked=s.numbers
  el('tags').textContent=s.reasons.slice(1).map((r,i)=>(i+1)+' '+r).join('　')
  el('settings').showModal()
}
el('save').onclick=()=>{
  api.act('config',{prefix:el('prefix').value,numbers:el('numbers').checked})
  el('settings').close()
}
document.onkeydown=e=>{if(e.key==='Escape'&&!el('settings').open)api.act('hide')}
api.onChange(render)
setInterval(tick,1000)
render()
