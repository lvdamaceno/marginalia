'use strict';
// Fonte de verdade: arquivos versionados no GitHub, sem gravação no navegador.
let stages=[], readIds=new Set(), rereadIds=new Set(), readingIds=new Set(), progressAvailable=false;
let diaryRecords=[], diaryAvailable=false, goals={mensal:1,anual:12,paginasPorDia:20,diasPorSemana:7}, dataWarnings=[];
const validBookIds=new Set(BOOKS.map(b=>b.id));
const bookById=id=>BOOKS.find(b=>b.id===id);
const getStage=b=>stages.findIndex(s=>b.id>=s.first&&b.id<=s.last);
const bookPages=b=>Number.isInteger(b.pages)&&b.pages>0?b.pages:0;
const difficultyLabel=n=>['','Iniciante','Acessível','Intermediária','Avançada','Desafiadora'][n]||'Não informado';
const formatYear=y=>Number.isInteger(y)?y<0?Math.abs(y)+' a.C.':String(y):'Data não informada';
const getDiary=id=>diaryRecords.find(r=>r.id===id);
const statusLabels={lido:'Lido',lendo:'Lendo',reler:'Reler',pendente:'Pendente'};
function getBookStatus(id){const key=readIds.has(id)?'lido':readingIds.has(id)?'lendo':rereadIds.has(id)?'reler':'pendente';return {key,label:statusLabels[key]};}
function parseProgress(data){
  if(!data||!Array.isArray(data.lidos))throw Error('lidos deve ser uma lista');
  const lists=[data.lidos,data.reler??[],data.lendo??[]];
  if(lists.some(x=>!Array.isArray(x)||x.some(id=>!validBookIds.has(id))))throw Error('IDs inválidos');
  const flat=lists.flatMap(x=>[...new Set(x)]);
  if(new Set(flat).size!==flat.length)throw Error('ID em mais de um status');
  return lists.map(x=>new Set(x));
}
function validStages(items){return Array.isArray(items)&&items.length>0&&items.every(s=>typeof s.name==='string'&&typeof s.short==='string'&&typeof s.desc==='string'&&Number.isInteger(s.first)&&Number.isInteger(s.last)&&s.first<=s.last)&&BOOKS.every(b=>items.filter(s=>b.id>=s.first&&b.id<=s.last).length===1)&&items.every((s,i)=>i===0||s.first>items[i-1].last);}
async function readJSON(file){const r=await fetch(file,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
async function loadData(){
  const [steps,progress,diary,target]=await Promise.allSettled(['etapas.json','progresso.json','diario.json','metas.json'].map(readJSON));
  if(steps.status==='fulfilled'&&validStages(steps.value))stages=steps.value;
  else {stages=[{name:'Acervo',short:'Acervo',desc:'Confira etapas.json para restaurar a organização.',first:Math.min(...BOOKS.map(b=>b.id)),last:Math.max(...BOOKS.map(b=>b.id))}];dataWarnings.push('Etapas indisponíveis: exibindo o acervo sem divisão.');}
  try{if(progress.status!=='fulfilled')throw Error();[readIds,rereadIds,readingIds]=parseProgress(progress.value);progressAvailable=true;}catch{dataWarnings.push('Progresso indisponível. Confira progresso.json.');}
  if(diary.status==='fulfilled'&&Array.isArray(diary.value?.registros)&&diary.value.registros.every(r=>validBookIds.has(r.id))){diaryRecords=diary.value.registros;diaryAvailable=true;}else dataWarnings.push('Diário indisponível. Confira diario.json.');
  if(target.status==='fulfilled'&&target.value&&typeof target.value==='object')for(const key of Object.keys(goals)){const n=target.value[key];if(Number.isInteger(n)&&n>0&&(key!=='diasPorSemana'||n<=7))goals[key]=n;}
  else dataWarnings.push('Metas indisponíveis: usando valores iniciais.');
}
function effectivePages(b,fallback=300,remaining=false){const total=bookPages(b)||fallback;if(!remaining)return total;const recorded=Number(getDiary(b.id)?.paginasLidas)||0;return Math.max(0,total-(readingIds.has(b.id)?Math.min(total,Math.max(0,recorded)):0));}
function todayParts(){const d=new Date();return {year:String(d.getFullYear()),month:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};}
function completedDuring(prefix){return diaryRecords.filter(r=>readIds.has(r.id)&&typeof r.conclusao==='string'&&r.conclusao.startsWith(prefix)).length;}
function readPagesTotal(){return BOOKS.reduce((sum,b)=>sum+(readIds.has(b.id)?(Number(getDiary(b.id)?.paginasLidas)||bookPages(b)):readingIds.has(b.id)?Math.min(bookPages(b)||Infinity,Math.max(0,Number(getDiary(b.id)?.paginasLidas)||0)):0),0);}
