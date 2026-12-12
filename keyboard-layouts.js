/* US ANSI typing area, in physical row order. */
var KeyboardLayout = (() => {
  const fingers = ['left-pinky', 'left-ring', 'left-middle', 'left-index',
    'right-index', 'right-middle', 'right-ring', 'right-pinky', 'thumb'];
  /** @typedef {{code:string,label:string,base:string,shifted:string,finger:string,width:number}} Key */
  /** @type {Key[][]} */
  const rows = [];
  /** @type {Map<string,{code:string,shift:string|null,finger:string}>} */
  const targets = new Map();
  function add(row, code, base, shifted, zone, label = base.toUpperCase(), width = 1) {
    const finger = fingers[zone];
    row.push({code, base, shifted, finger, label, width});
    const target = {code, shift:null, finger};
    targets.set(code, target);
    if (base) targets.set(base, target);
    if (shifted) targets.set(shifted, {code, shift:zone < 4 ? 'ShiftRight' : 'ShiftLeft', finger});
  }
  const specs = [
    ['`1234567890-=', '~!@#$%^&*()_+', '0012334456777'],
    ['qwertyuiop[]\\', 'QWERTYUIOP{}|', '0123344567777'],
    ["asdfghjkl;'", 'ASDFGHJKL:"', '01233445677'],
    ['zxcvbnm,./', 'ZXCVBNM<>?', '0123344567']
  ];
  const punctuation = {'`':'Backquote','-':'Minus','=':'Equal','[':'BracketLeft',']':'BracketRight',
    '\\':'Backslash',';':'Semicolon',"'":'Quote',',':'Comma','.':'Period','/':'Slash'};
  specs.forEach(([base, shifted, zones], n) => {
    const row = [];
    rows.push(row);
    if (n === 1) add(row, 'Tab', '\t', '', 0, 'Tab', 1.5);
    if (n === 2) add(row, 'CapsLock', '', '', 0, 'Caps', 1.75);
    if (n === 3) add(row, 'ShiftLeft', '', '', 0, 'Shift', 2.25);
    for (let i = 0; i < base.length; i++) {
      const c = base[i];
      const code = punctuation[c] || (/\d/.test(c) ? 'Digit'+c : 'Key'+c.toUpperCase());
      add(row, code, c, shifted[i], Number(zones[i]));
    }
    if (n === 0) add(row,'Backspace','\b','',7,'⌫',2);
    if (n === 2) add(row,'Enter','\n','',7,'Enter',2.25);
    if (n === 3) add(row,'ShiftRight','','',7,'Shift',2.75);
  });
  rows.push([]);
  add(rows[4], 'Space', ' ', '', 8, 'Space', 6.25);
  /** @param {string} char */
  function lookup(char) { return targets.get(char) || null; }
  /** @param {string} input @param {string} lang */
  function mismatch(input, lang) {
    return lang === 'ru' ? /^[a-z]$/i.test(input) : /^\p{Script=Cyrillic}$/u.test(input);
  }
  return {rows, lookup, mismatch};
})();
Object.assign(globalThis, {KeyboardLayout});
