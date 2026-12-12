const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { build } = require('../package.json');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(match=>match[1]);
const modules = ['data/words.js','data/english.js','data/code/library.js','code-generator.js','syntax.js','keyboard-layouts.js','i18n.js'];
for (const name of modules) {
  assert.ok(scripts.includes(name), 'Missing renderer module '+name);
  assert.ok(scripts.indexOf(name)<scripts.indexOf('engine.js'), 'Script order: '+name);
}
function checkPackaged(file) {
  const relative=file.split(path.sep).join('/');
  let included=false;
  for (const pattern of build.files){
    const exclude=pattern.startsWith('!');
    if(path.matchesGlob(relative,exclude?pattern.slice(1):pattern))included=!exclude;
  }
  assert.ok(included, 'Missing package resource '+relative);
  fs.accessSync(file);
}
for (const file of ['index.html','main.cjs','preload.cjs','icon.ico'])checkPackaged(file);
for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  checkPackaged(file);
  const resource = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.js')) new vm.Script(resource, {filename: file});
  if (file.endsWith('.css')) {
    for (const [, relative] of resource.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/g)) {
      if (!relative.startsWith('data:')) checkPackaged(path.join(path.dirname(file), relative));
    }
  }
}
console.log('All interface resources exist, match package rules and scripts parse.');
