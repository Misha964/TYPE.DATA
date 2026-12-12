(() => {
'use strict';
const tr=(key,params={})=>globalThis.I18n?.t(key,params)??key;
const en=()=>globalThis.I18n?.language==='en',locale=()=>en()?'en-US':'ru-RU';
const sources={snippets:'Базовый синтаксис',generated:'Генератор',custom:'Свой код'};
const modes={code:'Код',time:'На время',words:'По словам',infinite:'Бесконечная',sprint:'Спринт',quote:'Цитаты',custom:'Свой текст',errors:'Работа над ошибками',daily:'Испытание дня',adaptive:'Адаптивная',strict:'Без ошибок'};
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mode=r=>Object.hasOwn(modes,r.mode)?tr(modes[r.mode]):tr('Другое'),lang=r=>r.lang==='en'?'EN':'RU';
const num=n=>n.toLocaleString(locale(),{maximumFractionDigits:1}),sign=n=>(n>0?'+':'')+num(n),sum=(a,k)=>a.reduce((s,r)=>s+r[k],0),best=(a,k)=>a.reduce((s,r)=>Math.max(s,r[k]),0),mean=(a,k)=>a.length?sum(a,k)/a.length:0;
const day=t=>{const d=new Date(t);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)},today=()=>day(Date.now()),iso=d=>new Date(d*86400000).toISOString().slice(0,10),date=t=>new Date(t).toLocaleString(locale(),{dateStyle:'short',timeStyle:'short'}),duration=t=>t<60?num(t)+(en()?' s':' с'):Math.floor(t/60)+(en()?' min ':' мин ')+Math.floor(t%60)+(en()?' s':' с');
const reward=r=>Math.round(r.chars*r.accuracy/1000)+(r.chars?1:0)+(r.mode==='daily'&&r.words>=30?25:0);
function progress(h=app.p.history){
 const days=new Map();let xp=0;
 for(const r of h){const d=day(r.date);days.set(d,(days.get(d)||0)+1);xp+=reward(r)}
 let end=-Infinity,run=0,bestStreak=0;
 for(const d of [...days.keys()].sort((a,b)=>a-b)){run=end===d-1?run+1:1;end=d;bestStreak=Math.max(run,bestStreak)}
 return {today:days.get(today())||0,streak:end>=today()-1?run:0,bestStreak,xp,level:1+Math.floor(xp/500),days};
}
const badges=(h,p)=>[
 ['Точка отсчёта','Завершить тренировку',h.length,1,'M6 22V10l16 6-16 6Z'],
 ['Чистая выборка','Набрать 50 знаков со стопроцентной точностью',best(h.filter(r=>r.accuracy===100),'chars'),50,'M4 16l8 8L28 7'],
 ['Первая космическая','Достичь 60 WPM',best(h,'wpm'),60,'M3 24L13 14l5 4L28 6M18 6h10v10'],
 ['Скользящее среднее','Заниматься 7 дней подряд',p.bestStreak,7,'M3 18h5l4-9 6 15 4-10h7'],
 ['Большие данные','Напечатать 10 000 знаков',sum(h,'chars'),10000,'M6 26V16m7 10V9m7 17V4m7 22V12'],
 ['Две системы','Попробовать оба языка',new Set(h.map(lang)).size,2,'M2 25l7-18 7 18M5 19h8M17 7h12M23 7v18'],
 ['Контрольная группа','Пройти 5 ежедневных заданий',h.filter(r=>r.mode==='daily'&&r.words>=30).length,5,'M4 8h24v20H4ZM4 14h24M10 4v7m12-7v7M11 20l4 4 6-6'],
 ['Марафон наблюдений','Провести за тренировками 60 минут',Math.floor(sum(h,'seconds')/60),60,'M16 3a13 13 0 1 0 .01 0M16 8v9l6 3'],
 ['Сотая отметка','Достичь 100 WPM',best(h,'wpm'),100,'M16 2l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1Z']
];
const bar=(v,n)=>'<progress max="'+n+'" value="'+Math.min(v,n)+'"></progress>',metric=(name,v)=>'<div class="anMetric"><small>'+name+'</small><strong>'+v+'</strong></div>',metrics=a=>'<div class="anMetrics">'+a.map(x=>metric(...x)).join('')+'</div>';
function awards(root,h){
 const p=progress(h),list=badges(h,p),goal=app.p.settings.goal;
 root.innerHTML='<h1>Достижения</h1><div class="anSplit"><section class="panel"><div class="anLabel">'+esc(tr('ПРОФИЛЬ / {name}',{name:app.p.name}))+'</div><h2>'+tr('Уровень {n}',{n:p.level})+'</h2>'+bar(p.xp%500,500)+'<p>'+tr('{xp} XP всего · ещё {n} XP до следующего уровня',{xp:num(p.xp),n:500-p.xp%500})+'</p></section><section class="panel"><div class="anLabel">ЦЕЛЬ НА СЕГОДНЯ</div><h2>'+tr('{n} / {goal} тренировок',{n:p.today,goal})+'</h2>'+bar(p.today,goal)+'<p>'+tr('Серия в днях — {n} · лучшая — {best}',{n:p.streak,best:p.bestStreak})+'</p><button id="anDaily">Испытание дня · 30 слов</button></section></div><h2 class="anSection">'+tr('Коллекция · {n}',{n:list.filter(b=>b[2]>=b[3]).length})+' / '+list.length+'</h2><div class="anBadges">'+list.map(([name,desc,v,n,path])=>'<article class="'+(v>=n?'won':'')+'"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'"/></svg><h3>'+name+'</h3><p>'+desc+'</p>'+bar(v,n)+'<small>'+(v>=n?'Получено':num(v)+' / '+num(n))+'</small></article>').join('')+'</div><p>За занятие начисляется 1 XP и ещё примерно 1 XP за каждые 10 знаков с учётом точности. За завершение ежедневного задания добавляется 25 XP.</p>';
 $('#anDaily').onclick=()=>start('daily');
}
function start(mode){app.p.settings.mode=mode;app.save();app.go('train')}
const Y='#ffdd00',G='#aaa',R='#ff5252';
function plot(c,w,h,data,trend=false,hover=-1){
 const l=48,r=w-46,t=24,b=h-34,max=Math.max(10,Math.ceil(Math.max(best(data,'wpm'),trend?0:best(data,'raw'))/10)*10);
 const x=i=>data.length===1?(l+r)/2:l+(r-l)*(trend?i/(data.length-1):data[i].t/(data.at(-1).t||1)),y=(v,m=max)=>b-(b-t)*v/m;
 c.font='12px "JetBrains Mono"';c.textBaseline='middle';c.lineWidth=1;
 for(let i=0;i<=4;i++){const yy=y(max*i/4);c.strokeStyle='#353535';c.beginPath();c.moveTo(l,yy);c.lineTo(r,yy);c.stroke();c.fillStyle=G;c.textAlign='right';c.fillText(num(max*i/4),l-8,yy);if(trend){c.textAlign='left';c.fillText(i*25+'%',r+6,yy)}}
 const ticks=Math.min(data.length,Math.max(2,Math.floor(w/95)));
 for(let j=0;j<ticks;j++){const i=Math.round(j*(data.length-1)/Math.max(1,ticks-1)),xx=x(i);c.strokeStyle='#282828';c.beginPath();c.moveTo(xx,t);c.lineTo(xx,b);c.stroke();c.textAlign='center';c.fillText(trend?'№ '+(i+1):duration(data[i].t),xx,b+18)}
 for(const [k,color] of [[trend?'accuracy':'raw',G],['wpm',Y]]){
  c.strokeStyle=color;c.lineWidth=k==='wpm'?2.5:5;c.lineJoin='round';c.beginPath();data.forEach((d,i)=>c.lineTo(x(i),y(d[k],k==='accuracy'?100:max)));c.stroke();
  data.forEach((d,i)=>{if(data.length<24||i===hover||(k==='wpm'&&d.errors)){c.fillStyle=k==='wpm'&&d.errors?R:color;c.beginPath();c.arc(x(i),y(d[k],k==='accuracy'?100:max),i===hover?6:3.5,0,Math.PI*2);c.fill()}});
 }
 if(hover>=0){c.strokeStyle='#ffffff66';c.lineWidth=1;c.beginPath();c.moveTo(x(hover),t);c.lineTo(x(hover),b);c.stroke()}
 return x;
}
let observer;
const chart=trend=>'<div class="anLegend"><span>● WPM</span>　● '+(trend?tr('Точность, %'):'Raw WPM')+'　<b>● Ошибки</b></div><div class="anPlot"><canvas tabindex="0" aria-label="График. Используйте стрелки для просмотра значений"></canvas><output hidden></output></div>';
function bindPlot(data,trend=false){
 observer?.disconnect();const el=$('.anPlot canvas'),tip=$('.anPlot output');let x,idx=-1;
 function draw(){if(!el.isConnected)return;const w=el.clientWidth,h=el.clientHeight,d=devicePixelRatio;el.width=w*d;el.height=h*d;const c=el.getContext('2d');c.scale(d,d);x=plot(c,w,h,data,trend,idx);const v=data[idx];tip.hidden=!v;if(v){tip.textContent=(trend?date(v.date):duration(v.t))+' · '+v.wpm+' WPM · '+(trend?num(v.accuracy)+'%':v.raw+' Raw')+' · '+tr('{n} ошибок',{n:v.errors});tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(idx)-tip.offsetWidth/2))+'px'}}
 observer=new ResizeObserver(()=>el.isConnected?draw():observer?.disconnect());observer.observe(el);draw();
 el.onpointermove=e=>{let nearest=-1,dist=Infinity;data.forEach((_,i)=>{const a=Math.abs(e.offsetX-x(i));if(a<dist){dist=a;nearest=i}});if(idx!==nearest){idx=nearest;draw()}};
 el.onmouseleave=el.onblur=()=>{idx=-1;draw()};el.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();idx=Math.max(0,Math.min(data.length-1,idx+(e.key==='ArrowRight'?1:-1)));draw()}};
}
async function png(r){
 await document.fonts.ready;const el=document.createElement('canvas');el.width=1440;el.height=800;const c=el.getContext('2d');c.fillStyle='#101010';c.fillRect(0,0,1440,800);
 const label=(s,x,y,font,color='#f5f5f5')=>{c.font=font;c.fillStyle=color;c.fillText(s,x,y)};
 label('TYPE.DATA',66,85,'700 36px Unbounded',Y);label(mode(r)+'   /   '+lang(r)+'   /   '+date(r.date),66,139,'24px Manrope',G);
 for(let i=0;i<9;i++){c.fillStyle=Y;c.fillRect(1060+i*35,130-i*10,20,20+i*10)}
 label(r.wpm+' WPM',66,285,'700 80px Unbounded',Y);label(num(r.accuracy)+'% '+tr('Точность'),740,235,'700 36px Manrope');label(r.cpm+' CPM    /    '+duration(r.seconds)+'    /    +'+reward(r)+' XP',740,285,'26px Manrope');
 c.save();c.translate(66,350);c.scale(1.6,1.6);plot(c,810,210,r.series);c.restore();
 label('● WPM',66,748,'24px Manrope',Y);label('● Raw WPM',210,748,'24px Manrope',G);label(tr('● Ошибки'),410,748,'24px Manrope',R);
 await host.exportFile('TYPE.DATA-'+iso(day(r.date))+'.png',el.toDataURL());
}
function result(root,h){
 const r=h.at(-1);if(!r){root.textContent='Пока нет результатов';return}
 const prev=h.slice(0,-1),last=prev.at(-1),record=r.wpm>best(prev,'wpm'),old=badges(prev,progress(prev)),earned=badges(h,progress(h)).filter((b,i)=>b[2]>=b[3]&&old[i][2]<old[i][3]);
 if(earned.length)Engine.award();
 root.innerHTML='<div class="anLabel">'+(en()?'RESULT':'РЕЗУЛЬТАТ')+'　/　'+mode(r)+'　/　'+lang(r)+'　/　'+date(r.date)+'</div><div class="anHero"><h1>'+r.wpm+' <small>WPM</small></h1><div>'+(record?'<strong class="anRecord">◆ Новый личный рекорд</strong>':tr('Рекорд · {n} WPM',{n:best(h,'wpm')}))+'<p>'+(last?tr('{n} WPM к прошлой тренировке',{n:sign(r.wpm-last.wpm)}):'Первая тренировка')+'</p></div><strong>+'+reward(r)+' XP</strong></div>'+metrics([['Точность',num(r.accuracy)+'%'],['CPM',r.cpm],['Raw WPM',r.raw],['Стабильность',r.stability+'%'],['Ошибки',r.errors],['Исправления',r.corrections],['Слова',r.words],['Время',duration(r.seconds)]])+(earned.length?'<p class="anGold">'+tr('Получено')+' · '+earned.map(b=>tr(b[0])).join(' · ')+'</p>':'')+chart(false)+'<div class="row"><button class="primary" id="anNext">Новая тренировка　↵</button><button id="anRepeat">Повторить</button><button id="anErrors">Отработать ошибки</button><button id="anPNG">Сохранить PNG ↓</button></div>';
 bindPlot(r.series);$('#anNext').onclick=()=>app.go('train');$('#anRepeat').onclick=()=>{app.repeat=Engine.source();app.go('train')};const practice=$('#anErrors');
 if(r.mode==='code'){
  const mistakes=Engine.source().split('\n').filter(line=>Object.hasOwn(r.badWords,line.trim()));
  practice.disabled=!mistakes.length;
  practice.onclick=()=>{
   app.repeat=mistakes.join('\n');
   app.go('train');
  };
 }else{
  practice.onclick=()=>start('errors');
  practice.disabled=!h.some(v=>v.mode!=='code'&&v.lang===r.lang&&v.errors);
 }
 $('#anPNG').onclick=()=>png(r).catch(e=>alert(e.message));
}
function counts(h,key){const m=new Map();for(const r of h)for(const [k,v] of Object.entries(r[key]||{}))m.set(k,(m.get(k)||0)+v);return [...m].sort((a,b)=>b[1]-a[1])}
function ranks(name,items){return '<section><h3>'+name+'</h3>'+(items.slice(0,6).map(([k,v])=>'<div class="anRank"><span>'+esc(k===' '?tr('Пробел'):k)+'</span><b>'+num(v)+'</b></div>').join('')||'Нет ошибок')+'</section>'}
function heat(h,language){
 const m=new Map(counts(h.filter(r=>lang(r)===language),'letters'));
 const rows=language==='RU'?['ё1234567890-=','йцукенгшщзхъ\\','фывапролджэ','ячсмитьбю.', ' '].map(row=>Array.from(row,k=>[k,k,m.get(k)||0])):globalThis.KeyboardLayout.rows.map(row=>row.filter(k=>k.base).map(k=>[k.base,k.shifted&&k.shifted.toLowerCase()!==k.base?k.base+' '+k.shifted:k.label,(m.get(k.base)||0)+(k.shifted!==k.base?(m.get(k.shifted)||0):0)]));
 const peak=rows.reduce((v,row)=>row.reduce((v,k)=>Math.max(v,k[2]),v),1);
 return '<div class="anKeys" aria-label="'+language+'">'+rows.map(row=>'<div>'+row.map(([k,label,n])=>'<span title="'+esc(label)+' · '+tr('{n} ошибок',{n})+'" style="'+(n?'background:rgba(255,221,0,'+(.35+.65*n/peak)+');color:#080808':'')+'">'+esc(label)+'</span>').join('')+'</div>').join('')+'</div>';
}
function calendar(h,end){
 const days=progress(h).days,max=h.length?Math.max(1,...Array.from(days.values()).slice(-400)):1;
 let cells='';for(let d=end-363;d<=end;d++){const n=days.get(d)||0;cells+='<i title="'+iso(d)+' · '+n+'" style="background:'+(n?'rgba(255,221,0,'+Math.min(1,.32+.68*n/max)+')':'#252525')+'"></i>'}
 return '<h2 class="anSection">Активность</h2><p>'+iso(end-363)+' — '+iso(end)+' · '+tr('Чем ярче день, тем больше тренировок')+'</p><div class="anCalendar">'+cells+'</div>';
}
function stats(root,h){
 root.innerHTML='<h1>Статистика</h1><div class="row anFilters"><select aria-label="Язык" id="anLang"><option value="">Оба языка</option><option value="ru">Русский</option><option value="en">Английский</option></select><select id="anMode" aria-label="Режим"><option value="">Все режимы</option>'+Object.entries(modes).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><label>С <input type="date" id="anFrom"></label><label>по <input type="date" id="anTo"></label><button id="anClear">Сбросить</button></div><div id="anReport"></div>';
 const filter=(id,title,entries)=>{
  const select=document.createElement('select');select.id='an'+id;select.setAttribute('aria-label',tr(title));
  select.add(new Option(tr(title),''));
  for(const [key,label] of entries)select.add(new Option(tr(label),key));
  $('#anClear').before(select);return select;
 };
 const ids=[...new Set([...globalThis.CodeGen.languages,...h.filter(r=>r.mode==='code'&&r.codeLang).map(r=>r.codeLang)])];
 const labels={python:'Python',javascript:'JavaScript',typescript:'TypeScript',cpp:'C++',kotlin:'Kotlin',sql:'SQL',csharp:'C#',text:'TXT'};
 const language=filter('CodeLang','Все языки',ids.map(id=>[id,Object.hasOwn(labels,id)?labels[id]:id]));
 const source=filter('CodeSource','Все источники',Object.entries(sources));
 const val=id=>$('#an'+id).value,asDay=(id,f)=>val(id)?Date.parse(val(id))/86400000:f;
 function update(){
  const code=val('Mode')==='code';language.hidden=source.hidden=!code;
  observer?.disconnect();const end=asDay('To',today()),from=asDay('From',-Infinity),all=h.filter(r=>(!val('Lang')||r.lang===val('Lang'))&&(!val('Mode')||r.mode===val('Mode'))&&(!code||((!val('CodeLang')||r.codeLang===val('CodeLang'))&&(!val('CodeSource')||r.codeSource===val('CodeSource'))))),a=all.filter(r=>day(r.date)>=from&&day(r.date)<=end),out=$('#anReport');
  if(!a.length){out.innerHTML='<section class="panel"><h2>'+(h.length?'В выборке нет тренировок':'Здесь появится ваша динамика')+'</h2><p>'+(h.length?'Измените даты, язык или режим.':'Завершите первое занятие, чтобы увидеть скорость, точность и карту ошибок.')+'</p><button class="primary">К тренировке</button></section>';globalThis.I18n?.localize(out);out.querySelector('button').onclick=()=>app.go('train');return}
  const letters=counts(a,'letters'),pairs=counts(a,'pairs'),words=counts(a,'badWords'),weak=letters[0]?.[0],tip=weak?tr('Чаще всего ошибки возникают на «{key}» ({n}). Попробуйте адаптивную тренировку в спокойном темпе.',{key:esc(weak),n:letters[0][1]}):mean(a,'stability')<70?'Попробуйте удерживать ровный темп в течение минуты. Следите за стабильностью на экране результата.':'Ошибок нет. Попробуйте спринт, чтобы проверить скорость на короткой дистанции.';
  out.innerHTML=metrics([['Тренировки',a.length],['Средняя скорость',num(mean(a,'wpm'))+' WPM'],['Рекорд',best(a,'wpm')+' WPM'],['Точность',num(mean(a,'accuracy'))+'%'],['Время',duration(sum(a,'seconds'))],['Знаки',num(sum(a,'chars'))]])+chart(true)+'<div class="row"><h2>Сравнение периодов</h2><select aria-label="Длина периода" id="anPeriod"><option value="7">7 дней</option><option value="30">30 дней</option><option value="90">90 дней</option></select></div><div id="anCompare"></div>'+calendar(a,end)+'<h2 class="anSection">Карта ошибок</h2><p>Яркость показывает число ошибок на клавише. Наведите указатель, чтобы увидеть количество.</p><div class="anSplit">'+['RU','EN'].filter(l=>a.some(r=>lang(r)===l)).map(l=>heat(a,l)).join('')+'</div><div class="anRanks">'+ranks('Буквы',letters)+ranks('Сочетания',pairs)+ranks('Слова',words)+'</div><section class="panel"><div class="anLabel">РЕКОМЕНДАЦИЯ</div><p>'+tip+'</p>'+(weak?'<button id="anPractice">Тренировать буквы</button>':'')+'</section><h2 class="anSection">'+tr('История · {n}',{n:a.length})+'</h2><div class="anScroll"><table><thead><tr><th>Дата</th><th>Режим</th><th>WPM</th><th>Точность</th><th>Ошибки</th><th>Время</th><th>XP</th></tr></thead><tbody></tbody></table></div><button id="anMore">Показать ещё</button>';
  bindPlot(a,true);
  if(weak)$('#anPractice').onclick=()=>{app.p.settings.trainingLang=app.p.settings.lang=a.find(r=>r.letters[weak])?.lang||'ru';start('adaptive')};
  function compare(){const n=+val('Period');$('#anCompare').innerHTML='<div class="anSplit">'+[end-n,end].map(d=>{const rows=all.filter(r=>day(r.date)>d-n&&day(r.date)<=d);return '<section class="panel"><small>'+iso(d-n+1)+' — '+iso(d)+'</small><p>'+(rows.length?num(mean(rows,'wpm'))+' WPM　·　'+num(mean(rows,'accuracy'))+'%　·　'+(en()?'sessions ':'занятий ')+rows.length:tr('Нет тренировок'))+'</p></section>'}).join('')+'</div>'}
  $('#anPeriod').onchange=compare;compare();
  let i=a.length;function more(){let html='';for(let j=0;j<50&&i>0;j++){const r=a[--i];html+='<tr><td>'+date(r.date)+'</td><td>'+mode(r)+' · '+lang(r)+(r.mode==='code'?' · '+esc(r.codeLang||'')+' · '+esc(tr(sources[r.codeSource]||'')):'')+'</td><td>'+r.wpm+'</td><td>'+num(r.accuracy)+'%</td><td>'+r.errors+'</td><td>'+duration(r.seconds)+'</td><td>+'+reward(r)+'</td></tr>'}out.querySelector('tbody').insertAdjacentHTML('beforeend',html);$('#anMore').hidden=!i}
  $('#anMore').onclick=more;more();globalThis.I18n?.localize(out);
 }
 root.querySelectorAll('select,input').forEach(el=>el.onchange=update);$('#anClear').onclick=()=>stats(root,h);update();globalThis.I18n?.localize(root);
}
window.Analytics={progress,render(page){observer?.disconnect();const root=$('#main');root.innerHTML='<section class="an"></section>';({stats,awards,result})[page](root.firstChild,app.p.history);globalThis.I18n?.localize(root)}};
})();
