import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>readFileSync(f,'utf8');
const json=f=>JSON.parse(read(f));
const books=vm.runInNewContext(read('livros.js')+'\nBOOKS');
assert(books.length>0,'Catálogo vazio');
const ids=books.map(b=>b.id);
assert(ids.every((id,i)=>Number.isInteger(id)&&id===i+1),'IDs devem ser consecutivos a partir de 1');
for(const b of books){
  assert(typeof b.title==='string'&&b.title.trim()&&typeof b.author==='string'&&b.author.trim(),'Livro sem título ou autor');
  if(b.cover)assert(existsSync(b.cover),'Capa local ausente: '+b.cover);
  if(b.pages!=null)assert(Number.isInteger(b.pages)&&b.pages>0,'Páginas inválidas: '+b.id);
  if(b.difficulty!=null)assert(Number.isInteger(b.difficulty)&&b.difficulty>=1&&b.difficulty<=5,'Dificuldade inválida: '+b.id);
  if(b.year!=null)assert(Number.isInteger(b.year)&&b.year!==0,'Ano inválido: '+b.id);
  for(const key of ['topics','questions'])if(b[key]!=null)assert(Array.isArray(b[key])&&b[key].every(x=>typeof x==='string'),key+' inválido: '+b.id);
}
const stages=json('etapas.json');assert(Array.isArray(stages)&&stages.length>0);
let next=1;for(const s of stages){assert(Number.isInteger(s.first)&&s.first===next&&Number.isInteger(s.last)&&s.last>=s.first,'Intervalos de etapas inválidos');assert(s.name&&s.short&&s.desc,'Etapa incompleta');next=s.last+1;}assert(next===books.length+1,'Etapas não cobrem todo o acervo');
const p=json('progresso.json');let seen=new Set();for(const key of ['lidos','reler','lendo']){assert(Array.isArray(p[key]),'Lista inválida: '+key);for(const id of p[key]){assert(ids.includes(id)&&!seen.has(id),'ID inválido ou repetido no progresso: '+id);seen.add(id);}}
const d=json('diario.json');assert(Array.isArray(d.registros));seen=new Set();
for(const r of d.registros){assert(ids.includes(r.id)&&!seen.has(r.id),'Registro inválido ou duplicado');seen.add(r.id);
if(r.avaliacao!=null)assert(Number.isInteger(r.avaliacao)&&r.avaliacao>=0&&r.avaliacao<=5,'Nota inválida');
if(r.paginasLidas!=null)assert(Number.isInteger(r.paginasLidas)&&r.paginasLidas>=0,'Páginas lidas inválidas');
for(const key of ['inicio','conclusao'])if(r[key])assert(/^\d{4}-\d{2}-\d{2}$/.test(r[key])&&!isNaN(Date.parse(r[key]))&&new Date(r[key]).toISOString().slice(0,10)===r[key],'Data inválida');
if(r.inicio&&r.conclusao)assert(r.conclusao>=r.inicio,'Conclusão antes do início');
}
const m=json('metas.json');for(const key of ['mensal','anual','paginasPorDia','diasPorSemana'])assert(Number.isInteger(m[key])&&m[key]>0,key+' inválido');assert(m.diasPorSemana<=7);
const h=json('habito.json');assert(h.dias&&typeof h.dias==='object','habito.json sem dias');
for(const [day,value] of Object.entries(h.dias))assert(/^\d{4}-\d{2}-\d{2}$/.test(day)&&!isNaN(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day&&typeof value==='boolean','Hábito inválido: '+day);
const l=json('lembrete.json');assert(typeof l.ativo==='boolean'&&Number.isInteger(l.hora)&&l.hora>=0&&l.hora<=23&&typeof l.chavePublica==='string','lembrete.json inválido');new Intl.DateTimeFormat('pt-BR',{timeZone:l.fuso});
for(const file of readdirSync('.').filter(x=>x.endsWith('.js')))execFileSync(process.execPath,['--check',file]);
const shell=vm.runInNewContext(read('sw.js').match(/const SHELL = \[[\s\S]*?\];/)[0]+'\nSHELL');
for(const f of shell)assert(existsSync(f),'Arquivo de cache ausente: '+f);
for(const f of readdirSync('.').filter(x=>x.endsWith('.html'))){const html=read(f);for(const match of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)){const path=match[1];if(!/^(https?:|mailto:|data:)/.test(path))assert(existsSync(path),'Link local ausente em '+f+': '+path)}}
console.log('Validação OK: '+books.length+' livros, '+stages.length+' etapas, progresso, diário, metas, capas, JS, HTML e cache.');
