const {app,BrowserWindow,Tray,Menu,nativeImage,globalShortcut,ipcMain,powerMonitor,dialog,screen}=require('electron')
const fs=require('node:fs'), path=require('node:path')
const {initial,step,report,reasons}=require('./model')
const mac=process.platform==='darwin'
const smoke=process.argv.includes('--smoke-test')
if(smoke) app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'focustap-')))
let win,tray,state,file,icons,failed=[],last=-Infinity
if(!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance',()=>win && show())
  app.whenReady().then(init).catch(e=>{dialog.showErrorBox('FocusTap',e.message);app.exit(1)})
}
function commit(next){
  if(next===state)return
  try{
    fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
    fs.renameSync(file+'.tmp',file)
  }catch(e){dialog.showErrorBox('无法保存记录',e.message);return}
  state=next
  refresh()
}
function refresh(){
  const idx=['idle','focus','away'].indexOf(state.mode)
  tray.setImage(icons[idx])
  tray.setToolTip('FocusTap · '+['待开始','专注中','走神中'][idx])
  if(win.isVisible())win.webContents.send('change')
}
function show(){
  const area=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea
  const b=tray.getBounds(), w=win.getBounds()
  const x=Math.round(b.x+b.width/2-w.width/2)
  win.setPosition(Math.max(area.x,Math.min(x,area.x+area.width-w.width)),mac?area.y+6:area.y+area.height-w.height-6)
  win.show()
  win.webContents.send('change')
}
function bind(){
  globalShortcut.unregisterAll()
  failed=[]
  const bindOne=(key,fn)=>{
    const acc=state.prefix+'+'+key
    if(!globalShortcut.register(acc,()=>{
      const now=performance.now()
      if(now-last<350)return
      last=now
      fn()
    })) failed.push(key)
  }
  bindOne('Space',()=>commit(step(state,'toggle',Date.now())))
  bindOne('Enter',()=>commit(step(state,'stop',Date.now())))
  if(state.numbers) reasons.slice(1).forEach((_,i)=>bindOne(String(i+1),()=>commit(step(state,'tag',Date.now(),i+1))))
  refresh()
}
async function init(){
  app.dock?.hide()
  file=path.join(app.getPath('userData'),'history.json')
  state=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):initial()
  if(!Array.isArray(state.rows))throw Error('无法读取 '+file)
  state.mode='idle'
  icons=[0,1,2].map(i=>nativeImage.createFromPath(path.join(__dirname,'tray'+i+'.png')).resize({width:mac?18:22}))
  tray=new Tray(icons[0])
  win=new BrowserWindow({width:350,height:Math.min(392,screen.getPrimaryDisplay().workArea.height-16),show:false,
    frame:false,resizable:false,skipTaskbar:true,backgroundColor:'#f8f8f8',webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true}})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.on('close',e=>{if(!app.quitting){e.preventDefault();win.hide()}})
  win.on('blur',()=>{if(!smoke)win.hide()})
  tray.on('click',()=>win.isVisible()?win.hide():show())
  tray.on('right-click',()=>tray.popUpContextMenu(Menu.buildFromTemplate([
    {label:'FocusTap',click:show},{label:'结束',click:stop},{label:'退出',click:()=>app.quit()}])))
  function stop(){commit(step(state,'stop',Date.now()))}
  app.on('before-quit',()=>{app.quitting=true;stop();globalShortcut.unregisterAll()})
  powerMonitor.on('suspend',stop)
  powerMonitor.on('lock-screen',stop)
  ipcMain.handle('read',(_,offset)=>({...report(state,offset,Date.now()),failed,mac}))
  ipcMain.on('action',(_,action,arg)=>{
    if(action==='hide')win.hide()
    if(action==='quit')app.quit()
    if(['toggle','stop'].includes(action))commit(step(state,action,Date.now()))
    if(action==='edit' && state.rows[arg.id]?.reason && typeof arg.text==='string'){
      const rows=state.rows.slice()
      rows[arg.id]={...rows[arg.id],reason:arg.text.trim().slice(0,80)||reasons[0]}
      commit({...state,rows})
    }
    if(action==='config' && ['Control+Alt','Control+Shift','Alt+Shift','Control+Alt+Shift'].includes(arg.prefix)){
      commit({...state,prefix:arg.prefix,numbers:!!arg.numbers})
      bind()
    }
  })
  if(!smoke)bind()
  if(smoke && process.env.PREVIEW){
    let t=Date.now()-3600000
    for(const [minutes,reason] of [[12,1],[5,3],[19,4],[8,0]]){
      state=step(state,'toggle',t)
      t+=minutes*60000
      state=step(state,'tag',t,reason)
      t+=90000
    }
    state=step(state,'toggle',t)
    refresh()
  }
  await win.loadFile('ui.html')
  show()
  if(smoke && process.env.PREVIEW){
    await new Promise(r=>setTimeout(r,850))
    fs.writeFileSync('.local/preview.png',(await win.webContents.capturePage()).toPNG())
    app.quit()
    return
  }
  if(smoke){
    try{
      for(const mode of ['focus','away','focus','idle']){
        await win.webContents.executeJavaScript("document.querySelector('"+(mode==='idle'?'#stop':'#toggle')+"').click()")
        await new Promise(r=>setTimeout(r,250))
        if(state.mode!==mode)throw Error('Expected '+mode)
      }
      if(JSON.parse(fs.readFileSync(file)).rows.length!==2)throw Error('Failed to save')
      console.log('Smoke test passed')
      app.quit()
    }catch(e){console.error(e);app.exit(1)}
  }
}
