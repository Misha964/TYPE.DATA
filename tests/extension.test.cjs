const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
for (const file of ['data/words','data/english','data/code/library','i18n','code-generator','syntax','keyboard-layouts','engine']) require('../'+file+'.js');

const words = {mode:'words', lang:'en', count:250, difficulty:1};
test('English pools, quotations, deterministic daily practice and modifiers', () => {
  for (const [topic,pool] of Object.entries(TDContent.topics)) {
    assert.ok(pool.length >= 20, topic);
    const generated = Engine.generate({...words, topic}, []).words;
    assert.ok(generated.every(w => pool.includes(w)), topic);
  }
  assert.ok(TDContent.quotes.includes(Engine.generate({...words,mode:'quote'},[]).words.join(' ')));
  const daily = () => Engine.generate({...words,mode:'daily'},[],undefined,new Date(2026,1,1)).words;
  assert.deepEqual(daily(),daily());
  assert.ok(daily().every(word=>TDContent.daily.includes(word)));
  const result = Engine.generate({...words,numbers:true,caps:true,punctuation:true},[]).words.join(' ');
  for (const pattern of [/[A-Z]/,/\d/,/[!?.,]/]) assert.match(result,pattern);
});
test('paired UI labels and parameter substitution', () => {
  assert.deepEqual(Object.keys(I18n.catalogues.en).sort(), Object.keys(I18n.catalogues.ru).sort());
  I18n.setLanguage('en');
  for(const key of Object.keys(I18n.catalogues.ru)) assert.ok(I18n.t(key).trim());
  assert.equal(I18n.t('Уровень {n}',{n:2}), 'Level 2');
  I18n.setLanguage('ru');
  assert.equal(I18n.t('Настройки'),'Настройки');
});
test('all snippet levels, generated structures, lengths and mixed rotation', () => {
  for (const lang of CodeGen.languages) {
    const library=TDCodeLibrary[lang];
    assert.ok(new Set(library.map(s=>s.text)).size>=20);
    assert.deepEqual(new Set(library.map(s=>s.difficulty)),new Set([0,1,2]));
    for(const entry of library) assert.ok(entry.text.split('\n').length>=4 && entry.text.split('\n').length<=14);
    for(const difficulty of [0,1,2]) {
      const options={lang,difficulty,source:'generated',length:'long'};
      let previous='';
      for(let n=0;n<12;n++){
        const {text,source}=CodeGen.create(options);
        assert.equal(source,'generated'); assert.notEqual(text,previous); previous=text;
        assert.ok(text.includes('\n\n'),lang);
        const tokens=Syntax.tokenize(text,lang);
        let cursor=0;
        for(const token of tokens){assert.equal(token.start,cursor);assert.ok(token.end>cursor);cursor=token.end}
        assert.equal(cursor,text.length);
        if(lang==='javascript')new vm.Script(text);
      }
      const mixed={...options,source:'mixed',length:'short'};
      assert.notEqual(CodeGen.create(mixed).source,CodeGen.create(mixed).source);
    }
  }
});
test('custom code normalizes safely and detects extensions', () => {
  assert.equal(CodeGen.normalize('\uFEFFa  \r\n\tb \rc'), 'a\n    b\nc');
  assert.throws(()=>CodeGen.normalize('я'.repeat(CodeGen.maxBytes)),RangeError);
  assert.throws(()=>CodeGen.normalize('\t'.repeat(20000)+'a'),RangeError);
  for(const [ext,lang] of Object.entries({py:'python',CJS:'javascript',jsx:'javascript',tsx:'typescript',hpp:'cpp',kt:'kotlin',java:'java',cs:'csharp',go:'go',rs:'rust',sql:'sql',html:'html',css:'css',json:'json',txt:'text'}))assert.equal(CodeGen.detectLanguage('local.'+ext),lang);
});
test('code input, service indentation, manual Tab and layout warnings', () => {
  for (const autoIndent of [true,false]){
    const session=Engine.session({mode:'code',lang:'ru',codeSettings:{source:'custom',customText:'a\n    b',customLang:'python',autoIndent}},[]);
    session.press('a');session.press('Enter');
    if(!autoIndent){assert.equal(session.expected(),' ');session.press('Tab')}
    assert.equal(session.expected(),'b');session.press('b');assert.ok(session.done);
    const r=session.metrics(12,true);
    assert.deepEqual([r.lang,r.codeLang,r.codeSource,r.wpm,r.errors],['en','python','custom',autoIndent?3:7,0]);
  }
  const session=Engine.session(words,[],'aaaa');session.press('ф');assert.equal(session.metrics(1).layoutWarning,false);
  session.press('ф');assert.equal(session.metrics(1).layoutWarning,true);session.press('a');assert.equal(session.metrics(1).layoutWarning,false);
  for(let i=32;i<127;i++)assert.ok(KeyboardLayout.lookup(String.fromCharCode(i)));
});
