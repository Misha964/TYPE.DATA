const test=require('node:test'),assert=require('node:assert/strict');
require('../data/words.js');require('../engine.js');
const s={mode:'words',lang:'ru',difficulty:1,topic:'common',count:10,seconds:30,limit:0,custom:'мой текст'};
const type=(m,str)=>{for(const k of str)m.press(k)};
test('6500 unique words per language',()=>{for(const l of ['ru','en'])assert.equal(new Set(TDWords[l].split(' ')).size,6500)});
test('correct WPM, CPM, Raw, accuracy and word count',()=>{
 const m=Engine.session(s,[],'hello world');type(m,'hello world');assert.ok(m.done);
 const r=m.metrics(12,true);assert.deepEqual([r.wpm,r.cpm,r.raw,r.accuracy,r.words,r.chars,r.stability],[11,55,11,100,2,11,100]);
});
test('errors, corrections and retained speed',()=>{
 const m=Engine.session(s,[],'ёжик дом');type(m,'ежа');m.press('Backspace');type(m,'ик дом');
 const r=m.metrics(6,true);assert.deepEqual([r.errors,r.corrections,r.wpm,r.cpm,r.raw,r.accuracy],[1,1,16,80,18,88.89]);
 assert.equal(r.letters.и,1);assert.equal(r.pairs.жи,1);assert.equal(r.badWords.ёжик,1);assert.equal(r.series[0].errors,1);
});
test('extra characters, skipping and cross-word backspace',()=>{
 const m=Engine.session(s,[],'one two');type(m,'on ');assert.equal(m.index,1);m.press('Backspace');assert.equal(m.expected(),'e');type(m,'ex');assert.equal(m.typed[0].join(''),'onex');m.press('Backspace');type(m,' two');assert.ok(m.done);assert.equal(m.metrics(6).cpm,70);
});
test('strict mode and Ё',()=>{const m=Engine.session({...s,mode:'strict',yo:true},[],'ёлка');m.press('е');assert.ok(m.done);assert.equal(m.metrics(1).errors,1)});
test('all modes, both layouts and topics',()=>{
 for(const lang of ['ru','en'])for(const mode of 'time words infinite sprint quote custom errors daily adaptive strict'.split(' ')){
  const opts={...s,mode,lang,custom:lang==='ru'?'свой текст':'custom text'};
  const m=Engine.session(opts,[]);
  assert.ok(m.g.words.length);assert.equal(m.g.limit,mode==='sprint'?10:mode==='time'?30:Infinity);
  type(m,m.g.words.join(' '));assert.equal(m.done,!m.g.endless);assert.equal(m.metrics(60).errors,0);
  if(m.g.endless)assert.ok(m.g.words.length>120);
 }
 for(const lang of ['ru','en'])for(const topic of 'common short long hard data code math stats dictionary'.split(' '))for(let difficulty=0;difficulty<4;difficulty++){
  const g=Engine.generate({...s,lang,topic,difficulty,dictionary:'alpha beta'},[]);assert.equal(g.words.length,10);
  if(topic==='dictionary')assert.ok(g.words.every(w=>['alpha','beta'].includes(w)));
 }
});
test('daily seed, limit and learning from real mistakes',()=>{
 const daily=day=>Engine.generate({...s,mode:'daily'},[],null,new Date(2026,1,day)).words;
 assert.deepEqual(daily(1),daily(1));assert.notDeepEqual(daily(1),daily(2));assert.equal(daily(1).length,30);
 const h=[{lang:'ru',letters:{щ:2},badWords:{щука:2}}];
 assert.ok(Engine.generate({...s,mode:'adaptive'},h).words.every(w=>w.includes('щ')));
 assert.ok(Engine.generate({...s,mode:'errors'},h).words.every(w=>w==='щука'));
 assert.equal(Engine.session({...s,limit:4},[]).metrics(7).seconds,4);
});
test('long sequence at simulated 180 WPM',()=>{
 const m=Engine.session({...s,mode:'infinite'},[]);let n=0;
 for(let i=0;i<2000;i++){const str=m.g.words[i]+' ';type(m,str);n+=str.length;m.metrics(n/15)}
 assert.equal(m.metrics(n/15).wpm,180);assert.equal(m.index,2000);
});
test('hidden optional limit does not override time or sprint',()=>{
 assert.equal(Engine.generate({...s,mode:'time',limit:1},[]).limit,30);
 assert.equal(Engine.generate({...s,mode:'sprint',limit:1},[]).limit,10);
});
