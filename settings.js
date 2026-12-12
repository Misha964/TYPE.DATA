window.Settings={render(){
const tr=globalThis.I18n.t;
const p=app.p,s=p.settings,root=document.querySelector('#main');
root.innerHTML='<section class="prefs"><h1>Настройки</h1><div class="prefgrid"><section><h2>Профиль</h2><div class="row" id="profiles"></div><form><input required maxlength="40" placeholder="Имя нового профиля"><button>Создать</button></form><div id="general"></div><h2>Звук</h2><div id="audio"></div></section><section><h2>Содержание тренировок</h2><div id="content"></div><div id="dict"></div></section></div><h2>Данные на этом компьютере</h2><p>Копия JSON содержит все профили, тексты и настройки. CSV содержит историю текущего профиля.</p><div class="row" id="files"></div><p role="status"></p></section>';
const q=id=>root.querySelector(id),el=(tag,parent,label)=>{const a=document.createElement(tag);parent.append(a);if(label)a.textContent=label;return a};
const status=t=>q('[role=status]').textContent=tr(t);
const run=fn=>async()=>{try{await fn()}catch(e){alert(tr(e.message))}};
function button(id,title,fn){const b=el('button',q(id),title);b.onclick=run(fn);return b}
app.profiles.forEach((v,i)=>{const b=button('#profiles',v.name,()=>app.switchProfile(i));if(i===app.index)b.className='primary'});
q('form').onsubmit=e=>{e.preventDefault();const n=q('form input').value.trim();if(n&&!app.profiles.some(v=>v.name===n))app.newProfile(n);else alert(tr('Введите уникальное имя'))};
function field(id,k,title,options){
 const l=el('label',q('#'+id),title),a=el(options?'select':'input',l);
 if(options)Object.entries(options).forEach(([v,t])=>a.add(new Option(t,v)));
 else if(typeof s[k]==='boolean'){a.type='checkbox';a.checked=s[k]}
 else {a.type=k==='volume'?'range':'number';a.min=k==='volume'?0:1;a.max=100}
 a.name=k;a.value=s[k];a.onchange=()=>{s[k]=a.type==='checkbox'?a.checked:typeof s[k]==='number'?Math.max(+a.min,Math.min(+a.max||100,Math.round(+a.value))):a.value;a.value=s[k];app.save();if(k==='uiLang'||k==='trainingLang')app.go('settings')};
 return l;
}
for(const [key,title] of [['trainingLang','Язык тренировок'],['uiLang','Язык интерфейса']])field('general',key,title,{ru:'Русский',en:'English'});
field('general','goal','Тренировок в день');field('general','keyboard','Экранная клавиатура');field('general','fingers','Зоны пальцев');
field('audio','sound','Звук клавиш',{off:'Тишина',mechanical:'Механика',soft:'Мягкие щелчки',typewriter:'Печатная машинка'});field('audio','volume','Громкость');
field('content','difficulty','Сложность',['Начальная','Обычная','Продвинутая','Экспертная']);
field('content','topic','Словарь',{common:'Частые слова',short:'Короткие',rawdata:'Данные',long:'Длинные',hard:'Сложные',data:'Анализ данных',code:'Программирование',math:'Математика',stats:'Статистика',dictionary:'Мой словарь'});
for(const [k,t] of Object.entries({numbers:'Числа',punctuation:'Пунктуация',caps:'Заглавные буквы',yo:'Различать Е и Ё'})){const label=field('content',k,t);if(k==='yo'&&s.trainingLang==='en')label.hidden=true;}
function pick(ext,cb){const a=document.createElement('input');a.type='file';a.accept=ext;a.onchange=run(async()=>cb((await a.files[0].text()).replace(/^\uFEFF/,'')));a.click()}
button('#dict','Загрузить словарь TXT',()=>pick('.txt',t=>{if(!t.trim())throw Error('Пустой словарь');s.dictionary=t;s.topic='dictionary';app.save();app.go('settings')}));
el('small',q('#dict'),s.dictionary?tr('Слов в файле — {count}',{count:s.dictionary.trim().split(/\s+/).length}):'TXT в кодировке UTF-8');
button('#files','Сохранить копию JSON',()=>host.exportFile('TYPE.DATA.json',JSON.stringify(app.backup())));
button('#files','Импорт JSON',()=>pick('.json',t=>app.replaceBackup(JSON.parse(t))));
button('#files','Предыдущая копия',async()=>{const d=await host.restore();if(d)app.replaceBackup(d);else status('Предыдущей копии пока нет')});
function csvCell(value){
 let text=typeof value==='object'?JSON.stringify(value):String(value??'');
 if(typeof value==='string'&&/^[=+@\-\t\r]/.test(value))text="'"+text;
 return /[;"\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;
}
button('#files','История CSV',()=>{const keys='date lang mode seconds wpm cpm raw accuracy stability errors corrections words chars codeLang codeSource letters pairs badWords'.split(' ');return host.exportFile('history.csv','\uFEFF'+[keys.join(';'),...p.history.map(r=>keys.map(k=>k==='date'?new Date(r.date).toISOString():csvCell(r[k])).join(';'))].join('\r\n'))});
button('#files','Сбросить прогресс',()=>{if(confirm(tr('Удалить историю, опыт и достижения текущего профиля?'))){p.history=[];app.save();app.go('settings')}}).className='danger';
}};
