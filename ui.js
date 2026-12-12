(()=>{
'use strict';
const $=s=>document.querySelector(s),paths={
train:'M2 5h20v14H2z M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8',
stats:'M4 20V10m6 10V4m6 16v-7m5 7H2',awards:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v5m-4 2h8',
settings:'M4 6h4m4 0h8M4 12h10m4 0h2M4 18h2m4 0h10M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',
time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
words:'M3 5h18M3 10h12M3 15h18M3 20h9',quote:'M4 7h6v6l-4 5m-2-5h6M14 7h6v6l-4 5m-2-5h6',
down:'m6 9 6 6 6-6',more:'M4 12h1m6 0h1m6 0h1',close:'M5 5l14 14M19 5 5 19',
fire:'M12 2c1 6-6 7-5 12-2-1-2-3-2-4-6 15 20 17 14 0l-2 2c0-5-3-8-5-10Z',
speed:'M4 18a10 10 0 1 1 16 0M12 14l5-6M5 12h1m6-7v1m6 6h1',
target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 12h.01',
error:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v6m0 4h.01',
restart:'M3 11a9 9 0 1 1 2 7M3 4v7h7',stop:'M5 5h14v14H5z',
sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.01',
globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',check:'m4 12 5 5L20 6'};
const icon=k=>'<svg class="td-ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const tr=(key,params={})=>globalThis.I18n.t(key,params);
const pages={train:'Тренировка',stats:'Статистика',awards:'Достижения',settings:'Настройки'};
const modes={time:'Время',words:'Слова',quote:'Цитаты',infinite:'Без конца',sprint:'Спринт · 10 с',custom:'Свой текст',errors:'Работа над ошибками',daily:'Задание дня',adaptive:'Проблемные буквы',strict:'Без ошибок',code:'Код'};
const btn=(a,t,i='',active=false,title='')=>'<button type="button" class="td-btn '+(active?'active':'')+'" data-td="'+a+'" title="'+(title||t)+'" aria-label="'+(title||t)+'">'+(i?icon(i):'')+(t?'<span>'+t+'</span>':'')+'</button>';
const logo='<svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="6" fill="#ffdd00"/><path d="M5 7h25v5H20v17h-6V12H5zM23 23h3v6h-3zm5-5h3v11h-3z" fill="#0c0c0c"/></svg><span>TYPE<b>.DATA</b></span>';
const plot='<svg class="td-plot" viewBox="0 0 490 150" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><defs><pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#565656"/></pattern></defs><rect x="15" y="12" width="475" height="138" fill="url(#dots)"/><g stroke="#777" fill="none"><path d="M30 30h12m-6-6v12m422 78h12m-6-6v12M102 142V12m295 130V12" stroke-dasharray="2 4"/><path d="M35 32h12m-6-6v12m411 77h12m-6-6v12"/></g><g fill="#ffdd00">'+[18,30,44,55,43,33,45,65,87,111,125,105,82,61,49].map((h,i)=>'<path d="M'+(75+i*22)+' 150l'+(h*.46)+' -'+h+'h16l-'+(h*.46)+' '+h+'z"/>').join('')+'</g><path d="M16 112L141 51l79 30L393 18l74 29" stroke="#f5f5f5" stroke-width="1.8" fill="none"/>'+[[16,112],[141,51],[220,81],[393,18],[467,47]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#111" stroke="#fff" stroke-width="2"/>').join('')+'</svg>';
let quiet=false,tabAt=0,active=false;
function shell(page){
 quiet=false;active=false;document.body.classList.remove('td-focus');
 const n=app.p.history.filter(r=>new Date(r.date).toDateString()===new Date().toDateString()).length;
 document.body.innerHTML='<header class="td-bar"><div class="td-bar-inner"><button class="td-logo" data-td="train" aria-label="TYPE.DATA">'+logo+'</button><nav class="td-nav">'+Object.keys(pages).map(k=>btn(k,pages[k],k,k===(page==='result'?'train':page))).join('')+'</nav><div class="td-actions">'+btn('awards',n+'/'+app.p.settings.goal,'fire',false,'Тренировки сегодня')+btn('settings','', '',false,'Профиль')+'</div></div></header><main id="main"></main><dialog class="td-dialog"></dialog>';
 $('.td-actions button').classList.add('td-daily');const avatar=$('.td-actions button:last-child');avatar.classList.add('td-avatar');avatar.textContent=Array.from(app.p.name)[0].toUpperCase();avatar.title=app.p.name;
}
function train(){
 const s=app.p.settings, timed=s.mode==='time',counted=['words','adaptive','strict','errors'].includes(s.mode),presets=timed?[15,30,60,120,300]:[10,25,50,100,200],val=timed?s.seconds:s.count;
 const extra=!['time','words','quote','code'].includes(s.mode);
 $('#main').innerHTML='<div class="td-controls"><div class="td-cluster td-segments">'+['time','words','quote','code'].map(k=>btn('mode:'+k,modes[k],k==='code'?'':k,s.mode===k)).join('')+btn('modes',extra?modes[s.mode]||'Режимы':'Ещё','down',extra)+'</div><div class="td-cluster td-options">'+((timed||counted)?presets.map(v=>btn('value:'+v,String(v),'',v===val)).join('')+(counted?btn('options',presets.includes(val)?'…':String(val),'',!presets.includes(val),'Своё количество слов'):'')+'<i class="td-divider"></i>':'')+btn('language',s.lang==='en'?'EN':'RU','globe',false,'Язык тренировки')+btn('options','','settings',false,'Параметры тренировки')+'</div></div><section class="td-stats">'+[['time','Время','clock'],['speed','Скорость · WPM','speed'],['target','Точность','accuracy'],['error','Ошибки','errors']].map(([i,l,id])=>'<div class="td-stat"><div class="td-label">'+icon(i)+l+'</div><div class="td-number" id="td-'+id+'"></div></div>').join('')+plot+'</section><div id="typing"></div><div class="td-tools">'+btn('restart','Заново','restart')+btn('finish','Завершить','stop')+'<i class="td-divider"></i>'+btn('keyboard','','train',s.keyboard,'Показать или скрыть клавиатуру')+btn('sound','',s.sound==='off'?'mute':'sound',s.sound!=='off','Звук клавиш')+(s.mode==='custom'?btn('custom','Изменить текст'):'')+'</div><div id="keyboard"></div><footer class="td-foot"><div class="td-hints"><span><kbd>Tab</kbd> + <kbd>Enter</kbd> Заново</span><span><kbd>Esc</kbd> Выйти из фокуса</span><span><kbd>Ctrl</kbd> + <kbd>K</kbd> Команды</span></div>'+btn('help','Управление','help')+'</footer>';
 if(s.mode==='code'){
  document.querySelector('.td-options').remove();
  codePanel(s.codeSettings);
  $('.td-hints span').hidden=true;
 }
 const warning=document.createElement('div');warning.id='layout-warning';warning.setAttribute('role','status');
 warning.textContent=tr('Смените раскладку · Win + Space / Alt + Shift');warning.hidden=true;
 $('#typing').after(warning);
 const repeat=app.repeat;app.repeat=undefined;
 tick({remaining:timed?s.seconds:s.mode==='sprint'?10:s.limit||0,accuracy:100});
 if(s.mode==='custom'&&!s.custom.trim()){custom();return}
 if(s.mode==='code'&&s.codeSettings.source==='custom'&&!s.codeSettings.customText.trim()){customCode();return}
 Engine.start(s,app.p.history,{text:$('#typing'),keyboard:$('#keyboard'),tick,finish:app.finish},repeat);
}
function tick(m){
 if(!$('#td-clock'))return;
 const t=Math.max(0,m.remaining==null?Math.floor(m.seconds||0):Math.ceil(m.remaining));
 for(const [k,v] of Object.entries({clock:Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),speed:Math.round(m.wpm||0),accuracy:Math.round(m.accuracy??100)+'%',errors:m.errors||0})){
 const el=$('#td-'+k);if(el.textContent!==String(v))el.textContent=String(v)}
 if($('#layout-warning'))$('#layout-warning').hidden=!m.layoutWarning;
 active=!!m.active||m.seconds>0||m.chars>0;document.body.classList.toggle('td-focus',active&&!quiet);
 $('[data-td="finish"]').disabled=!active;
}

function modal(title,html){
 const d=$('.td-dialog');d.innerHTML='<div class="td-head"><h2>'+title+'</h2>'+btn('close','','close',false,'Закрыть')+'</div>'+html;
 globalThis.I18n.localize(d);if(!d.open)d.showModal();
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
 return d;
}
function choices(title,prefix,items,current){
 modal(title,Object.entries(items).map(([k,v])=>'<button class="td-choice '+(current===k?'active':'')+'" data-td="'+prefix+k+'">'+v+(current===k?icon('check'):'')+'</button>').join(''));
}
function update(k,v){app.p.settings[k]=v;app.save();app.go('train')}
function custom(){
 const d=modal('Свой текст','<form><label>Введите текст или загрузите TXT<textarea required maxlength="200000"></textarea></label><input type="file" accept=".txt,text/plain"><button class="primary">Начать тренировку</button></form>');
 const t=d.querySelector('textarea');t.value=app.p.settings.custom;t.focus();
 d.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>800000)throw Error('Файл слишком большой');t.value=(await f.text()).slice(0,200000);t.setCustomValidity('')}catch(err){alert(tr(err.message))}};
 t.oninput=()=>t.setCustomValidity('');
 d.querySelector('form').onsubmit=e=>{e.preventDefault();if(!t.value.trim()){t.setCustomValidity(tr('Введите текст'));t.reportValidity();return}app.p.settings.custom=t.value.trim();update('mode','custom')};
}
const programming={python:'Python',javascript:'JavaScript',typescript:'TypeScript',cpp:'C++',kotlin:'Kotlin',sql:'SQL'};
const customLanguages={...programming,c:'C',java:'Java',csharp:'C#',go:'Go',rust:'Rust',html:'HTML',css:'CSS',json:'JSON',text:'TXT'};
function selectField(root,name,title,items,current){
 const label=document.createElement('label'),select=document.createElement('select');
 label.append(document.createTextNode(tr(title)),select);root.append(label);select.name=name;
 for(const [key,value] of Object.entries(items))select.add(new Option(tr(value),key));
 select.value=String(current);return select;
}
function codePanel(o){
 const panel=document.createElement('div');panel.className='code-panel';$('.td-controls').after(panel);
 function field(name,title,items){
  const select=selectField(panel,name,title,items,o[name]);
  select.onchange=()=>{
   if(name==='source'&&select.value==='custom'){select.value=o.source;customCode();return}
   o[name]=name==='difficulty'?Number(select.value):select.value;app.save();app.go('train');
  };
 }
 if(o.source!=='custom')field('lang','Язык кода',programming);
 field('source','Источник кода',{mixed:'Смешанный',snippets:'Базовый синтаксис',generated:'Генератор',custom:'Свой код'});
 if(o.source==='custom'){
  const edit=document.createElement('button');edit.type='button';edit.dataset.td='customCode';edit.textContent=tr('Свой код')+' · '+customLanguages[o.customLang];panel.append(edit);
 }else{
  field('difficulty','Сложность',['Базовый синтаксис','Алгоритмы и структуры','Практические паттерны']);
  if(o.source!=='snippets')field('length','Длина',{short:'Короткий',medium:'Средний',long:'Длинный'});
 }
 const label=document.createElement('label'),check=document.createElement('input');
 check.type='checkbox';check.name='autoIndent';check.checked=o.autoIndent;
 check.onchange=()=>{o.autoIndent=check.checked;app.save();app.go('train')};
 label.append(check,tr('Автоотступ'));panel.append(label);
}
function customCode(){
 const o=app.p.settings.codeSettings,d=modal('Свой код','<form class="custom-code"><label>Вставьте код или перетащите файл<textarea name="code" spellcheck="false" required></textarea></label><div class="code-fields"></div><label>Открыть файл<input type="file"></label><label>Имя фрагмента<input name="snippetName" maxlength="80"></label><div class="snippet-actions"><button type="button" class="save-snippet">Сохранить</button></div><button class="primary">Начать тренировку</button></form>');
 const form=d.querySelector('form'),area=form.querySelector('textarea'),name=form.elements.snippetName;
 const lang=selectField(form.querySelector('.code-fields'),'customLang','Язык кода',customLanguages,o.customLang);
 area.value=o.customText;
 const saved=selectField(form.querySelector('.code-fields'),'snippet','Сохранённые фрагменты',{'':'—'},'');
 saved.setAttribute('translate','no');
 function refresh(){
  saved.length=1;o.snippets.forEach((v,i)=>saved.add(new Option(v.name,String(i))));
  saved.parentElement.hidden=!o.snippets.length;
 }
 refresh();saved.onchange=()=>{const v=o.snippets[saved.value];if(v){area.value=v.text;lang.value=v.lang;name.value=v.name;area.setCustomValidity('')}};
 let read=0;
 async function loadFile(f){
  if(!f)return;const id=++read;
  try{
   if(f.size>globalThis.CodeGen.maxBytes)throw Error('Файл слишком большой');
   const text=globalThis.CodeGen.normalize(await f.text());if(read!==id||!d.open)return;
   area.value=text;lang.value=globalThis.CodeGen.detectLanguage(f.name);name.value=f.name;area.setCustomValidity('');area.focus();
  }catch(e){if(id===read)alert(tr(e.message))}
 }
 form.querySelector('input[type=file]').onchange=e=>loadFile(e.target.files[0]);
 form.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'};
 form.ondrop=e=>{e.preventDefault();loadFile(e.dataTransfer.files[0])};
 area.oninput=()=>{read++;area.setCustomValidity('')};
 area.onkeydown=e=>{
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();area.setRangeText('    ',area.selectionStart,area.selectionEnd,'end');area.setCustomValidity('')}
 };
 function text(){
  try{
   const value=globalThis.CodeGen.normalize(area.value);
   if(value.trim())return value;
   area.setCustomValidity(tr('Введите код'));
  }catch{area.setCustomValidity(tr('Файл слишком большой'))}
  area.reportValidity();return '';
 }
 form.querySelector('.save-snippet').onclick=()=>{
  const value=text();if(!value)return;
  if(!name.value.trim()){name.focus();name.setCustomValidity(tr('Имя фрагмента'));name.reportValidity();return}
  const item={name:name.value.trim(),text:value,lang:lang.value},i=o.snippets.findIndex(v=>v.name===item.name);
  if(i<0)o.snippets.push(item);else o.snippets[i]=item;
  o.customText=value;o.customLang=lang.value;refresh();saved.value=String(i<0?o.snippets.length-1:i);app.save();
 };
 name.oninput=()=>name.setCustomValidity('');
 form.onsubmit=e=>{
  e.preventDefault();const value=text();if(!value)return;
  Object.assign(o,{source:'custom',customText:value,customLang:lang.value});update('mode','code');
 };
 area.focus();
}
function options(){
 const s=app.p.settings,counted=['words','adaptive','strict','errors'].includes(s.mode);
 const d=modal('Параметры тренировки','<form>'+(counted?'<label>Количество слов<input name="count" type="number" min="1" max="10000" required></label>':'')+(!['time','sprint'].includes(s.mode)?'<label>Лимит времени в секундах · 0 без ограничения<input name="limit" type="number" min="0" max="86400" required></label>':'')+'<p>Сложность, тематика слов, пунктуация и раскладка клавиатуры доступны в настройках.</p>'+btn('settings','Все настройки','settings')+'<button class="primary">Применить и начать заново</button></form>');
 for(const i of d.querySelectorAll('input'))i.value=s[i.name];
 d.querySelector('form').onsubmit=e=>{e.preventDefault();for(const i of d.querySelectorAll('input'))s[i.name]=Number(i.value);app.save();app.go('train')};
}
const help={'Tab + Enter':'Начать заново','Enter':'Следующая тренировка после результатов','Esc':'Закрыть меню или выйти из режима концентрации','Backspace':'Исправить символ','Ctrl + K':'Открыть команды','Ctrl + ,':'Открыть настройки','F11':'Полноэкранный режим'};
function act(a){
 const [k,v]=a.split(':'),s=app.p.settings;
 if(Object.hasOwn(pages,k))return app.go(k);
 switch(k){
 case 'close':return $('.td-dialog').close();
 case 'restart':return app.go('train');
 case 'finish':return Engine.end();
 case 'modes':return choices('Режим тренировки','mode:',modes,s.mode);
 case 'mode':return v==='custom'?custom():update('mode',v);
 case 'custom':return custom();
 case 'customCode':return customCode();
 case 'value':return update(s.mode==='time'?'seconds':'count',Number(v));
 case 'language':return choices('Язык тренировки','lang:',{ru:'Русский',en:'English'},s.lang);
 case 'lang':return update('lang',v);
 case 'options':return options();
 case 'keyboard':document.querySelector("dialog").close();s.keyboard=!s.keyboard;app.save();$('[data-td="keyboard"]').classList.toggle('active',s.keyboard);if(Engine.refresh)Engine.refresh();else app.go('train');break;
 case 'sound':return choices('Звук клавиш','audio:',{off:'Тишина',mechanical:'Механическая клавиатура',soft:'Мягкие щелчки',typewriter:'Печатная машинка'},s.sound);
 case 'audio':s.sound=v;app.save();$('.td-dialog').close();$('[data-td="sound"]').innerHTML=icon(v==='off'?'mute':'sound');$('[data-td="sound"]').classList.toggle('active',v!=='off');break;
 case 'full':document.querySelector("dialog").close();return host.fullscreen();
 case 'help':return modal('Управление','<p>Печатайте сразу. Время отсчитывается с первого символа. Переключайте раскладку средствами Windows. Чтобы закончить досрочно, нажмите «Завершить».</p><div class="td-help">'+Object.entries(help).map(([a,b])=>'<span><kbd>'+a+'</kbd></span><span>'+b+'</span>').join('')+'</div>');
 case 'commands':return choices('Команды','',{...pages,...(app.page==='train'?{modes:'Выбрать режим',restart:'Начать заново',language:'Сменить язык',keyboard:'Показать или скрыть клавиатуру'}:{}),full:'Полный экран',help:'Управление'});
 }
}
document.addEventListener('click',e=>{const b=/** @type {HTMLElement} */ (/** @type {Element} */ (e.target).closest('[data-td]'));if(!b)return;b.blur();act(b.dataset.td)});
document.addEventListener('keydown',e=>{
 if(!window.app?.p)return;
 let action='';
 if(e.key==='F11')action='full';
 else if(e.ctrlKey&&e.code==='KeyK')action='commands';
 else if(e.ctrlKey&&e.code==='Comma')action='settings';
 else if($('dialog[open]'))return;
 else if(e.key==='Escape'){quiet=true;document.body.classList.remove('td-focus');/** @type {HTMLElement} */ (document.activeElement)?.blur();return}
 else if(/** @type {Element} */ (e.target).closest('input,textarea,select,[contenteditable]'))return;
 else if(app.page==='train'&&app.p.settings.mode==='code'&&['Enter','Tab'].includes(e.key)){tabAt=0;return}
 else if(e.key==='Tab'){tabAt=Date.now();return}
 else if(e.key==='Enter'&&Date.now()-tabAt<1400&&['train','result'].includes(app.page))action='restart';
 else if(e.key==='Enter'&&app.page==='result'&&!/** @type {Element} */ (e.target).closest('button'))action='train';
 else tabAt=0;
 if(action){e.preventDefault();e.stopImmediatePropagation();tabAt=0;if(!e.repeat)act(action)}
},true);
window.UI={shell,train};
})();


