const fs=require('fs'),os=require('os'),path=require('path'),{spawn}=require('child_process'),{chromium}=require('playwright-core'),assert=require('assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'typedata-test-')),exe=path.join(dir,'TYPE.DATA-Portable.exe');
fs.copyFileSync(path.resolve('release',path.basename(exe)),exe);
async function check(second){
 const port=35000+Math.floor(Math.random()*20000),proc=spawn(exe,['--remote-debugging-port='+port,'--disable-gpu'],{cwd:dir,windowsHide:true});
 let browser;
 try{
 for(let i=0;i<64&&!browser;i++){await new Promise(r=>setTimeout(r,500));try{browser=await chromium.connectOverCDP('http://127.0.0.1:'+port,{timeout:1000})}catch{}}
 assert(browser,'Portable CDP connection');const ctx=browser.contexts()[0];await ctx.setOffline(true);
 const page=ctx.pages()[0]||await ctx.waitForEvent('page');const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.waitForSelector('#main',{timeout:15000});
 const resources=await page.evaluate(async()=>{await document.fonts.ready;return {fonts:Array.from(document.fonts).filter(f=>f.status==='loaded').length,words:[TDWords.ru,TDWords.en].map(s=>s.trim().split(/\s+/).length),external:await fetch('https://example.invalid/').then(()=>true,()=>false)}});assert.deepEqual(resources,{fonts:3,words:[6500,6500],external:false});
 if(!second){await page.evaluate(async()=>{app.newProfile('Offline QA');app.p.settings.mode='custom';app.p.settings.custom='test';app.p.settings.lang='en';await app.save();app.go('train')});await page.bringToFront();await page.locator('#typing').click();await page.keyboard.type('test',{delay:100});await page.waitForFunction(()=>app.page==='result',null,{timeout:5000});await page.evaluate(()=>app.save())}
 else assert.deepEqual(await page.evaluate(()=>[app.p.name,app.p.history.length]),['Offline QA',1]);
 assert.deepEqual(errors,[]);console.log('PASS',second?'restart and persistent portable profile':'offline typing, dictionaries and fonts');
 }finally{if(browser){for(const p of browser.contexts()[0].pages())await p.close();await browser.close()}else proc.kill()}
}
(async()=>{await check(false);await new Promise(r=>setTimeout(r,2500));await check(true)})().catch(e=>{console.error(e);process.exitCode=1});


