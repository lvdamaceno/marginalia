'use strict';
const $=id=>document.getElementById(id);
const el=(tag,className,txt)=>{const x=document.createElement(tag);if(className)x.className=className;if(txt!==undefined)x.textContent=txt;return x};
const pad=n=>String(n).padStart(2,'0');
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function updateProgress(){
  if(!$('progress-count'))return;
  if(!progressAvailable){$('progress-count').textContent='Progresso indisponível';$('progress-hint').textContent='Confira progresso.json ou abra o site via HTTP.';return;}
  const total=BOOKS.length,count=readIds.size;
  $('progress-count').textContent=count+' de '+total+' livros concluídos';
  $('progress-status').textContent=count+' Lido · '+readingIds.size+' Lendo · '+rereadIds.size+' Reler · '+(total-count-readingIds.size-rereadIds.size)+' Pendente';
  $('progress-status').hidden=false;$('progress-percent').textContent=(total?Math.round(count/total*100):0)+'%';$('progress-percent').hidden=false;$('progress-bar').max=total||1;$('progress-bar').value=count;$('progress-bar').hidden=false;
}
function copyText(value,button){
  const old=button.textContent;
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(()=>{button.textContent='Copiado!';setTimeout(()=>button.textContent=old,1800)}).catch(()=>window.prompt('Copie o texto:',value));
  else window.prompt('Copie o texto:',value);
}
function studyPrompt(b){return 'Estou lendo "'+b.title+'", de '+b.author+'. Seja meu tutor de leitura e pensamento crítico. Sem spoilers, contextualize a obra, explique conceitos e argumentos, apresente interpretações alternativas e críticas. Faça uma pergunta por vez; desafie minhas opiniões com respeito, não invente citações e indique fontes confiáveis. Temas: '+(b.topics||[]).join(', ')+'. Perguntas iniciais: '+(b.questions||[]).join(' ');}
function shareBook(b,btn){const url=new URL(location.href);url.hash='livro-'+pad(b.id);url.search='';if(navigator.share)navigator.share({title:b.title,text:b.author,url:url.href}).catch(e=>{if(e.name!=='AbortError')copyText(url.href,btn)});else copyText(url.href,btn);}
function miniButton(label,fn){const b=el('button','mini-action',label);b.type='button';b.addEventListener('click',()=>fn(b));return b;}
function bookDetails(b){
  const details=el('details','book-details');details.append(el('summary',null,'Mais sobre esta leitura'));
  const meta=el('div','book-facts');
  const facts=[['Publicação',formatYear(b.year)+(Number.isInteger(b.year)&&b.year<0?' (aprox.)':'')],['Páginas',bookPages(b)?'≈ '+bookPages(b):'Não informado'],['Origem',b.origin],['Gênero',b.genre],['Dificuldade',difficultyLabel(b.difficulty)]];
  facts.forEach(([name,value])=>{if(value){const row=el('div');row.append(el('small',null,name),el('strong',null,String(value)));meta.append(row)}});
  details.append(meta);
  if(b.why){details.append(el('h5',null,'Por que ler?'),el('p',null,b.why));}
  if(b.questions?.length){details.append(el('h5',null,'Perguntas para reflexão'));const q=el('ol');b.questions.forEach(text=>q.append(el('li',null,text)));details.append(q);}
  const links=el('div','book-actions');
  const ref=el('a','source','Consultar edições');ref.href='https://openlibrary.org/search?q='+encodeURIComponent(b.title+' '+b.author);ref.target='_blank';ref.rel='noopener noreferrer';links.append(ref);
  if(b.freeSearch){const free=el('a','source','Buscar edições gratuitas');free.href='https://www.gutenberg.org/ebooks/search/?query='+encodeURIComponent(b.freeSearch);free.target='_blank';free.rel='noopener noreferrer';links.append(free);details.append(el('p','calc-note','Possível domínio público: consulte a disponibilidade e os direitos da edição no seu país.'));}
  details.append(links);return details;
}
function cover(b){
  const wrapper=el('div','cover');const img=el('img');img.alt='Capa de '+b.title;img.loading='lazy';img.decoding='async';
  const fallback=()=>{const f=el('div','fallback',b.title);f.append(el('small',null,b.author));wrapper.replaceChildren(f)};
  img.addEventListener('error',()=>{if(b.coverSource&&img.getAttribute('src')!==b.coverSource){img.src=b.coverSource;return;}fallback();});
  if(b.cover){img.src=b.cover;wrapper.append(img)}else if(b.coverSource){img.src=b.coverSource;wrapper.append(img)}else{fallback()}
  return wrapper;
}
function statusEditor(b,card,badge){
  const box=el('div','status-editor'),label=el('label',null,'Marcar como'),select=el('select','journey-select'),note=el('p','calc-note');
  Object.entries(statusLabels).forEach(([value,text])=>{const o=el('option',null,text);o.value=value;select.append(o)});
  note.setAttribute('role','status');
  const dateLabel=el('label',null,'Dia em que comecei'),date=el('input','journey-select'),start=el('button','guide-action');
  date.type='date';start.type='button';
  const sync=()=>{
    const status=getBookStatus(b.id),reading=status.key==='lendo';
    select.value=status.key;badge.className='status-badge status-'+status.key;badge.textContent=status.label;card.classList.toggle('is-read',status.key==='lido');
    date.max=todayISO();date.value=(reading&&getDiary(b.id)?.inicio)||todayISO();start.textContent=reading?'Atualizar início':'Comecei a ler';
  };
  const run=async action=>{
    select.disabled=start.disabled=true;note.textContent='Salvando…';
    try{const extra=await action();note.textContent='Salvo.'+extra;}
    catch(error){note.textContent='Não foi possível salvar. '+error.message;}
    sync();updateProgress();select.disabled=start.disabled=false;
  };
  select.addEventListener('change',()=>run(()=>setBookStatus(b.id,select.value)));
  start.addEventListener('click',()=>{
    const day=date.value;
    if(!day||day>todayISO()){note.textContent='Escolha uma data até hoje.';return;}
    return run(()=>startReading(b.id,day));
  });
  sync();label.append(select);dateLabel.append(date);box.append(dateLabel,start,label,note);return box;
}
function collapseToggle(b,card,open){
  const button=el('button','mini-action book-toggle');button.type='button';
  const set=value=>{open=value;card.classList.toggle('is-collapsed',!open);button.textContent=open?'Minimizar':'Ver mais';button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',(open?'Minimizar ':'Ver mais sobre ')+b.title);};
  button.addEventListener('click',()=>set(!open));set(open);return button;
}
function makeBook(b,open){const card=el('article','book');card.id='livro-'+pad(b.id);card.append(cover(b));const body=el('div','book-copy');const meta=el('div','book-meta');meta.append(el('div','book-num','LIVRO '+pad(b.id)));let badge;if(progressAvailable){const status=getBookStatus(b.id);if(status.key==='lido')card.classList.add('is-read');badge=el('span','status-badge status-'+status.key,status.label);meta.append(badge);}body.append(meta,el('h4',null,b.title),el('p','author',b.author));const info=el('p','book-info',[b.year?formatYear(b.year):'',bookPages(b)?'≈ '+bookPages(b)+' págs.':'',b.genre||'',difficultyLabel(b.difficulty)].filter(Boolean).join(' · '));body.append(info);const tags=el('div','topic-tags');(b.topics||[]).forEach(t=>tags.append(el('span','topic-tag',t)));body.append(tags,el('p','summary',b.summary));const diary=getDiary(b.id);if(diary?.avaliacao)body.append(el('p','book-rating','★ '+diary.avaliacao+'/5'));const actions=el('div','book-actions');const amazon=el('a','amazon','Ver na Amazon');amazon.href=b.amazon;amazon.target='_blank';amazon.rel='noopener noreferrer';amazon.setAttribute('aria-label','Buscar '+b.title+' na Amazon Brasil');actions.append(amazon);if(b.coverSource){const source=el('a','source','Fonte da capa');source.href=b.sourcePage||b.coverSource;source.target='_blank';source.rel='noopener noreferrer';actions.append(source);}actions.append(miniButton('Estudar com IA',btn=>copyText(studyPrompt(b),btn)),miniButton('Compartilhar',btn=>shareBook(b,btn)));if(badge&&canEdit())body.append(statusEditor(b,card,badge));body.append(actions,bookDetails(b),collapseToggle(b,card,open));card.append(body);return card}
function render(){const q=normalize($('search').value);const filter=$('stage').value;const status=$('filter-status').value, difficulty=$('filter-difficulty').value, genre=$('filter-genre').value, topic=$('filter-topic').value, rating=$('filter-rating').value;const found=BOOKS.filter(b=> (status==='all'||progressAvailable&&getBookStatus(b.id).key===status)&&(difficulty==='all'||String(b.difficulty)===difficulty)&&(genre==='all'||b.genre===genre)&&(topic==='all'||(b.topics||[]).includes(topic))&&(rating==='all'||String(getDiary(b.id)?.avaliacao||0)===rating)&&(filter==='all'||String(getStage(b))===filter)&&(!q||normalize([b.title,b.author,b.genre,...(b.topics||[])].join(' ')).includes(q)||String(b.id)===q||pad(b.id)===q));$('result-count').textContent=found.length+' '+(found.length===1?'livro':'livros');$('clear').hidden=filter==='all'&&!q&&[status,difficulty,genre,topic,rating].every(x=>x==='all');$('shelves').replaceChildren();
  // Abertos: os livros em leitura; sem nenhum, só o primeiro da lista.
  const reading=found.filter(b=>readingIds.has(b.id)),openIds=new Set((reading.length?reading:found.slice(0,1)).map(b=>b.id));
  stages.forEach((stage,i)=>{const list=found.filter(b=>getStage(b)===i);if(!list.length)return;const section=el('section','shelf');section.id='etapa-'+pad(i+1);const head=el('div','shelf-top');head.append(el('div','stage-num',pad(i+1)));const titles=el('div');titles.append(el('h3',null,stage.name),el('p',null,stage.desc));head.append(titles,el('span','count',list.length+' '+(list.length===1?'livro':'livros')));const grid=el('div','books');list.forEach(b=>grid.append(makeBook(b,openIds.has(b.id))));section.append(head,grid);$('shelves').append(section)});if(!found.length)$('shelves').append(el('p','empty','Nenhum livro encontrado. Tente outro título, autor ou número.'));document.querySelectorAll('.steps a').forEach((a,i)=>{if(filter===String(i))a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});}
const filterIds=['stage','filter-status','filter-difficulty','filter-genre','filter-topic','filter-rating'];
function resetFilters(){$('search').value='';filterIds.forEach(id=>$(id).value='all');}
function fillOptions(id,values){values.forEach(v=>{const o=el('option',null,v);o.value=v;$(id).append(o)})}
function initializeCatalog(){
  fillOptions('filter-genre',[...new Set(BOOKS.map(b=>b.genre).filter(Boolean))].sort());fillOptions('filter-topic',[...new Set(BOOKS.flatMap(b=>b.topics||[]))].sort());
  stages.forEach((s,i)=>{const option=el('option',null,pad(i+1)+' — '+s.name);option.value=String(i);$('stage').append(option);const a=el('a',null,pad(i+1)+' · '+s.short);a.href='#etapa-'+pad(i+1);a.addEventListener('click',e=>{e.preventDefault();resetFilters();render();document.getElementById('etapa-'+pad(i+1))?.scrollIntoView({block:'start'});});$('steps').append(a)});
  $('search').addEventListener('input',render);filterIds.forEach(id=>$(id).addEventListener('change',render));$('clear').addEventListener('click',()=>{resetFilters();render();$('search').focus()});$('print-list').addEventListener('click',()=>window.print());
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
function estimateReading(pages,pagesPerDay,daysPerWeek){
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
  const total=estimateReading(books.reduce((n,b)=>n+effectivePages(b,length,remaining),0),pace,days);
  $('calc-total').textContent=formatReadingDuration(total.calendarDays);
  $('calc-detail').textContent=books.length?calcFormat.format(total.calendarDays)+' dias corridos · '+calcFormat.format(total.readingDays)+' dias de leitura':'Nenhum livro a ler neste cálculo.';
  $('calc-book-count').textContent=calcFormat.format(books.length);
  $('calc-page-count').textContent=calcFormat.format(total.pages)+' páginas estimadas';
  stages.forEach((stage,i)=>{
    const count=books.filter(b=>getStage(b)===i).length;
    const duration=estimateReading(books.filter(b=>getStage(b)===i).reduce((n,b)=>n+effectivePages(b,length,remaining),0),pace,days).calendarDays;
    const tr=el('tr');
    const th=el('th',null,pad(i+1)+' · '+stage.name);th.scope='row';
    const durationCell=el('td',duration===0?'calc-complete':null,count===0?(remaining?'Concluída':'Sem livros'):formatReadingDuration(duration));
    if(duration>=31)durationCell.title=calcFormat.format(duration)+' dias corridos';
    tr.append(th,el('td',null,calcFormat.format(count)),durationCell);
    $('calc-stages').append(tr);
  });
}
async function start(){
  await loadData();
  if($('data-warning'))$('data-warning').textContent=dataWarnings.join(' ');
  if($('search')){initializeCatalog();updateProgress();if(location.hash.startsWith('#livro-')){const target=document.getElementById(location.hash.slice(1));target?.querySelector('.book-toggle[aria-expanded="false"]')?.click();target?.scrollIntoView();}}
  if($('calc-pages')){
    $('calc-pages').value=goals.paginasPorDia;$('calc-days').value=goals.diasPorSemana;
    ['calc-pages','calc-length','calc-days','calc-scope'].forEach(id=>{$(id).addEventListener('input',renderReadingCalculator);$(id).addEventListener('change',renderReadingCalculator);});
    renderReadingCalculator();
  }
}
start().catch(error=>{console.error(error);if($('data-warning'))$('data-warning').textContent='Não foi possível carregar os dados.';});
