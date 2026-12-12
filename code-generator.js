/* Local exercises over integer measurements from six domains. */
Object.assign(globalThis, { CodeGen: (() => {
  const domains = [
    { rows: 'samples', unit: 'score', group: 'dataset' },
    { rows: 'orders', unit: 'quantity', group: 'product' },
    { rows: 'users', unit: 'points', group: 'team' },
    { rows: 'edges', unit: 'weight', group: 'graph' },
    { rows: 'readings', unit: 'temperature', group: 'sensor' },
    { rows: 'tasks', unit: 'duration', group: 'project' }
  ];
  const languages = ['python', 'javascript', 'typescript', 'cpp', 'kotlin', 'sql'];
  const extensions = {
    py: 'python', js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
    ts: 'typescript', tsx: 'typescript', cpp: 'cpp', cc: 'cpp', c: 'c', h: 'cpp', hpp: 'cpp',
    kt: 'kotlin', java: 'java', cs: 'csharp', go: 'go', rs: 'rust', sql: 'sql',
    html: 'html', css: 'css', json: 'json', txt: 'text'
  };
  const maxBytes = 65536;
  const encoder = () => new TextEncoder();
  /** @param {string} text */
  function exceedsLimit(text) {
    // UTF-8 needs at most three bytes per UTF-16 code unit.
    return text.length > maxBytes || (text.length * 3 > maxBytes && encoder().encode(text).length > maxBytes);
  }
  /** @param {string} filename */
  function detectLanguage(filename) {
    const ext = /\.([a-z0-9]+)$/i.exec(filename.trim())?.[1].toLowerCase();
    return Object.hasOwn(extensions, ext) ? extensions[ext] : 'text';
  }
  /** @param {string} text */
  function normalize(text) {
    if (exceedsLimit(text)) {
      throw new RangeError('Код превышает 64 КиБ');
    }
    const expanded = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
      .replace(/\t/g, '    ').replace(/ +/g, (spaces, at, source) => at + spaces.length === source.length || source[at + spaces.length] === '\n' ? '' : spaces);
    let end = expanded.length;
    while (end && expanded[end - 1] === '\n') end--;
    const clean = expanded.slice(0, end);
    if (exceedsLimit(clean)) throw new RangeError('Код превышает 64 КиБ');
    return clean;
  }
  const pick = items => items[Math.floor(Math.random() * items.length)];
  const indent = (s, n) => s.split('\n').map(line => ' '.repeat(n) + line).join('\n');
  const verbs = ['count', 'sum', 'find', 'peak', 'span', 'crossings', 'streak', 'weighted', 'balance'];
  function routine(lang, domain, index, cutoff) {
    const { rows, unit } = domain;
    const name = verbs[index] + '_' + rows;
    if (lang === 'python') {
      const bodies = [
        `return sum(1 for ${unit} in ${rows} if ${unit} >= ${cutoff})`,
        `return sum(${unit} for ${unit} in ${rows} if ${unit} < ${cutoff})`,
        `for ${unit} in ${rows}:\n    if ${unit} >= ${cutoff}:\n        return ${unit}\nreturn None`,
        `eligible = [v for v in ${rows} if v > ${cutoff}]\nreturn max(eligible, default=None)`,
        `values = [v for v in ${rows} if v >= ${cutoff}]\nreturn max(values) - min(values) if values else 0`,
        `pairs = zip(${rows}, ${rows}[1:])\nreturn sum(a < ${cutoff} <= b for a, b in pairs)`,
        `current = best = 0\nfor ${unit} in ${rows}:\n    current = current + 1 if ${unit} >= ${cutoff} else 0\n    best = max(best, current)\nreturn best`,
        `return sum(rank * value for rank, value in enumerate(${rows}, 1)\n           if value > ${cutoff})`,
        `above = sum(v >= ${cutoff} for v in ${rows})\nreturn 2 * above - len(${rows})`
      ];
      return `def ${name}(${rows}):\n${indent(bodies[index], 4)}`;
    }
    if (lang === 'kotlin') {
      const expr = [
        `return ${rows}.count { it >= ${cutoff} }`, `return ${rows}.filter { it < ${cutoff} }.sum()`,
        `return ${rows}.firstOrNull { it >= ${cutoff} }`, `return ${rows}.filter { it > ${cutoff} }.maxOrNull()`,
        `val values = ${rows}.filter { it >= ${cutoff} }\nif (values.isEmpty()) return 0\nreturn values.max() - values.min()`,
        `return ${rows}.zipWithNext().count { (a, b) -> a < ${cutoff} && b >= ${cutoff} }`,
        `var current = 0\nvar best = 0\nfor (${unit} in ${rows}) {\n    current = if (${unit} >= ${cutoff}) current + 1 else 0\n    best = maxOf(best, current)\n}\nreturn best`,
        `return ${rows}.mapIndexed { i, v ->\n    if (v > ${cutoff}) (i + 1) * v else 0\n}.sum()`,
        `val above = ${rows}.count { it >= ${cutoff} }\nreturn 2 * above - ${rows}.size`
      ];
      return `fun ${name}(${rows}: List<Int>): Int${[2,3].includes(index) ? '?' : ''} {\n${indent(expr[index], 4)}\n}`;
    }
    if (lang === 'sql') {
      const { group } = domain;
      const queries = [
        `SELECT COUNT(*) AS ${name}\nFROM ${rows}\nWHERE ${unit} >= ${cutoff};`,
        `SELECT SUM(${unit}) AS ${name}\nFROM ${rows}\nWHERE ${unit} < ${cutoff};`,
        `SELECT id, ${unit}\nFROM ${rows}\nWHERE ${unit} >= ${cutoff}\nORDER BY id LIMIT 1;`,
        `SELECT ${group}_id, MAX(${unit}) AS peak\nFROM ${rows}\nGROUP BY ${group}_id\nHAVING MAX(${unit}) > ${cutoff};`,
        `SELECT MAX(${unit}) - MIN(${unit}) AS span\nFROM ${rows}\nWHERE ${unit} >= ${cutoff};`,
        `WITH ordered AS (\n    SELECT ${unit}, LAG(${unit}) OVER (ORDER BY id) AS prev\n    FROM ${rows}\n)\nSELECT COUNT(*) FROM ordered\nWHERE prev < ${cutoff} AND ${unit} >= ${cutoff};`,
        `SELECT g.name, COUNT(*) AS hits\nFROM ${rows} AS r\nJOIN ${group}s AS g ON g.id = r.${group}_id\nWHERE r.${unit} >= ${cutoff}\nGROUP BY g.id, g.name\nORDER BY hits DESC;`,
        `WITH ranked AS (\n    SELECT ${unit}, ROW_NUMBER() OVER (ORDER BY id) AS pos\n    FROM ${rows}\n)\nSELECT SUM(pos * ${unit}) FROM ranked\nWHERE ${unit} > ${cutoff};`,
        `SELECT ${group}_id,\n       SUM(CASE WHEN ${unit} >= ${cutoff} THEN 1 ELSE -1 END) AS balance\nFROM ${rows}\nGROUP BY ${group}_id;`
      ];
      return queries[index];
    }
    const cpp = lang === 'cpp', ts = lang === 'typescript';
    const loop = cpp ? `for (int ${unit} : ${rows})` : `for (const ${unit} of ${rows})`;
    const variable = cpp ? 'long long' : 'let';
    const length = cpp ? `static_cast<long long>(${rows}.size())` : rows + '.length';
    const body = [
      `${variable} count = 0;\n${loop} {\n    if (${unit} >= ${cutoff}) ++count;\n}\nreturn count;`,
      `${variable} total = 0;\n${loop} {\n    if (${unit} < ${cutoff}) total += ${unit};\n}\nreturn total;`,
      `${loop} {\n    if (${unit} >= ${cutoff}) return ${unit};\n}\nreturn ${cpp ? 'std::nullopt' : 'null'};`,
      `${variable} peak = ${cutoff};\n${loop} {\n    if (${unit} > peak) peak = ${unit};\n}\nreturn peak;`,
      `if (${length} == 0) return 0;\n${variable} low = ${rows}[0], high = low;\n${loop} {\n    if (${unit} < low) low = ${unit};\n    if (${unit} > high) high = ${unit};\n}\nreturn high - low >= ${cutoff} ? high - low : 0;`,
      `${variable} hits = 0;\nfor (${variable} i = 1; i < ${length}; ++i) {\n    if (${rows}[i-1] < ${cutoff} && ${rows}[i] >= ${cutoff}) ++hits;\n}\nreturn hits;`,
      `${variable} streak = 0, best = 0;\n${loop} {\n    streak = ${unit} >= ${cutoff} ? streak + 1 : 0;\n    if (streak > best) best = streak;\n}\nreturn best;`,
      `${variable} rank = 0, total = 0;\n${loop} {\n    ++rank;\n    if (${unit} > ${cutoff}) total += rank * ${unit};\n}\nreturn total;`,
      `${variable} balance = 0;\n${loop} {\n    balance += ${unit} >= ${cutoff} ? 1 : -1;\n}\nreturn balance;`
    ][index];
    const signature = cpp
      ? `${index === 2 ? 'std::optional<int>' : 'long long'} ${name}(const std::vector<int>& ${rows})`
      : `function ${name}(${rows}${ts ? ': number[]' : ''})${ts ? (index === 2 ? ': number | null' : ': number') : ''}`;
    return `${signature} {\n${indent(body, cpp ? 4 : 2)}\n}`;
  }
  const last = new Map(), mixed = new Map();
  /** @param {{lang:string,source:string,difficulty:number,length:string}} options */
  function create(options) {
    const lang = languages.includes(options.lang) ? options.lang : 'python';
    const level = Math.min(2, Math.max(0, Math.trunc(options.difficulty) || 0));
    let source = options.source;
    if (source !== 'snippets' && source !== 'generated') {
      source = mixed.get(lang) === 'snippets' ? 'generated' : 'snippets';
      mixed.set(lang, source);
    }
    const key = lang + source;
    let text;
    if (source === 'snippets') {
      const pool = globalThis.TDCodeLibrary[lang].filter(s => s.difficulty === level && s.text !== last.get(key));
      text = pick(pool).text;
    } else {
      const count = options.length === 'long' ? 3 : options.length === 'medium' ? 2 : 1;
      const domain = pick(domains);
      const structures = [level * 3, level * 3 + 1, level * 3 + 2];
      const selected = [];
      while (selected.length < count) {
        const pos = Math.floor(Math.random() * structures.length);
        selected.push(structures.splice(pos, 1)[0]);
      }
      const header = lang === 'cpp' ? '#include <vector>\n' + (selected.includes(2) ? '#include <optional>\n' : '') + '\n' : '';
      const compose = limit => header + selected.map(index => routine(lang, domain, index, limit)).join('\n\n');
      const cutoff = 2 + Math.floor(Math.random() * 98);
      text = compose(cutoff);
      if (text === last.get(key)) text = compose(cutoff + 1);
    }
    last.set(key, text);
    return { text, source };
  }
  return { languages, maxBytes, create, detectLanguage, normalize };
})() });

