'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node};
const fmt=n=>new Intl.NumberFormat('pt-BR').format(n);
const pad=n=>String(n).padStart(2,'0');
function link(title,href,cls='text-link'){const a=el('a',cls,title);a.href=href;return a;}
function bookLink(b){return link(b.title,'index.html#livro-'+pad(b.id));}
function metric(label,value,sub){const n=el('div','metric');n.append(el('span',null,label),el('strong',null,String(value)));if(sub)n.append(el('small',null,sub));return n;}
function progressRow(title,count,total){const row=el('div','stage-progress');const heading=el('div','progress-row');heading.append(el('strong',null,title),el('span',null,count+' / '+total));const bar=el('progress');bar.max=total||1;bar.value=count;bar.setAttribute('aria-label',title+': '+count+' de '+total);row.append(heading,bar);return row;}
function dashboard(){
  const total=BOOKS.length, lidos=readIds.size, remaining=BOOKS.filter(b=>!readIds.has(b.id));const pages=remaining.reduce((s,b)=>s+effectivePages(b,300,true),0);const days=Math.ceil(Math.ceil(pages/goals.paginasPorDia)*7/goals.diasPorSemana);const dates=todayParts();
  const month=completedDuring(dates.month),year=completedDuring(dates.year);
  ['dashboard-metrics','dashboard-goals','next-book','stage-progress'].forEach(id=>$(id).replaceChildren());
  $('dashboard-metrics').append(metric('Livros concluídos',progressAvailable?lidos+' / '+total:'—'),metric('Lendo',progressAvailable?readingIds.size:'—'),metric('Para reler',progressAvailable?rereadIds.size:'—'),metric('Páginas lidas',progressAvailable&&diaryAvailable?'≈ '+fmt(readPagesTotal()):'—','Estimativa a partir do catálogo e diário'),metric('Concluídos no ano',progressAvailable&&diaryAvailable?year:'—','Com data registrada no diário'),metric('Tempo restante',progressAvailable?fmt(days)+' dias':'—','Ritmo: '+goals.paginasPorDia+' págs./dia, '+goals.diasPorSemana+' dias/semana'));
  if(progressAvailable&&diaryAvailable){$('dashboard-goals').append(progressRow('Meta mensal',month,goals.mensal),progressRow('Meta anual',year,goals.anual));}
  const next=progressAvailable?(BOOKS.find(b=>readingIds.has(b.id))||remaining[0]):null;
  if(next){$('next-book').append(el('p','kicker',readingIds.has(next.id)?'LEITURA EM ANDAMENTO':'PRÓXIMA LEITURA'),el('h2',null,next.title),el('p','muted',next.author),el('p',null,next.summary),link('Ver livro no acervo','index.html#livro-'+pad(next.id),'hero-link'));}
  else $('next-book').append(el('p',null,progressAvailable?'Jornada concluída!':'Progresso indisponível.'));
  if(progressAvailable)stages.forEach(s=>{const list=BOOKS.filter(b=>b.id>=s.first&&b.id<=s.last);$('stage-progress').append(progressRow(s.name,list.filter(b=>readIds.has(b.id)).length,list.length));});
}
const goalFields={mensal:'goal-month',anual:'goal-year',paginasPorDia:'goal-pages',diasPorSemana:'goal-days'};
function goalsEditor(){
  if(!canEdit())return;
  const form=$('goals-form');form.hidden=false;
  for(const [key,id] of Object.entries(goalFields))$(id).value=goals[key];
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const values=Object.fromEntries(Object.entries(goalFields).map(([key,id])=>[key,Number($(id).value)]));
    if(!Object.values(values).every(n=>Number.isInteger(n)&&n>0)||values.diasPorSemana>7){$('goals-status').textContent='Use números inteiros positivos (dias por semana de 1 a 7).';return;}
    $('goals-save').disabled=true;$('goals-status').textContent='Salvando…';
    try{await GitHub.save('metas.json',data=>{Object.assign(data,values)},'Metas de leitura');goals=values;dashboard();$('goals-status').textContent='Metas salvas.';}
    catch(error){$('goals-status').textContent='Não foi possível salvar. '+error.message;}
    $('goals-save').disabled=false;
  });
}
const listFields=['ideias','citacoes','relacoes'], textFields=['concordo','discordo','reflexoes'];
function journalEditor(refresh){
  if(!canEdit()||!diaryAvailable)return null;
  const select=$('entry-book'),field=name=>$('entry-'+name),say=text=>{$('entry-status').textContent=text};
  BOOKS.forEach(b=>{const o=el('option',null,pad(b.id)+' — '+b.title);o.value=b.id;select.append(o);});
  // Registro como estava ao abrir: evita sobrescrever uma alteração feita em outro lugar.
  let base;
  const fill=()=>{
    const id=Number(select.value),saved=getDiary(id),record=saved||emptyRecord(id);base=JSON.stringify(saved??null);
    for(const name of ['inicio','conclusao',...textFields])field(name).value=record[name]||'';
    for(const name of listFields)field(name).value=(record[name]||[]).join('\n');
    field('avaliacao').value=String(record.avaliacao||0);field('paginasLidas').value=record.paginasLidas||'';say('');
  };
  select.value=String((BOOKS.find(b=>readingIds.has(b.id))||BOOKS[0]).id);fill();
  select.addEventListener('change',fill);
  $('entry-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const id=Number(select.value),values={avaliacao:Number(field('avaliacao').value),paginasLidas:Number(field('paginasLidas').value)};
    for(const name of ['inicio','conclusao',...textFields])values[name]=field(name).value.trim();
    for(const name of listFields)values[name]=field(name).value.split('\n').map(x=>x.trim()).filter(Boolean);
    if(!Number.isInteger(values.paginasLidas)||values.paginasLidas<0)return say('Páginas lidas deve ser um número inteiro.');
    if(values.inicio&&values.conclusao&&values.conclusao<values.inicio)return say('A conclusão não pode ser antes do início.');
    $('entry-save').disabled=select.disabled=true;say('Salvando…');
    try{
      const data=await GitHub.save('diario.json',data=>{
        let record=data.registros.find(r=>r.id===id);
        if(JSON.stringify(record??null)!==base)throw Error('Este registro mudou no GitHub. Copie seu texto e recarregue a página.');
        if(!record){record=emptyRecord(id);data.registros.push(record);}
        Object.assign(record,values);data.registros.sort((a,b)=>a.id-b.id);
      },'Diário: livro '+id);
      diaryRecords=data.registros;base=JSON.stringify(getDiary(id));refresh();say('Registro salvo.');
    }catch(error){say('Não foi possível salvar. '+error.message);}
    $('entry-save').disabled=select.disabled=false;
  });
  $('journal-editor').hidden=false;
  return id=>{select.value=String(id);fill();$('journal-editor').scrollIntoView({block:'start'});};
}
function journal(){
  let edit=null;const selector=$('journal-filter');BOOKS.forEach(b=>{const o=el('option',null,pad(b.id)+' — '+b.title);o.value=b.id;selector.append(o);});
  const render=()=>{const container=$('journal-entries');container.replaceChildren();const filter=selector.value;
    const records=diaryRecords.filter(r=>filter==='all'||String(r.id)===filter);
    if(!records.length){container.append(el('p','empty',diaryAvailable?'Ainda não há registros para esta seleção. Adicione suas anotações.':'Diário indisponível. Confira diario.json.'));return;}
    records.forEach(r=>{const b=bookById(r.id),card=el('article','journal-entry');const h=el('h2');h.append(bookLink(b));card.append(h,el('p','muted',b.author));
      const info=[r.inicio?'Início: '+r.inicio:'',r.conclusao?'Conclusão: '+r.conclusao:'',r.avaliacao?'Nota: '+r.avaliacao+'/5':'',r.paginasLidas?r.paginasLidas+' páginas lidas':''].filter(Boolean);
      card.append(el('p','book-info',info.join(' · ')));
      for(const [key,label] of Object.entries({ideias:'Principais ideias',citacoes:'Citações',concordo:'Concordâncias',discordo:'Discordâncias',reflexoes:'Reflexões',relacoes:'Relações com outras obras'})){
        const value=r[key];if(!value||Array.isArray(value)&&!value.length)continue;card.append(el('h3',null,label));if(Array.isArray(value)){const ul=el('ul');value.forEach(v=>ul.append(el('li',null,String(v))));card.append(ul);}else card.append(el('p','journal-text',String(value)));
      }
      if(edit){const button=el('button','mini-action','Editar registro');button.type='button';button.addEventListener('click',()=>edit(r.id));card.append(button);}
      container.append(card);
    });
  };selector.addEventListener('change',render);edit=journalEditor(render);render();
}
function knowledgeMap(){
  const root=$('knowledge-map');
  stages.forEach((s,i)=>{const books=BOOKS.filter(b=>getStage(b)===i);const card=el('article','map-node');card.append(el('span','map-number',pad(i+1)),el('h2',null,s.name),el('p','muted',s.desc));
    if(progressAvailable)card.append(progressRow('Progresso',books.filter(b=>readIds.has(b.id)).length,books.length));
    const concepts=[...new Set(books.flatMap(b=>b.topics||[]))];const tags=el('div','topic-tags');concepts.forEach(t=>tags.append(el('span','topic-tag',t)));card.append(tags);
    const authors=[...new Set(books.map(b=>b.author))];card.append(el('p','book-info','Autores: '+authors.join(' · ')));
    const details=el('details');details.append(el('summary',null,'Obras da etapa ('+books.length+')'));const ul=el('ul');books.forEach(b=>{const li=el('li');li.append(bookLink(b));ul.append(li)});details.append(ul);card.append(details);
    // Relações por temas compartilhados, não por relações causais arbitrárias.
    const related=stages.map((other,j)=>({other,j,count:j===i?0:[...new Set(BOOKS.filter(b=>getStage(b)===j).flatMap(b=>b.topics||[]))].filter(t=>concepts.includes(t)).length})).filter(x=>x.count>0).sort((a,b)=>b.count-a.count).slice(0,3);
    if(related.length){const rel=el('div','map-links');rel.append(el('small',null,'Temas em comum com: '));related.forEach(x=>rel.append(link(x.other.short,'#map-'+pad(x.j+1),'topic-tag')));card.append(rel);}
    card.id='map-'+pad(i+1);root.append(card);
  });
}
function timeline(){
  const root=$('timeline'),filter=$('timeline-stage');stages.forEach((s,i)=>{const o=el('option',null,s.short);o.value=i;filter.append(o)});
  const render=()=>{root.replaceChildren();const books=BOOKS.filter(b=>filter.value==='all'||String(getStage(b))===filter.value).slice().sort((a,b)=>(a.year??Infinity)-(b.year??Infinity)||a.id-b.id);
    books.forEach(b=>{const row=el('article','timeline-entry');const year=el('strong','timeline-year',formatYear(b.year)+(b.year<0?' (aprox.)':''));const detail=el('div');const h=el('h2');h.append(bookLink(b));detail.append(h,el('p','muted',b.author+' · '+(b.genre||'')+' · '+(stages[getStage(b)]?.short||'')),el('p',null,b.summary));row.append(year,detail);root.append(row);});
  };filter.addEventListener('change',render);render();
}
async function start(){await loadData();$('data-warning').textContent=dataWarnings.join(' ');if($('dashboard-metrics')){dashboard();goalsEditor();}if($('journal-entries'))journal();if($('knowledge-map'))knowledgeMap();if($('timeline'))timeline();}
start().catch(e=>{console.error(e);$('data-warning').textContent='Não foi possível carregar os dados.'});
