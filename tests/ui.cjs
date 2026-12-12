const {_electron}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'typedata-ui-')),errors=[];
 const app=await _electron.launch({args:['.'],env:{...process.env,PORTABLE_EXECUTABLE_DIR:dir},timeout:20000});
 try{
 app.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 const p=await app.firstWindow();p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 await p.waitForSelector('#typing .td-flow');await p.context().setOffline(true);
 fs.mkdirSync('screenshots',{recursive:true});
 for(const [w,h] of [[683,384],[1366,768],[1600,900],[1920,1080],[2560,1440],[3840,2160]]){
 await p.setViewportSize({width:w,height:h});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w);
 if(w===1366)await p.screenshot({path:'screenshots/training.png',animations:'disabled'});
 }
 await p.setViewportSize({width:1366,height:768});
 await p.evaluate(()=>{Object.assign(window.app.p.settings,{mode:'custom',custom:'data analysis',lang:'en',sound:'soft'});window.app.go('train')});
 await p.bringToFront();await p.locator('#typing').click();await p.keyboard.type('datx',{delay:100});await p.keyboard.press('Backspace');await p.keyboard.type('a analysis',{delay:130});
 await p.waitForFunction(()=>window.app.page==='result');
 assert.deepEqual(await p.evaluate(()=>{const r=window.app.p.history.at(-1);return [r.errors,r.corrections,r.words]}),[1,1,2]);
 const exportPath=path.join(dir,'result.png');
 await app.evaluate(({dialog},filePath)=>{dialog.showSaveDialog=async()=>({canceled:false,filePath})},exportPath);
 await p.locator('#anPNG').click();
 await p.waitForTimeout(300);
 assert.equal(fs.readFileSync(exportPath).subarray(1,4).toString(),'PNG');
 for(const [page,file] of [['result','result'],['stats','statistics'],['awards','achievements'],['settings','settings']]){
 await p.evaluate(page=>window.app.go(page),page);await p.screenshot({path:'screenshots/'+file+'.png',animations:'disabled',fullPage:true});
 }
 await p.evaluate(()=>window.app.save());
 assert.equal(JSON.parse(fs.readFileSync(path.join(dir,'TYPE.DATA-data/progress.json'))).profiles[0].history.length,1);
 await p.evaluate(()=>{Object.assign(window.app.p.settings,{mode:'custom',custom:'данные',lang:'ru'});window.app.go('train')});
 const cdp=await p.context().newCDPSession(p);
 for(const key of 'данные'){
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key,text:key});
  await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key});
 }
 await p.waitForFunction(()=>window.app.page==='result');
 assert.equal(await p.evaluate(()=>window.app.p.history.at(-1).accuracy),100);
 await p.locator('[data-td="settings"]').first().click();
 await p.locator('[name=trainingLang]').selectOption('en');
 await p.locator('[name=uiLang]').selectOption('en');
 assert.equal(await p.locator('html').getAttribute('lang'),'en');
 assert.equal(await p.locator('.prefs h1').textContent(),'Settings');
 await p.locator('.td-nav [data-td=train]').click();
 await p.locator('[data-td="mode:code"]').click();
 await p.locator('.code-panel [name=source]').selectOption('custom');
 const editor=p.locator('.custom-code textarea');
 await editor.fill('x');
 await editor.press('End');await editor.press('Enter');await editor.press('Tab');await editor.press('y');
 assert.equal(await editor.inputValue(),'x\n    y');
 await p.locator('.custom-code .primary').click();
 await p.locator('#typing').click();
 await p.keyboard.type('x');await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.keyboard.type('y');
 await p.waitForFunction(()=>window.app.page==='result');
 assert.deepEqual(await p.evaluate(()=>{const r=window.app.p.history.at(-1);return [r.mode,r.codeSource,r.codeLang,r.lang,r.chars,r.errors]}),['code','custom','python','en',3,0]);
 await p.locator('.td-nav [data-td=stats]').click();
 await p.locator('#anMode').selectOption('code');
 await p.locator('#anCodeSource').selectOption('custom');
 await p.locator('#anCodeLang').selectOption('python');
 assert.equal(await p.locator('#anReport tbody tr').count(),1);
 assert.deepEqual(errors,[]);
 console.log('PASS desktop screens, input, correction, local save and offline renderer');
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1});


