const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
async function boot(saved=null){
 const writes=[],errors=[],ctx={structuredClone,document:{body:{}},alert:e=>errors.push(e),confirm:()=>true,host:{load:async()=>saved,save:async v=>writes.push(v)},UI:{shell(){},train(){}},Engine:{stop(){}},Settings:{render(){}},Analytics:{render(){}},scrollTo(){}};
 ctx.window=ctx;await vm.runInNewContext(fs.readFileSync('app.js','utf8'),ctx);await new Promise(setImmediate);
 return {app:ctx.app,writes,errors,ctx};
}
test('profiles remain independent across save and reload',async()=>{
 const {app,writes}=await boot();app.p.settings.lang='en';app.newProfile('Второй');assert.equal(app.p.settings.lang,'ru');await app.save();
 const b=(await boot(writes.at(-1))).app;assert.equal(b.p.name,'Второй');b.switchProfile(0);assert.equal(b.p.settings.lang,'en');
});
test('invalid import leaves current profiles intact',async()=>{const {app}=await boot();assert.throws(()=>app.replaceBackup({profiles:[]}));assert.equal(app.p.name,'Игрок')});
test('result saved once and survives JSON',async()=>{const {app,writes}=await boot();app.finish({date:Date.now(),mode:'words',lang:'ru',seconds:10,wpm:60,cpm:300,raw:60,accuracy:100,stability:100,errors:0,corrections:0,words:10,chars:50,letters:{},pairs:{},badWords:{},series:[]});await app.save();const b=await boot(JSON.parse(JSON.stringify(writes.at(-1))));assert.equal(b.app.p.history.length,1)});
test('version one profile preserves its dictionary, preferences and history after migration',async()=>{
 const legacy={name:'First',settings:{lang:'en',dictionary:'oak birch',topic:'dictionary',count:17},history:[]};
 const {app,writes}=await boot({version:1,index:0,profiles:[legacy]});
 const settings=app.p.settings;
 assert.deepEqual([settings.trainingLang,settings.uiLang,settings.dictionaries.en,settings.count],['en','ru','oak birch',17]);
 settings.trainingLang='ru';settings.dictionary='дуб';
 settings.codeSettings.snippets.push({name:'one',text:'return 1',lang:'python'});
 await app.save();const restored=(await boot(JSON.parse(JSON.stringify(writes.at(-1))))).app.p;
 assert.equal(restored.settings.dictionaries.ru,'дуб');assert.equal(restored.settings.dictionaries.en,'oak birch');
 assert.equal(restored.settings.codeSettings.snippets[0].name,'one');
});
