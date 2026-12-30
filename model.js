const {preferences}=require('./ui.options')
const reasons = ['未分类','临时念头','手机诱惑','消息 / 他人','任务卡住','疲劳 / 发呆']
function initial() { return {mode:'idle', since:0, rows:[], ...preferences({})} }

function step(s, action, now, reason=0) {
  if (action==='tag' && s.mode!=='focus') return s
  if (action==='stop' && s.mode==='idle') return s
  const distracted = s.mode==='focus' && action!=='stop'
  const mode = action==='stop' ? 'idle' : distracted ? 'away' : 'focus'
  const rows = s.rows.slice()
  const slot=reason?s.slots[reason-1]:0
  const custom=typeof slot==='string'
  if (s.mode==='focus') rows.push({start:s.since,end:Math.max(now,s.since),
    custom:distracted&&custom, reason:distracted ? (custom?slot:reasons[slot]||reasons[0]) : null, resume:null})
  if (s.mode==='away' && mode==='focus' && !s.detached && rows.length) rows[rows.length-1]={...rows.at(-1), resume:Math.max(now,rows.at(-1).end)}
  return {...s, mode, since:now, rows, detached:false}
}
function removeRow(s,target){
  const id=target?.id
  const row=s.rows[id]
  if(!Number.isInteger(id)||!row||row.start!==target.start||row.end!==target.end)return s
  // A pending recovery belongs only to the distraction that started it.
  const detached=!!s.detached||(s.mode==='away' && id===s.rows.length-1)
  return {...s,detached,rows:s.rows.filter((_,i)=>i!==id)}
}
function report(s, offset, now) {
  const start = new Date(now)
  start.setHours(0,0,0,0)
  start.setDate(start.getDate()+offset)
  const end = new Date(start)
  end.setDate(end.getDate()+1)
  const rows = s.rows.flatMap((r,id)=> r.end>=start && r.end<end ? [{...r,id}] : []).reverse()
  const durations = rows.map(r=>r.end-r.start).sort((a,b)=>a-b)
  const mid = Math.floor(rows.length/2)
  const median = !rows.length ? 0 : rows.length%2 ? durations[mid] : (durations[mid-1]+durations[mid])/2
  const total = s.rows.reduce((n,r)=>n+Math.max(0,Math.min(r.end,+end)-Math.max(r.start,+start)),0)
  return {...s,rows,total,median,day:+start,until:+end,reasons}
}
module.exports={initial,step,report,reasons,removeRow}

function layout(area,side,position,width,height,stripWidth=7){
  const center=area.y+Math.round(area.height*({top:.22,bottom:.78}[position]||.5))
  const x=w=>side==='left'?area.x:area.x+area.width-w
  return {
    strip:{x:x(stripWidth),y:center-28,width:stripWidth,height:56},
    panel:{x:x(width),y:Math.max(area.y,Math.min(center-Math.floor(height/2),area.y+area.height-height)),width,height}
  }
}
function contains(rect,p){
  return p.x>=rect.x && p.x<rect.x+rect.width && p.y>=rect.y && p.y<rect.y+rect.height
}
module.exports.layout=layout
module.exports.contains=contains
