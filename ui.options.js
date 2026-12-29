const defaults={
  lang:'system',side:'right',position:'middle',prefix:'Control+Alt',numbers:true,
  theme:'system',stripWidth:7,delay:140,focusColor:'#22b57a',awayColor:'#ef9223',
  showSum:true,showMedian:true,showCount:true,showRecovery:true,
  toggleKey:'Space',endKey:'Enter',slots:[1,2,3,4,5]
}
const choices={
 lang:['system','en','zh'],side:['off','left','right'],position:['top','middle','bottom'],
 theme:['system','light','dark'],prefix:['Control+Alt','Control+Shift','Alt+Shift','Control+Alt+Shift'],
 toggleKey:['Space',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],endKey:['Enter',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
}
function preferences(input){
 const out={...defaults}
 for(const [k,v] of Object.entries(defaults)){
   const value=input[k]
   if(choices[k]?.includes(value)||typeof v==='boolean'&&typeof value==='boolean')out[k]=value
 }
 if(out.toggleKey===out.endKey)out.endKey='Enter'
 for(const k of ['focusColor','awayColor'])if(/^#[a-f0-9]{6}$/i.test(input[k]))out[k]=input[k]
 for(const [k,min,max] of [['stripWidth',3,16],['delay',0,1000]]){
   if(Number.isInteger(input[k]))out[k]=Math.max(min,Math.min(max,input[k]))
 }
 if(Array.isArray(input.slots))out.slots=input.slots.slice(0,9).map(x=>typeof x==='string'?x.trim().slice(0,32):x)
   .filter(x=>typeof x==='string'?!!x:Number.isInteger(x)&&x>=1&&x<=5)
 return out
}
if(typeof module!=='undefined')module.exports={preferences,defaults}
