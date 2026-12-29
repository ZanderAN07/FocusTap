api.onEdge((side,mode,focus,away)=>{
 document.body.className=side
 document.body.style.backgroundColor=mode==='focus'?focus:mode==='away'?away:''
})
