(() => {
const defaults={mode:'time',lang:'ru',seconds:30,count:25,difficulty:1,topic:'common',numbers:false,punctuation:false,caps:false,yo:false,limit:0,custom:'',dictionary:'',keyboard:true,fingers:false,sound:'off',volume:50,goal:5};
const tr=key=>globalThis.I18n?.t(key)??key;
/** @param {Record<string,any>} [saved] */
function settingsFor(saved={}){
 /** @type {typeof defaults & Record<string,any>} */
 const settings={...defaults};
 for(const k of Object.keys(defaults))if(typeof saved[k]===typeof defaults[k])settings[k]=saved[k];
 const language=(saved.trainingLang??settings.lang)==='en'?'en':'ru';
 const dictionary=saved.dictionaries||{};
 Object.assign(settings,{trainingLang:language,uiLang:saved.uiLang==='en'?'en':'ru',
  dictionaries:Object.fromEntries(['ru','en'].map(l=>[l,typeof dictionary[l]==='string'?dictionary[l]:l===language?settings.dictionary:'']))});
 Object.defineProperties(settings,{
  lang:{enumerable:true,get(){return this.trainingLang},set(value){this.trainingLang=value==='en'?'en':'ru'}},
  dictionary:{enumerable:true,get(){return this.dictionaries[this.trainingLang]},set(value){this.dictionaries[this.trainingLang]=value}}
 });
 const o=saved.codeSettings||{}, codeLangs=['python','javascript','typescript','cpp','kotlin','sql'];
 const lang=l=>[...codeLangs,'c','java','csharp','go','rust','html','css','json','text'].includes(l)?l:'text';
 const clean=text=>globalThis.CodeGen?.normalize(text)??text;
 const snippets=(Array.isArray(o.snippets)?o.snippets:[]).map(item=>{
  if(!item||typeof item.name!=='string'||typeof item.text!=='string')throw Error(tr('Повреждён профиль'));
  return {name:item.name,text:clean(item.text),lang:lang(item.lang)};
 });
 settings.codeSettings={lang:codeLangs.includes(o.lang)?o.lang:'python',source:['mixed','generated','snippets','custom'].includes(o.source)?o.source:'mixed',
  length:['short','medium','long'].includes(o.length)?o.length:'short',difficulty:[0,1,2].includes(o.difficulty)?o.difficulty:0,
  autoIndent:o.autoIndent!==false,customLang:lang(o.customLang||'python'),customText:typeof o.customText==='string'?clean(o.customText):'',snippets};
 return settings;
}
const fresh=name=>({name,settings:settingsFor(),history:[]});
let pending=Promise.resolve();
function normalize(data){
 if(!Array.isArray(data?.profiles)||!data.profiles.length)throw Error(tr('Нет профилей TYPE.DATA'));
 const profiles=data.profiles.map(p=>{
 if(typeof p.name!=='string'||!p.name.trim()||!Array.isArray(p.history)||!p.settings)throw Error(tr('Повреждён профиль'));
 const settings=settingsFor(p.settings);
 const choices={mode:'time words infinite sprint quote custom errors daily adaptive strict code',lang:'ru en',topic:'common short long hard rawdata data code math stats dictionary',sound:'off mechanical soft typewriter'};
 for(const [k,list] of Object.entries(choices))if(!list.split(' ').includes(settings[k]))settings[k]=defaults[k];
 for(const [k,[min,max]] of Object.entries({difficulty:[0,3],volume:[0,100],goal:[1,100],count:[1,100000],seconds:[1,86400],limit:[0,86400]}))settings[k]=Math.max(min,Math.min(max,Math.round(settings[k])));
 for(const r of p.history){
 if(!r||!choices.mode.split(' ').includes(r.mode)||!['ru','en'].includes(r.lang)||!Number.isFinite(new Date(r.date).getTime()))throw Error(tr('Неизвестный режим, язык или дата'));
 if(!r||!['date','seconds','wpm','cpm','raw','accuracy','stability','errors','corrections','words','chars'].every(k=>Number.isFinite(r[k]))||!Array.isArray(r.series)||!r.series.every(s=>s&&['t','wpm','raw','errors'].every(k=>Number.isFinite(s[k])))||!['letters','pairs','badWords'].every(k=>r[k]&&typeof r[k]==='object'&&Object.values(r[k]).every(Number.isFinite)))throw Error(tr('Повреждена запись тренировки'));
 }
 return {name:p.name.trim(),settings,history:p.history};
 });
 return {profiles,index:Number.isInteger(data.index)&&profiles[data.index]?data.index:0};
}
const app=window.app={
 get p(){return this.profiles[this.index]},newProfile(name){this.profiles.push(fresh(name));this.switchProfile(this.profiles.length-1)},
 backup(){return {version:1,index:this.index,profiles:this.profiles}},
 save(){const snapshot=structuredClone(app.backup());return pending=pending.then(()=>host.save(snapshot)).catch(e=>alert(tr('Не удалось сохранить прогресс. Проверьте права на запись.')+' '+e.message))},
 switchProfile(i){this.index=i;this.repeat=undefined;this.save();this.go('settings')},
 replaceBackup(data){const next=normalize(data);if(confirm(tr('Заменить все профили и историю данными из копии?'))){Object.assign(this,next);this.switchProfile(this.index)}},
 finish(result){app.p.history.push(result);app.save();app.go('result')},
 go(page){Engine.stop();this.page=page;globalThis.I18n?.setLanguage(this.p.settings.uiLang);UI.shell(page);if(page==='train')UI.train();else if(page==='settings')Settings.render();else Analytics.render(page);globalThis.I18n?.localize(document.body);window.scrollTo(0,0)}
};
(async()=>{let data;try{data=await host.load();Object.assign(app,data?normalize(data):{profiles:[fresh('Игрок')],index:0})}catch(e){document.body.textContent=tr('Не удалось открыть данные TYPE.DATA.')+' '+e.message;return}app.go('train')})();
})();
