const {_electron}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const desktop=await _electron.launch({executablePath:path.resolve(process.argv[2]),args:[],env:{...process.env,PORTABLE_EXECUTABLE_DIR:path.dirname(path.resolve(process.argv[2]))},timeout:30000});
 try{
 const page=await desktop.firstWindow();
 await page.waitForSelector('#typing .td-flow',{timeout:15000});
 await page.context().setOffline(true);
 assert.equal(await page.title(),'TYPE.DATA');
 assert.equal(await page.evaluate(()=>window.app.page),'train');
 assert.equal(await page.evaluate(()=>typeof process !== 'undefined'),false);
 console.log('PASS installed EXE opens with Node.js unavailable to renderer');
 }finally{await desktop.close()}
})().catch(error=>{console.error(error);process.exitCode=1});


