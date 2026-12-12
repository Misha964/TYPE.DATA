const {app,BrowserWindow,dialog,ipcMain,session,screen}=require('electron')
const fs=require('node:fs'),p=require('node:path'),{pathToFileURL}=require('node:url')
const dir=process.env.PORTABLE_EXECUTABLE_DIR?p.join(process.env.PORTABLE_EXECUTABLE_DIR,'TYPE.DATA-data'):app.getPath('userData')
const page=pathToFileURL(p.join(__dirname,'index.html')).href
const file=n=>p.join(dir,n+'.json')
function read(n){return fs.existsSync(file(n))?JSON.parse(fs.readFileSync(file(n),'utf8')):null}
function progress(){
 try{
  const value=read('progress')
  if(value===null&&!fs.existsSync(file('progress')))return read('backup')
  if(!value||typeof value!=='object'||Array.isArray(value))throw new SyntaxError('Некорректный формат')
  return value
 }catch(e){
  if(!(e instanceof SyntaxError))throw e
  const backup=read('backup')
  fs.renameSync(file('progress'),file('damaged-'+Date.now()))
  if(backup)write('progress',backup)
  dialog.showErrorBox('TYPE.DATA',backup?'Файл прогресса повреждён. Восстановлена резервная копия.':'Файл прогресса повреждён и сохранён отдельно. Импортируйте копию JSON.')
  return backup
 }
}
function write(n,data){
 const tmp=file(n)+'.tmp'
 fs.writeFileSync(tmp,JSON.stringify(data),{flush:true})
 fs.renameSync(tmp,file(n))
}
try{
 fs.mkdirSync(dir,{recursive:true})
 const probe=p.join(dir,'write-'+process.pid)
 fs.writeFileSync(probe,'',{flag:'wx'});fs.unlinkSync(probe)
 app.setPath('userData',dir)
}catch(e){dialog.showErrorBox('TYPE.DATA','Нет доступа к папке '+dir+'. Перенесите приложение в доступную для записи папку.\n'+e.message);app.exit(1);return}
for(const flag of ['disable-background-networking','disable-component-update','disable-sync','no-pings'])app.commandLine.appendSwitch(flag)
app.commandLine.appendSwitch('host-resolver-rules','MAP * ~NOTFOUND')
let win
if(!app.requestSingleInstanceLock()){app.quit();return}
app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
app.whenReady().then(()=>{
 app.setAppUserModelId('local.typedata.desktop')
 const s=session.defaultSession
 s.setPermissionRequestHandler((w,k,cb)=>cb(false))
 s.setPermissionCheckHandler(()=>false)
 s.webRequest.onBeforeRequest((d,cb)=>cb({cancel:!['file:','data:','blob:','devtools:'].includes(new URL(d.url).protocol)}))
 s.webRequest.onHeadersReceived((d,cb)=>cb({responseHeaders:{...d.responseHeaders,'Content-Security-Policy':["default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'"]}}))
 let b;try{b=read('window')}catch{}
 if(!b||!screen.getAllDisplays().some(({workArea:r})=>b.x+100<r.x+r.width&&b.x+b.width>r.x+100&&b.y>=r.y&&b.y<r.y+r.height-60))b={width:1280,height:820}
 win=new BrowserWindow({...b,minWidth:640,minHeight:420,backgroundColor:'#0c0c0c',icon:p.join(__dirname,'icon.ico'),title:'TYPE.DATA',show:false,webPreferences:{preload:p.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,spellcheck:false}})
 win.removeMenu()
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',e=>e.preventDefault())
 win.on('close',()=>{try{write('window',{...win.getNormalBounds(),maximized:win.isMaximized()})}catch(e){dialog.showErrorBox('TYPE.DATA',e.message)}})
 const api={
 load:progress,
 restore:()=>read('backup'),
 save:data=>{
 if(!data||typeof data!=='object')throw Error('Неверные данные')
 const old=progress()
 if(old)write('backup',old)
 write('progress',data)
 if(!old)write('backup',data)
 },
 fullscreen:()=>win.setFullScreen(!win.isFullScreen()),
 exportFile:async(name,value)=>{
 const ext=p.extname(name).toLowerCase()
 if(!['.png','.csv','.json'].includes(ext)||typeof value!=='string')throw Error('Неверный формат')
 const r=await dialog.showSaveDialog(win,{defaultPath:p.basename(name),filters:[{name:'TYPE.DATA',extensions:[ext.slice(1)]}]})
 if(r.canceled)return false
 if(p.extname(r.filePath).toLowerCase()!==ext)throw Error('Выберите расширение '+ext)
 fs.writeFileSync(r.filePath,ext==='.png'?Buffer.from(value.replace(/^data:image\/png;base64,/,''),'base64'):value)
 return true
 }}
 for(const [key,fn] of Object.entries(api))ipcMain.handle(key,async(e,...args)=>{
 if(e.sender!==win.webContents||e.senderFrame!==win.webContents.mainFrame||e.senderFrame.url.split('#')[0]!==page)throw Error('Доступ запрещён')
 try{return await fn(...args)}catch(err){dialog.showErrorBox('TYPE.DATA','Ошибка работы с данными. Проверьте доступ к файлу.\n'+err.message);throw err}
 })
 win.once('ready-to-show',()=>{if(b.maximized)win.maximize();win.show()})
 win.loadURL(page)
})
