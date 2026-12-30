const {app,BrowserWindow,Tray,Menu,nativeImage,globalShortcut,ipcMain,powerMonitor,dialog,screen}=require('electron')
const fs=require('node:fs'), path=require('node:path')
const {initial,step,report,reasons,layout,contains,removeRow}=require('./model')
const {texts,language}=require('./ui.locale')
const {preferences}=require('./ui.options')
const mac=process.platform==='darwin'
const smoke=process.argv.includes('--smoke-test')
if(smoke) app.setPath('userData',fs.mkdtempSync(path.join(app.getPath('temp'),'focustap-')))
let win,tray,state,file,icons,failed=[],last=-Infinity
if(!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance',()=>win && show())
  app.whenReady().then(init).catch(e=>{dialog.showErrorBox('FocusTap',e.message);app.exit(1)})
}
let edge, hovering=false, editing=false, overSince=0, leftSince=0, blocked=false
const lang=()=>language(state.lang,app.getLocale())
const strings=()=>texts[lang()]
function bounds(){
  const {width,height}=win.getBounds()
  return layout(screen.getPrimaryDisplay().workArea,state.side,state.position,width,height,state.stripWidth)
}
function syncEdge(){
  if(!edge || app.quitting)return
  if(state.side==='off'||hovering){edge.hide();return}
  edge.setBounds(bounds().strip)
  edge.webContents.send('edge',state.side,state.mode,state.focusColor,state.awayColor)
  if(!edge.isVisible())edge.showInactive()
}
function dismiss(){
  hovering=false
  editing=false
  blocked=true
  overSince=leftSince=0
  win.webContents.send('dismiss')
  win.hide()
  syncEdge()
}
function reveal(){
  hovering=true
  leftSince=0
  edge.hide()
  win.setBounds(bounds().panel)
  win.setAlwaysOnTop(true)
  win.showInactive()
  win.webContents.send('change')
}
function checkEdge(p=screen.getCursorScreenPoint(),now=performance.now()){
  if(app.quitting || state.side==='off' || editing)return
  if(hovering){
    if(contains(win.getBounds(),p))leftSince=0
    else if(!leftSince)leftSince=now
    else if(now-leftSince>=300)dismiss()
  }else if(!win.isVisible()){
    if(!contains(edge.getBounds(),p)){blocked=false;overSince=0}
    else if(!blocked){
      if(!overSince)overSince=now
      if(now-overSince>=state.delay)reveal()
    }
  }
}
async function setupEdge(){
  edge=new BrowserWindow({width:7,height:56,show:false,transparent:true,frame:false,hasShadow:false,
    focusable:false,skipTaskbar:true,alwaysOnTop:true,resizable:false,roundedCorners:false,
    webPreferences:{backgroundThrottling:!smoke,preload:path.join(__dirname,'preload.js'),sandbox:true}})
  edge.setIgnoreMouseEvents(true)
  if(mac)edge.setVisibleOnAllWorkspaces(true,{visibleOnFullScreen:false})
  await edge.loadFile('ui.edge.html')
  syncEdge()
  for(const event of ['display-added','display-removed','display-metrics-changed'])
    screen.on(event,()=>{if(hovering)dismiss();else syncEdge()})
  if(!smoke){
    const poll=setInterval(checkEdge,80)
    app.once('will-quit',()=>clearInterval(poll))
  }
}
function commit(next){
  if(next===state)return
  try{
    fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
    fs.renameSync(file+'.tmp',file)
  }catch(e){dialog.showErrorBox(strings().write,e.message);return}
  state=next
  refresh()
}
function refresh(){
  const idx=['idle','focus','away'].indexOf(state.mode)
  tray.setImage(icons[idx])
  tray.setToolTip('FocusTap · '+strings().modes[idx])
  syncEdge()
  if(win.isVisible())win.webContents.send('change')
}
function show(){
  hovering=false
  win.setAlwaysOnTop(false)
  syncEdge()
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
  bindOne(state.toggleKey,()=>commit(step(state,'toggle',Date.now())))
  bindOne(state.endKey,()=>commit(step(state,'stop',Date.now())))
  if(state.numbers) state.slots.forEach((_,i)=>bindOne(String(i+1),()=>commit(step(state,'tag',Date.now(),i+1))))
  refresh()
}
async function init(){
  app.dock?.hide()
  file=path.join(app.getPath('userData'),'history.json')
  state={...initial(),...(fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{})}
  if(!Array.isArray(state.rows))throw Error(strings().read+file)
  Object.assign(state,preferences(state))
  state.mode='idle'
  icons=[0,1,2].map(i=>nativeImage.createFromPath(path.join(__dirname,'tray'+i+'.png')).resize({width:mac?18:22}))
  tray=new Tray(icons[0])
  win=new BrowserWindow({width:350,height:Math.min(392,screen.getPrimaryDisplay().workArea.height-16),show:false,
    frame:false,resizable:false,skipTaskbar:true,backgroundColor:'#f8f8f8',webPreferences:{backgroundThrottling:!smoke,preload:path.join(__dirname,'preload.js'),sandbox:true}})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.on('close',e=>{if(!app.quitting){e.preventDefault();dismiss()}})
  win.on('blur',()=>{if(!smoke)dismiss()})
  tray.on('click',()=>win.isVisible()?dismiss():show())
  tray.on('right-click',()=>tray.popUpContextMenu(Menu.buildFromTemplate([
    {label:'FocusTap',click:show},{label:strings().stop,click:stop},{label:strings().quit,click:()=>app.quit()}])))
  function stop(){commit(step(state,'stop',Date.now()))}
  app.on('before-quit',()=>{app.quitting=true;stop();globalShortcut.unregisterAll()})
  powerMonitor.on('suspend',stop)
  powerMonitor.on('lock-screen',stop)
  ipcMain.handle('read',(_,offset)=>({...report(state,offset,Date.now()),failed,mac,locale:lang(),systemLocale:language('system',app.getLocale())}))
  ipcMain.on('action',(_,action,arg)=>{
    if(action==='hide')dismiss()
    if(action==='editing')editing=!!arg
    if(action==='quit')app.quit()
    if(['toggle','stop'].includes(action))commit(step(state,action,Date.now()))
    if(action==='removeRow')commit(removeRow(state,arg))
    if(action==='edit' && state.rows[arg.id]?.reason && typeof arg.text==='string'){
      const rows=state.rows.slice()
      rows[arg.id]={...rows[arg.id],custom:!!arg.text.trim(),reason:arg.text.trim().slice(0,80)||reasons[0]}
      commit({...state,rows})
    }
    if(action==='config' && arg){
      commit({...state,...preferences(arg)})
      if(hovering)dismiss()
      if(smoke)refresh();else bind()
    }
  })
  await setupEdge()
  if(!smoke)bind()
  if(smoke && process.env.PREVIEW){
    state.lang=process.env.PREVIEW==='zh'?'zh':'en'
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
    await win.webContents.executeJavaScript("document.getElementById('prefs').click()")
    await new Promise(r=>setTimeout(r,350))
    fs.writeFileSync('.local/settings.png',(await win.webContents.capturePage()).toPNG())
    for(const panel of ['edge','shortcuts']){
      await win.webContents.executeJavaScript("page('"+panel+"')")
      await new Promise(r=>setTimeout(r,250))
      fs.writeFileSync('.local/'+panel+'.png',(await win.webContents.capturePage()).toPNG())
    }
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
      const run=code=>win.webContents.executeJavaScript(code)
      const wait=()=>new Promise(r=>setTimeout(r,350))
      for(const [language,side] of [['en','left'],['zh','off']]){
        await run(`el('prefs').click();el('lang').value='${language}';el('side').value='${side}';el('save').click()`)
        await wait()
        if(state.lang!==language||state.side!==side||await run("el('prefs').textContent")!==texts[language].prefs)throw Error('Preferences failed')
        if(edge.isVisible()!==(side!=='off'))throw Error('Edge visibility failed')
      }
      const duplicate=await run(`el('prefs').click();page('shortcuts');el('toggleKey').value='P';el('endKey').value='P';preview();el('save').disabled`)
      if(!duplicate)throw Error('Duplicate shortcut allowed')
      await run(`el('endKey').value='J';el('theme').value='light';el('stripWidth').value=11;el('showCount').checked=false;slots=['Reading',1];preview();el('save').click()`)
      await wait()
      const saved=JSON.parse(fs.readFileSync(file))
      if(saved.toggleKey!=='P'||saved.stripWidth!==11||saved.slots[0]!=='Reading'||saved.showCount)throw Error('Custom preferences lost')
      await run("el('prefs').click();el('reset').click();el('cancel').click()")
      await wait()
      if(state.theme!=='light'||!await run("el('count').hidden"))throw Error('Cancel failed')
      await run("el('prefs').click();el('reset').click();el('save').click()")
      await wait()
      if(state.rows.length!==2||state.toggleKey!=='Space'||!state.showCount)throw Error('Reset failed')
      await run("document.querySelector('.removeRow').click();document.querySelector('.cancelRemoval').click()")
      if(state.rows.length!==2)throw Error('Cancel removed a record')
      for(const remaining of [1,0]){
        await run("document.querySelector('.removeRow').click();document.querySelector('.confirmRemoval').click()")
        await wait()
        if(JSON.parse(fs.readFileSync(file)).rows.length!==remaining ||
          await run("document.querySelectorAll('.row').length")!==remaining ||
          await run("el('count').textContent")!==String(remaining))throw Error('Deleting history failed')
      }
      state.side='right'
      dismiss()
      await wait()
      const {strip,panel}=bounds()
      const outside={x:panel.x-20,y:panel.y}
      checkEdge(outside,1)
      checkEdge(strip,100)
      checkEdge(strip,300)
      await wait()
      if(!hovering||!win.isVisible()||win.isFocused())throw Error('Edge preview failed')
      checkEdge(outside,500)
      checkEdge(outside,900)
      if(hovering||win.isVisible())throw Error('Collapse failed')
      console.log('Smoke test passed')
      app.quit()
    }catch(e){console.error(e);app.exit(1)}
  }
}
