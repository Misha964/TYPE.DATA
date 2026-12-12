/* Lexical highlighting only. Ranges index the original UTF-16 string. */
var Syntax = (() => {
  const keywordLists = {
    python:'and as assert async await break case class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return True try while with yield',
    javascript:'as async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof undefined var void while with yield',
    typescript:'abstract any as asserts async await break case catch class const constructor continue declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let namespace never new null of private protected public readonly return satisfies set static super switch this throw true try type typeof undefined unknown var void while yield',
    cpp:'alignas auto break case catch class concept const constexpr continue default delete do else enum explicit extern false for friend if inline namespace new noexcept nullptr operator private protected public requires return sizeof static struct switch template this throw true try typedef typename union using virtual while',
    kotlin:'abstract as break by catch class companion const constructor continue data do else enum false final finally for fun if import in init interface internal is null object open override package private protected public return sealed super suspend this throw true try typealias val var when where while',
    sql:'add all alter and as asc avg begin between by case cast commit count create cross current_date default delete desc distinct drop else end except exists false fetch first following from full group having in inner insert intersect into is join lag lead left like limit max min not null offset on or order outer over partition preceding primary rank recursive right rollback row_number rows select set sum table then true union unique update values when where window with'
  };
  const keywords = Object.fromEntries(Object.entries(keywordLists).map(([k,v])=>[k,new Set(v.split(' '))]));
  const types = new Set(('int float double long short signed unsigned char bool void size_t string str list dict set tuple bytes bool object number boolean bigint symbol Array Map Set Promise String Int Long Double Float Boolean Unit List MutableList Vector vector optional TEXT INTEGER REAL VARCHAR DATE NUMERIC DECIMAL TIMESTAMP').split(' '));
  /** @param {string} text @param {string} lang @returns {{start:number,end:number,type:string}[]} */
  function tokenize(text,lang) {
    if (!text) return [];
    if (!Object.hasOwn(keywords,lang)) return [{start:0,end:text.length,type:'plain'}];
    const py = lang === 'python', sql = lang === 'sql';
    const js = lang === 'javascript' || lang === 'typescript';
    const word = /[$_\p{L}][$_\p{L}\p{M}\p{N}]*/uy;
    const number = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.(?!\.)[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?)(?:[fFjJnNuUlL]+)?/y;
    const space = /\s+/y;
    const ranges = [];
    let pos = 0;
    while (pos < text.length) {
      const start = pos, ch = text[pos];
      let type = 'plain';
      pos++;
      const lineComment = py ? ch === '#' : text.startsWith(sql?'--':'//',start);
      if (lineComment) {
        const end = text.indexOf('\n',pos);
        pos = end < 0 ? text.length : end;
        type = 'comment';
      } else if (!py && text.startsWith('/*',start)) {
        pos++;
        let depth = 1;
        while (pos < text.length && depth) {
          if (text.startsWith('*/',pos)) {depth--; pos+=2;}
          else if (lang==='kotlin' && text.startsWith('/*',pos)) {depth++; pos+=2;}
          else pos++;
        }
        type = 'comment';
      } else if (ch === "'" || ch === '"' || (ch === '`' && js)) {
        const triple = (py || lang==='kotlin' && ch==='"') && text.startsWith(ch.repeat(3),start);
        const delimiter = triple ? ch.repeat(3) : ch;
        pos = start + delimiter.length;
        while (pos < text.length) {
          if (!sql && text[pos]==='\\' && !(triple && lang==='kotlin')) {pos=Math.min(text.length,pos+2);continue;}
          if (sql && text.startsWith(ch+ch,pos)) {pos+=2;continue;}
          if (text.startsWith(delimiter,pos)) {pos+=delimiter.length;break;}
          pos++;
        }
        type = 'string';
      } else {
        word.lastIndex = space.lastIndex = number.lastIndex = start;
        if (space.test(text)) pos=space.lastIndex;
        else if (number.test(text)) {pos=number.lastIndex;type='number';}
        else if (word.test(text)) {
          pos=word.lastIndex;
          const name=text.slice(start,pos);
          if (keywords[lang].has(sql?name.toLowerCase():name)) type='keyword';
          else if (types.has(sql?name.toUpperCase():name) || /^[A-Z]/.test(name) && !sql) type='type';
          else {
            let ahead=pos;
            while (text[ahead]===' ' || text[ahead]==='\t') ahead++;
            if(text[ahead]==='(') type='function';
          }
        } else if ('(){}[]'.includes(ch)) type='bracket';
        else if ('+-*/%&|^~<>=!:;,.?@#'.includes(ch)) type='operator';
      }
      const prev=ranges.at(-1);
      if (prev?.type===type) prev.end=pos;
      else ranges.push({start,end:pos,type});
    }
    return ranges;
  }
  return {tokenize};
})();
Object.assign(globalThis,{Syntax});
