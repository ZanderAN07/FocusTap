const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('api',{
 read:offset=>ipcRenderer.invoke('read',offset),
 act:(action,arg)=>ipcRenderer.send('action',action,arg),
 onEdge:fn=>ipcRenderer.on("edge",(_,side,mode)=>fn(side,mode)),
 onChange:fn=>ipcRenderer.on('change',()=>fn())
})
ipcRenderer.on('dismiss',()=>{const d=document.getElementById('settings');if(d?.open)d.close();document.activeElement?.blur()})
