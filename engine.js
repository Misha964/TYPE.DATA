/* TYPE.DATA offline trainer. All text is rendered through textContent. */
Object.assign(globalThis,{Engine:(()=>{
const tr=k=>globalThis.I18n?.t(k)??k;
const split=s=>String(s||'').trim().normalize().split(/\s+/u).filter(Boolean);
const topics={
data:['данные анализ выборка таблица строка признак модель обучение прогноз кластер очистка фильтр разметка группировка визуализация график диаграмма масштаб индекс метрика наблюдение источник запрос сводка корреляция тренд вывод гипотеза эксперимент пропуск','data analysis sample table row feature model training prediction cluster cleaning filter label grouping visualization chart scale index metric observation source query summary correlation trend inference hypothesis experiment missing value'],
code:['функция массив цикл условие класс модуль объект стек очередь список строка метод аргумент код отладка сборка поток память запрос переменная алгоритм словарь исключение тест интерфейс структура компилятор библиотека итератор рекурсия','function array loop condition class module object stack queue list string method argument code debug build thread memory query variable algorithm dictionary exception test interface structure compiler library iterator recursion'],
math:['сумма число предел функция интеграл производная логарифм степень корень дробь вектор матрица система уравнение множество угол радиус окружность квадрат теорема доказательство парабола синус косинус модуль ноль график объём площадь равенство','sum number limit function integral derivative logarithm power root fraction vector matrix system equation set angle radius circle square theorem proof parabola sine cosine modulus zero graph volume area equality'],
stats:['среднее медиана мода дисперсия отклонение квантиль квартиль вероятность распределение выборка оценка параметр интервал доверие частота разброс гистограмма выброс ошибка регрессия зависимость плотность ковариация критерий значимость гипотеза мощность разбивка ранг','mean median mode variance deviation quantile quartile probability distribution sample estimate parameter interval confidence frequency spread histogram outlier error regression dependence density covariance criterion significance hypothesis power breakdown rank']};
const quotes=[
['Краткость - сестра таланта. Антон Чехов','Счастливые часов не наблюдают. Александр Грибоедов','На рассвете город кажется чертежом. Тени проводят по улицам длинные линии, а окна отмечают первые точки света.','Мы считали поезда до самого вечера. Когда на листе появилась последняя отметка, стало ясно, в какой час станция оживает.','Хороший график начинается с вопроса. Сначала решите, что хотите узнать, затем выбирайте масштаб и цвет.','Не спешите обгонять собственные пальцы. Ровный ритм помогает замечать ошибки и постепенно набирать скорость.','В библиотеке тихо шелестят страницы. За окном идёт снег, и на тёмном стекле отражается настольная лампа.','У каждого маршрута есть свой ритм. По утрам мы идём вдоль реки, а вечером возвращаемся через старый парк.'],
['Brevity is the soul of wit. William Shakespeare','The course of true love never did run smooth. William Shakespeare','At dawn the city looks like a drawing. Shadows trace long lines across the streets and windows mark the first points of light.','We counted trains until dusk. By the last mark on the page we knew exactly when the station came alive.','A useful chart begins with a question. Decide what you want to learn before choosing a scale or a color.','Keep a steady rhythm and give your fingers time to find the keys. Speed will come with practice.','Pages rustle in the library. Snow falls outside and the dark window reflects the light of a small desk lamp.','Every route has its own rhythm. In the morning we walk along the river and at night we return through the old park.']];
const bank={},inc=(map,k)=>{if(k)map[k]=(map[k]||0)+1};
function ranked(history,lang,key){
 const sums=Object.create(null);
 for(const h of history)if(h.lang===lang&&h.mode!=='code')for(const [k,v] of Object.entries(h[key]||{}))sums[k]=(sums[k]||0)+Number(v);
 return Object.keys(sums).sort((a,b)=>sums[b]-sums[a]);
}
function generate(s,h,repeat,day=new Date()){
 const m=s.mode,l=s.trainingLang||s.lang,en=+(l==='en'),daily=m==='daily';
 if(m==='code'){
  const o=s.codeSettings, custom=o.source==='custom', exercise=repeat!=null?{text:repeat,source:s.repeatCodeSource||o.source}:custom?{text:globalThis.CodeGen.normalize(o.customText),source:'custom'}:globalThis.CodeGen.create(o);
  return {words:exercise.text.split('\n'),text:exercise.text,codeLang:custom?o.customLang:o.lang,codeSource:exercise.source,endless:false,limit:+s.limit||Infinity,next:()=>''};
 }
 let seed=day.getFullYear()*10000+(day.getMonth()+1)*100+day.getDate();
 const random=daily?()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296):Math.random;
 const pick=a=>a[Math.floor(random()*a.length)];
 const all=bank[l]??=split(globalThis.TDWords[l]);
 let pool=all,topic=daily?'common':s.topic;
 if(en&&daily&&globalThis.TDContent)pool=globalThis.TDContent.daily;
 else if(en&&topic!=='common'&&globalThis.TDContent?.topics[topic])pool=globalThis.TDContent.topics[topic];
 else if(topic==='rawdata')pool=split('запись поле строка столбец ключ значение таблица набор массив число дата индекс тип байт формат файл размер единица метка атрибут');
 else if(topics[topic])pool=split(topics[topic][en]);
 else if(topic==='dictionary')pool=split(s.dictionaries?.[l]??s.dictionary);
 else if(topic==='short')pool=all.filter(w=>w.length<=4);
 else if(topic==='long')pool=all.filter(w=>w.length>=9);
 else if(topic==='hard')pool=all.filter(w=>w.length>=10||(/[ъщфэцё]|[qxz]/.test(w)&&w.length>=7));
 else pool=all.slice(0,daily?1200:[400,2400,5000,6500][s.difficulty]||2400);
 if(!pool.length)pool=all;
 const d=daily?1:s.difficulty;
 const filtered=pool.filter(w=>d===0?w.length<=5:d===2?w.length>=6:d===3?w.length>=8:true);
 if(filtered.length>=Math.min(10,pool.length)&&topic!=='dictionary')pool=filtered;
 if(m==='errors'){const bad=ranked(h,l,'badWords').slice(0,100);if(bad.length)pool=bad}
 if(m==='adaptive'){const weak=ranked(h,l,'letters').filter(k=>/\p{L}/u.test(k)).slice(0,4);const focus=all.filter(w=>weak.some(k=>w.includes(k.toLowerCase())));if(focus.length)pool=focus}
 const endless=['infinite','time','sprint'].includes(m);
 const limit=m==='time'?+s.seconds:m==='sprint'?10:+s.limit>0?+s.limit:Infinity;
 let bag=[],last='';
 function next(){
  if(!bag.length)bag=[...new Set(pool)];
  let i=Math.floor(random()*bag.length);if(bag.length>1&&bag[i]===last)i=(i+1)%bag.length;
  let w=last=bag[i];bag[i]=bag.at(-1);bag.pop();
  if(!daily&&m!=='errors'){
   if(s.caps&&random()<.28)w=w[0].toUpperCase()+w.slice(1);
   if(s.numbers&&random()<.18)w+=Math.floor(random()*1000);
   if(s.punctuation&&random()<.25)w+=pick(['.',',','!','?']);
  }
  return w;
 }
 let words=split(repeat||(m==='custom'?s.custom:m==='quote'?pick(en&&globalThis.TDContent?globalThis.TDContent.quotes:quotes[en]):''));
 if(!words.length)words=Array.from({length:daily?30:endless?120:Math.max(1,Math.min(100000,+s.count||25))},next);
 return {words,endless,limit,next};
}
const chars=w=>Array.from(w||'');
function session(s,h,repeat){
 const g=generate(s,h,repeat),typed=[[]],series=[],letters=Object.create(null),pairs=Object.create(null),badWords=Object.create(null);
 let i=0,attempts=0,errors=0,corrections=0,correct=0,closed=false,skipped=0,lastSample=0,previousErrors=0,previousCorrect=0,previousAttempts=0,sum=0,squares=0,n=0;
 const code=s.mode==='code',lang=code?'en':s.trainingLang||s.lang,automatic=[],lines=code?g.words.map(chars):null;
 let mismatches=0;
 const norm=c=>code?c:s.yo?c:c?.replace(/ё/g,'е').replace(/Ё/g,'Е');
 const match=(a,b)=>norm(a)===norm(b);
 function expected(){return (code?lines[i]:chars(g.words[i]))[typed[i].length]||(code?'\n':' ')}
 function codePress(k){
  const a=typed[i],j=a.length,target=lines[i];
  if(k==='Backspace'){
   if(j>(automatic[i]||0)){if(a.pop()===target[j-1])correct--;corrections++}
   else if(i){typed.pop();automatic.pop();i--;correct--;corrections++}
   return false;
  }
  if(k==='Enter')k='\n';
  if(k==='Tab'||k==='\t'){
   if(s.codeSettings.autoIndent!==false)return false;
   if(target[j]===' '){let n=0;while(n<4-j%4&&target[j+n]===' '){a.push(' ');attempts++;correct++;n++}
    closed=i===lines.length-1&&a.length===target.length;return false}
   k='\t';
  }
  const wanted=expected(),bad=k!==wanted;
  attempts++;
  if(bad){errors++;inc(letters,wanted);inc(badWords,g.words[i].trim());if(j)inc(pairs,target[j-1]+wanted)}
  if(k==='\n'||j>=target.length){
   if(bad||i===lines.length-1)return true;
   correct++;typed.push([]);i++;automatic[i]=0;
   if(s.codeSettings.autoIndent!==false){while(lines[i][automatic[i]]===' '){typed[i].push(' ');automatic[i]++}}
  }else{a.push(k);if(!bad)correct++}
  closed=i===lines.length-1&&typed[i].length===lines[i].length;
  return bad;
 }
 function press(k){
  if(closed)return;
  mismatches=globalThis.KeyboardLayout?.mismatch(k,lang)&&k!==expected()?mismatches+1:0;
  if(code)return codePress(k);
  const w=g.words[i],a=typed[i],target=chars(w),j=a.length;
  if(k==='Backspace'){
   if(j){if(match(a.pop(),target[j-1]))correct--;corrections++}
   else if(i){typed.pop();i--;correct--;skipped-=Math.max(0,chars(g.words[i]).length-typed[i].length);corrections++}
   return;
  }
  if(k===' '&&!j)return;
  attempts++;
  const space=k===' ',bad=space?j<target.length:!match(k,target[j]);
  if(bad){
   errors++;inc(badWords,w);inc(letters,(target[j]||k).toLowerCase());
   if(j>0&&target[j])inc(pairs,(target[j-1]+target[j]).toLowerCase());
  }
  if(space){
   skipped+=Math.max(0,target.length-j);
   if(i+1<g.words.length){correct++;i++;typed.push([])}else closed=true;
  }else{a.push(k);if(!bad)correct++}
  if(g.endless&&g.words.length-i<50)for(let b=0;b<100;b++)g.words.push(g.next());
  if((bad&&s.mode==='strict')||(!g.endless&&i===g.words.length-1&&typed[i].length>=chars(g.words[i]).length))closed=true;
  return bad;
 }
 const rate=(c,t)=>Math.round(Math.max(0,c)*12/Math.max(.25,t));
 function metrics(time,final=false){
  const t=Math.max(0,Math.min(time,g.limit)),dt=t-lastSample;
  if(dt>=1||(final&&dt>0)){
   const v=rate(correct-previousCorrect,dt);
   series.push({t:+t.toFixed(3),wpm:v,raw:rate(attempts-previousAttempts,dt),errors:errors-previousErrors});
   sum+=v*dt;squares+=v*v*dt;n+=dt;lastSample=t;previousErrors=errors;previousCorrect=correct;previousAttempts=attempts;
  }
  const avg=sum/n,stability=avg?Math.round(Math.max(0,1-Math.sqrt(Math.max(0,squares/n-avg*avg))/avg)*100):0;
  return {date:Date.now(),mode:s.mode,lang,layoutWarning:mismatches>=2,...(code?{codeLang:g.codeLang,codeSource:g.codeSource}:{}),seconds:t,remaining:Number.isFinite(g.limit)?Math.max(0,g.limit-t):null,wpm:rate(correct,t),cpm:Math.round(correct*60/Math.max(.25,t)),raw:rate(attempts,t),accuracy:attempts?+(100*(attempts-errors)/(attempts+skipped)).toFixed(2):100,stability,errors,corrections,words:i+Number(typed[i].length>=(code?lines[i]:chars(g.words[i])).length),chars:attempts,letters,pairs,badWords,series,active:attempts>0};
 }
 return {g,typed,lines,match,press,expected,metrics,get index(){return i},get done(){return closed}};
}
let context,settings={};
function sound(kind){
 if(!settings.sound||settings.sound==='off'||!+settings.volume)return;
 try{
  context??=new AudioContext();if(context.state==='suspended')context.resume().catch(()=>{});
  const tones=({error:[145,105],finish:[440,660,880],award:[523,659,784,1047],mechanical:[470,210],soft:[310],typewriter:[940,390,1500]})[kind]||[];
  const key=kind===settings.sound;
  tones.forEach((f,i)=>{
   const o=context.createOscillator(),v=context.createGain(),t=context.currentTime+i*(key?.009:.09),end=t+(key?(kind==='soft'?.032:.055):.19);
   o.type=kind==='mechanical'?'square':kind==='typewriter'?'sawtooth':'sine';o.frequency.setValueAtTime(f,t);
   if(key)o.frequency.exponentialRampToValueAtTime(f*.35,end);
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime((key?.07:.15)*settings.volume/100,t+.002);v.gain.exponentialRampToValueAtTime(.0001,end);
   o.connect(v).connect(context.destination);o.start(t);o.stop(end);
  });
 }catch{/* An unavailable audio device must never interrupt typing. */}
}
function el(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
function board(root,s){
 root.replaceChildren();root.hidden=!s.keyboard;
 const keys=new Map(),ru=s.mode!=='code'&&(s.trainingLang||s.lang)==='ru';
 if(!s.keyboard)return ()=>{};
 const rows=[['`1234567890-=','ё1234567890-=','~!@#$%^&*()_+','Ё!"№;%:?*()_+'],['qwertyuiop[]\\','йцукенгшщзхъ\\','QWERTYUIOP{}|','ЙЦУКЕНГШЩЗХЪ/'],["asdfghjkl;'","фывапролджэ",'ASDFGHJKL:"','ФЫВАПРОЛДЖЭ'],['zxcvbnm,./','ячсмитьбю.','ZXCVBNM<>?','ЯЧСМИТЬБЮ,']];
 const zone=['#f29a90','#edbd82','#b6ce91','#85c4cd','#b49add','#82b7e5','#d7abbd','#efcf85'];
 function add(row,label,width=1,z=-1){
  const k=el('span','td-key',label);k.style.flex=String(width);
  if(s.fingers&&z>=0)k.style.setProperty('--finger',zone[z]||'#aaa');
  row.append(k);return k;
 }
 if(!ru&&globalThis.KeyboardLayout){
  const layout=globalThis.KeyboardLayout;
  const fingers=['left-pinky','left-ring','left-middle','left-index','right-index','right-middle','right-ring','right-pinky','thumb'];
  for(const spec of layout.rows){
   const row=el('div','td-keyrow'+(spec.length===1?' td-space':''));root.append(row);
   for(const k of spec){const node=add(row,k.label,k.width,fingers.indexOf(k.finger));keys.set(k.code,node);node.dataset.code=k.code}
  }
  let previous=[];
  return (next,pressed,bad,indent=false)=>{
   previous.forEach(node=>node.classList.remove('needed'));
   const target=layout.lookup(next);
   previous=[target?.code,target?.shift,indent?'Tab':null].map(code=>keys.get(code)).filter(Boolean);
   previous.forEach(node=>node.classList.add('needed'));
   const hit=keys.get(layout.lookup(pressed)?.code);
   if(hit){clearTimeout(hit.timer);hit.classList.remove('hit','wrong');hit.classList.add(bad?'wrong':'hit');hit.timer=setTimeout(()=>hit.classList.remove('hit','wrong'),145)}
  };
 }
 rows.forEach((r,j)=>{
  const row=el('div','td-keyrow');root.append(row);
  if(j)add(row,['','Tab','Caps','Shift'][j],[0,1.4,1.8,2.25][j]);
  chars(r[+ru]).forEach((c,i)=>{
   const p=i-(j===0?1:0),z=p<1?0:p<2?1:p<3?2:p<5?3:p<7?4:p<8?5:p<9?6:7;
   const k=add(row,c.toUpperCase(),1,z);keys.set(c,[k,false]);keys.set(r[2+(+ru)][i],[k,true]);
  });
  if(!j)keys.set('Backspace',[add(row,'⌫',2),false]);
  if(j===2)add(row,'Enter',2.2);if(j===3)add(row,'Shift',2.75);
 });
 const row=el('div','td-keyrow td-space');root.append(row);keys.set(' ',[add(row,tr('Пробел')),false]);
 let previous;
 return (next,pressed,bad)=>{
  previous?.classList.remove('needed');const [key,shift]=keys.get(next)||[];
  previous=key;key?.classList.add('needed');
  for(const k of root.querySelectorAll('.td-keyrow:nth-child(4) .td-key:first-child,.td-keyrow:nth-child(4) .td-key:last-child'))k.classList.toggle('needed',!!shift);
  const hit=keys.get(pressed)?.[0];if(hit){clearTimeout(hit.timer);hit.classList.remove('hit','wrong');hit.classList.add(bad?'wrong':'hit');hit.timer=setTimeout(()=>hit.classList.remove('hit','wrong'),145)}
 };
}
let refresh=()=>{},last,cleanup=()=>{},end=()=>{};
function stop(){cleanup();refresh=()=>{};cleanup=()=>{};end=()=>{}}
function start(s,h,ui,repeat){
 const repeatCodeSource=repeat!=null?last?.g.codeSource:undefined;
 stop();settings=s;
 const model=last=session({...s,repeatCodeSource},h,repeat),{g,typed}=model,root=ui.text;
 const code=s.mode==='code';
 root.classList.toggle('td-code',code);
 const charOffsets=[];let offset=0;
 if(code)for(const line of model.lines){const starts=[];for(const c of line){starts.push(offset);offset+=c.length}starts.push(offset++);charOffsets.push(starts)}
 const tokens=code?globalThis.Syntax.tokenize(g.text,g.codeLang):[];
 function tokenAt(index){let lo=0,hi=tokens.length;while(lo<hi){const mid=(lo+hi)>>>1;if(tokens[mid].end<=index)lo=mid+1;else hi=mid}return lo}
 const flow=el('div','td-flow'),caret=el('i','td-caret'),notice=el('div','td-blur',tr('Пауза · вернитесь в окно, чтобы продолжить'));
 root.replaceChildren(flow,notice);root.classList.add('td-type');root.tabIndex=-1;root.setAttribute('aria-label',tr('Поле тренировки. Начните печатать'));
 let updateBoard=board(ui.keyboard,s);const nodes=new Map();refresh=()=>{updateBoard=board(ui.keyboard,s);draw()};
 let base=-1,old=-1,marker,frame=0,started=null,pausedAt=null,pausedTotal=0,ended=false,blurred=false;
 function place(){
  if(!marker?.isConnected)return;
  const line=parseFloat(getComputedStyle(flow).lineHeight),y=marker.offsetTop;
  const x=code?Math.max(0,marker.offsetLeft-root.clientWidth+32):0;
  flow.style.transform='translate('+(-x)+'px,'+(-Math.max(0,y-line))+'px)';
  caret.style.transform='translate('+marker.offsetLeft+'px,'+y+'px)';
 }
 function paintWord(j){
  const node=nodes.get(j);if(!node)return;
  const target=code?model.lines[j]:chars(g.words[j]),a=typed[j]||[],frag=document.createDocumentFragment();
  const first=code&&target.length>200&&j===model.index?Math.max(0,a.length-100):0;
  let index=code?charOffsets[j][first]:0;
  let token=code?tokenAt(index):0;
  for(let n=first;n<Math.min(Math.max(target.length,a.length),code?first+200:Infinity);n++){
   const extra=n>=target.length,wrong=n<a.length&&!model.match(a[n],target[n]);
   const span=el('span',wrong?'miss':n<a.length?'good':j<model.index?'miss':'',extra?a[n]:target[n]);
   if(code){while(tokens[token]?.end<=index)token++;if(tokens[token])span.classList.add('syn-'+tokens[token].type);index+=target[n]?.length||0}
   if(extra)span.classList.add('extra');
   if(j===model.index&&n===a.length)marker=span;
   frag.append(span);
  }
  if(code&&first+200>=target.length&&j<g.words.length-1){const newline=el('span','td-newline','↵');frag.append(newline);if(j===model.index&&a.length>=target.length)marker=newline}
  else if(j===model.index&&a.length>=target.length){marker=el('span','td-end');frag.append(marker)}
  if(code&&marker&&j===model.index)marker.classList.add('td-code-cursor');
  node.replaceChildren(frag);
 }
 function draw(pressed='',bad=false){
  const i=model.index;
  const rebuild=code?(base<0||i<base||i>=base+14):base<0||i<base+4&&base>0||i>=base+60; if(rebuild){
   flow.style.transition=caret.style.transition='none';
   base=Math.max(0,i-(code?3:12));nodes.clear();flow.replaceChildren(caret);
   for(let j=base;j<Math.min(g.words.length,base+(code?18:100));j++){
    const node=el('span',code?'td-code-line':'td-word');if(code)node.dataset.line=String(j+1);nodes.set(j,node);flow.append(node);paintWord(j);
   }
  }else{if(old!==i)paintWord(old);paintWord(i)}
  old=i;updateBoard(model.expected(),pressed,bad,code&&s.codeSettings.autoIndent===false&&model.expected()===' ');place();if(rebuild){void flow.offsetWidth;flow.style.transition=caret.style.transition=''}
 }
 const elapsed=()=>started===null?0:Math.max(0,((pausedAt??performance.now())-started-pausedTotal)/1000);
 function pause(){
  const blocked=blurred||document.hidden||!!document.querySelector('dialog[open]');
  root.classList.toggle('td-paused',blurred||document.hidden);
  if(blocked&&started!==null&&pausedAt===null)pausedAt=performance.now();
  if(!blocked&&pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null}
  return blocked;
 }
 function finish(){
  if(ended||started===null)return;
  ended=true;const result=model.metrics(elapsed(),true);sound('finish');stop();ui.finish(result);
 }
 end=finish;
 function tick(){
  if(ended)return;
  pause();const t=elapsed();if(t>=g.limit||model.done)return finish();
  ui.tick(model.metrics(t));
 }
 function key(e){
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.target?.closest?.('input,textarea,select,[contenteditable=true]')||pause())return;
  const k=e.key;if(k!=='Backspace'&&chars(k).length!==1&&!(code&&(k==='Enter'||k==='Tab')))return;
  e.preventDefault();if(ended)return;
  if(elapsed()>=g.limit)return finish();
  if(started===null){if(k==='Backspace'||(!code&&k===' ')||(code&&k==='Tab'&&s.codeSettings.autoIndent!==false))return;started=performance.now();root.focus({preventScroll:true})}
  const bad=model.press(k);sound(bad?'error':s.sound);draw(k,bad);tick();
 }
 const abort=new AbortController(),on=(target,event,fn)=>target.addEventListener(event,fn,{signal:abort.signal});
 on(window,'keydown',key);on(window,'blur',()=>{blurred=true;pause()});on(window,'focus',()=>{blurred=false;pause()});
 on(document,'visibilitychange',pause);on(root,'paste',e=>e.preventDefault());
 const observer=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(place)});observer.observe(root);
 const dialogs=new MutationObserver(pause);dialogs.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],childList:true});
 const timer=setInterval(tick,100);cleanup=()=>{ended=true;abort.abort();observer.disconnect();dialogs.disconnect();clearInterval(timer);cancelAnimationFrame(frame)};
 draw();tick();document.fonts.ready.then(place);
}
return {start,stop,refresh:()=>refresh(),end:()=>end(),source:()=>last?.g.text??last?.g.words.join(' ')??'',award:()=>sound('award'),session,generate};
})()});
