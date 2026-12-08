'use strict';
const stages=[
  {name:'Retomada do hábito de leitura',short:'Recomeço',desc:'Redescubra o prazer das narrativas que interrogam a sociedade.',first:1,last:6},
  {name:'Desenvolvimento do pensamento crítico',short:'Pensamento crítico',desc:'Ferramentas para investigar, argumentar e pensar com autonomia.',first:7,last:12},
  {name:'Literatura clássica e natureza humana',short:'Literatura',desc:'Clássicos que revelam contradições, conflitos e experiências humanas.',first:13,last:19},
  {name:'Fundamentos da filosofia',short:'Filosofia',desc:'Das perguntas socráticas à crítica da moral.',first:20,last:25},
  {name:'Política, poder e ideologias',short:'Política',desc:'Conheça diferentes concepções de poder, liberdade e legitimidade.',first:26,last:33},
  {name:'Sociologia e comportamento coletivo',short:'Sociologia',desc:'Uma investigação das estruturas, instituições e relações sociais.',first:34,last:39},
  {name:'Economia, capitalismo e desigualdade',short:'Economia',desc:'Perspectivas distintas sobre trabalho, mercados e desenvolvimento.',first:40,last:44},
  {name:'História, política e sociedade brasileira',short:'Brasil',desc:'A formação histórica do país e seus desafios de cidadania.',first:45,last:50},
  {name:'Grandes clássicos da literatura mundial',short:'Clássicos mundiais',desc:'Obras que atravessaram épocas e transformaram a literatura.',first:51,last:60},
  {name:'Filosofia e pensamento político avançado',short:'Aprofundamento',desc:'Grandes questões de existência, conhecimento, justiça e liberdade.',first:61,last:65}
];
const $=id=>document.getElementById(id);
const el=(tag,className,txt)=>{const x=document.createElement(tag);if(className)x.className=className;if(txt!==undefined)x.textContent=txt;return x};
const pad=n=>String(n).padStart(2,'0');
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const getStage=b=>stages.findIndex(s=>b.id>=s.first&&b.id<=s.last);
let readIds=new Set();
let rereadIds=new Set();
let progressAvailable=false;
function parseProgress(data,books){
  if(!data||!Array.isArray(data.lidos))throw new Error('O campo lidos deve ser uma lista.');
  const reler=data.reler===undefined?[]:data.reler;
  if(!Array.isArray(reler))throw new Error('O campo reler deve ser uma lista.');
  const validIds=new Set(books.map(b=>b.id));
  if([...data.lidos,...reler].some(id=>!Number.isInteger(id)||!validIds.has(id)))throw new Error('Use somente números existentes na lista.');
  const lidos=new Set(data.lidos), releituras=new Set(reler);
  if([...releituras].some(id=>lidos.has(id)))throw new Error('Um livro não pode estar nas duas listas.');
  return {lidos,reler:releituras};
}
function getBookStatus(id){
  if(readIds.has(id))return {label:'Lido',key:'lido'};
  if(rereadIds.has(id))return {label:'Reler',key:'reler'};
  return {label:'Pendente',key:'pendente'};
}
async function loadProgress(){
  try {
    const response=await fetch('progresso.json',{cache:'no-store'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const progress=parseProgress(await response.json(),BOOKS);
    readIds=progress.lidos;
    rereadIds=progress.reler;
    progressAvailable=true;
    if($('progress-count')){
      const total=BOOKS.length, count=readIds.size;
      $('progress-count').textContent=count+' de '+total+' livros concluídos';
      $('progress-status').textContent=count+' Lido · '+rereadIds.size+' Reler · '+(total-count-rereadIds.size)+' Pendente';
      $('progress-status').hidden=false;
      $('progress-percent').textContent=(total?Math.round(count/total*100):0)+'%';
      $('progress-percent').hidden=false;
      $('progress-bar').max=total||1;
      $('progress-bar').value=count;
      $('progress-bar').hidden=false;
      render();
    }
  }catch(error){
    if($('progress-count')){
      $('progress-count').textContent='Progresso indisponível';
      $('progress-hint').textContent=location.protocol==='file:'?'Para exibir o progresso, abra a página usando um servidor HTTP local ou o GitHub Pages.':'Confira as listas lidos e reler em progresso.json: use IDs válidos, sem repetir um ID nas duas listas.';
    }
    console.warn('Não foi possível carregar progresso.json:',error);
  }
}
function cover(b){
  const wrapper=el('div','cover');const img=el('img');img.alt='Capa de '+b.title;img.loading='eager';img.decoding='async';
  const fallback=()=>{const f=el('div','fallback',b.title);f.append(el('small',null,b.author));wrapper.replaceChildren(f)};
  img.addEventListener('error',()=>{if(b.coverSource&&img.getAttribute('src')!==b.coverSource){img.src=b.coverSource;return;}fallback();});
  if(b.cover){img.src=b.cover;wrapper.append(img)}else if(b.coverSource){img.src=b.coverSource;wrapper.append(img)}else{fallback()}
  return wrapper;
}
function makeBook(b){const card=el('article','book');card.id='livro-'+pad(b.id);card.append(cover(b));const body=el('div','book-copy');const meta=el('div','book-meta');meta.append(el('div','book-num','LIVRO '+pad(b.id)));if(progressAvailable){const status=getBookStatus(b.id);if(status.key==='lido')card.classList.add('is-read');meta.append(el('span','status-badge status-'+status.key,status.label));}body.append(meta,el('h4',null,b.title),el('p','author',b.author),el('p','summary',b.summary));const actions=el('div','book-actions');const amazon=el('a','amazon','Ver na Amazon');amazon.href=b.amazon;amazon.target='_blank';amazon.rel='noopener noreferrer';amazon.setAttribute('aria-label','Buscar '+b.title+' na Amazon Brasil');actions.append(amazon);if(b.coverSource){const source=el('a','source','Fonte da capa');source.href=b.sourcePage||b.coverSource;source.target='_blank';source.rel='noopener noreferrer';actions.append(source);}body.append(actions);card.append(body);return card}
function render(){const q=normalize($('search').value);const filter=$('stage').value;const found=BOOKS.filter(b=>(filter==='all'||String(getStage(b))===filter)&&(!q||normalize(b.title+' '+b.author).includes(q)||String(b.id)===q||pad(b.id)===q));$('result-count').textContent=found.length+' '+(found.length===1?'livro':'livros');$('clear').hidden=filter==='all'&&!q;$('shelves').replaceChildren();stages.forEach((stage,i)=>{const list=found.filter(b=>getStage(b)===i);if(!list.length)return;const section=el('section','shelf');section.id='etapa-'+pad(i+1);const head=el('div','shelf-top');head.append(el('div','stage-num',pad(i+1)));const titles=el('div');titles.append(el('h3',null,stage.name),el('p',null,stage.desc));head.append(titles,el('span','count',list.length+' '+(list.length===1?'livro':'livros')));const grid=el('div','books');list.forEach(b=>grid.append(makeBook(b)));section.append(head,grid);$('shelves').append(section)});if(!found.length)$('shelves').append(el('p','empty','Nenhum livro encontrado. Tente outro título, autor ou número.'));document.querySelectorAll('.steps a').forEach((a,i)=>{if(filter===String(i))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});}
function initializeCatalog(){
  stages.forEach((s,i)=>{const option=el('option',null,pad(i+1)+' — '+s.name);option.value=String(i);$('stage').append(option);const a=el('a',null,pad(i+1)+' · '+s.short);a.href='#etapa-'+pad(i+1);a.addEventListener('click',e=>{e.preventDefault();if($('search').value||$('stage').value!=='all'){$('search').value='';$('stage').value='all';render();}document.getElementById('etapa-'+pad(i+1))?.scrollIntoView({block:'start'});});$('steps').append(a)});
  $('search').addEventListener('input',render);$('stage').addEventListener('change',render);$('clear').addEventListener('click',()=>{$('search').value='';$('stage').value='all';render();$('search').focus()});
  $('book-total').textContent=BOOKS.length;
  $('stage-total').textContent=stages.length;
  const bookIds=BOOKS.map(b=>b.id);
  $('book-range').textContent=bookIds.length?pad(Math.min(...bookIds))+'–'+pad(Math.max(...bookIds)):'—';
  const featuredBooks=[...new Set([BOOKS[1]||BOOKS[0],BOOKS[Math.floor((BOOKS.length-1)*.4)],BOOKS[Math.floor((BOOKS.length-1)*.74)]].filter(Boolean))];
  featuredBooks.forEach(b=>{const f=el('div','feature');const c=cover(b);c.style.width='100%';c.style.height='100%';const img=c.querySelector('img');if(img)img.loading='eager';f.append(c);$('featured').append(f)});
  $('backtop').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));window.addEventListener('scroll',()=>{$('backtop').hidden=window.scrollY<700},{passive:true});render();
}

/* Calculadora: dados do catálogo, progresso e ritmo definido pelo leitor. */
const calcFormat=new Intl.NumberFormat('pt-BR');
function estimateReading(count,pagesPerBook,pagesPerDay,daysPerWeek){
  const pages=count*pagesPerBook;
  const readingDays=Math.ceil(pages/pagesPerDay);
  return {pages,readingDays,calendarDays:Math.ceil(readingDays*7/daysPerWeek)};
}
function formatReadingDuration(days){
  if(days===0)return 'Concluído';
  if(days<31)return days+' '+(days===1?'dia':'dias');
  const months=Math.round(days/30.4375);
  const years=Math.floor(months/12), rest=months%12;
  return [years?years+' '+(years===1?'ano':'anos'):'',rest?rest+' '+(rest===1?'mês':'meses'):''].filter(Boolean).join(' e ');
}
function renderReadingCalculator(){
  const pace=Number($('calc-pages').value), length=Number($('calc-length').value), days=Number($('calc-days').value);
  const remaining=$('calc-scope').value==='remaining';
  const valid=[pace,length].every(n=>Number.isInteger(n)&&n>=1&&n<=10000)&&Number.isInteger(days)&&days>=1&&days<=7;
  const books=remaining?BOOKS.filter(b=>!readIds.has(b.id)):BOOKS;
  $('calc-total-label').textContent=remaining?'TEMPO ESTIMADO PARA CONCLUIR':'TEMPO ESTIMADO PARA LER TUDO';
  $('calc-status').textContent=!valid?'Informe números inteiros entre 1 e 10.000 para as páginas.':remaining&&!progressAvailable?'O progresso ainda não está disponível; todos os livros foram considerados.':'';
  $('calc-stages').replaceChildren();
  if(!valid){
    $('calc-total').textContent='—';$('calc-book-count').textContent='—';$('calc-detail').textContent='';$('calc-page-count').textContent='';
    return;
  }
  const total=estimateReading(books.length,length,pace,days);
  $('calc-total').textContent=formatReadingDuration(total.calendarDays);
  $('calc-detail').textContent=books.length?calcFormat.format(total.calendarDays)+' dias corridos · '+calcFormat.format(total.readingDays)+' dias de leitura':'Nenhum livro a ler neste cálculo.';
  $('calc-book-count').textContent=calcFormat.format(books.length);
  $('calc-page-count').textContent=calcFormat.format(total.pages)+' páginas estimadas';
  stages.forEach((stage,i)=>{
    const count=books.filter(b=>getStage(b)===i).length;
    const duration=estimateReading(count,length,pace,days).calendarDays;
    const tr=el('tr');
    const th=el('th',null,pad(i+1)+' · '+stage.name);th.scope='row';
    const durationCell=el('td',duration===0?'calc-complete':null,count===0?(remaining?'Concluída':'Sem livros'):formatReadingDuration(duration));
    if(duration>=31)durationCell.title=calcFormat.format(duration)+' dias corridos';
    tr.append(th,el('td',null,calcFormat.format(count)),durationCell);
    $('calc-stages').append(tr);
  });
}
if($('search'))initializeCatalog();
if($('calc-pages')){
  ['calc-pages','calc-length','calc-days','calc-scope'].forEach(id=>{
    $(id).addEventListener('input',renderReadingCalculator);
    $(id).addEventListener('change',renderReadingCalculator);
  });
  renderReadingCalculator();
  loadProgress().then(renderReadingCalculator);
}else{
  loadProgress();
}
