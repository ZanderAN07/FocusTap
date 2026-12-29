const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('api',{
 read:offset=>ipcRenderer.invoke('read',offset),
 act:(action,arg)=>ipcRenderer.send('action',action,arg),
 onChange:fn=>ipcRenderer.on('change',()=>fn())
})
