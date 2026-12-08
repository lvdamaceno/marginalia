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
  $('dashboard-metrics').append(metric('Livros concluídos',progressAvailable?lidos+' / '+total:'—'),metric('Lendo',progressAvailable?readingIds.size:'—'),metric('Para reler',progressAvailable?rereadIds.size:'—'),metric('Páginas lidas',progressAvailable&&diaryAvailable?'≈ '+fmt(readPagesTotal()):'—','Estimativa a partir do catálogo e diário'),metric('Concluídos no ano',progressAvailable&&diaryAvailable?year:'—','Com data registrada no diário'),metric('Tempo restante',progressAvailable?fmt(days)+' dias':'—','Ritmo: '+goals.paginasPorDia+' págs./dia, '+goals.diasPorSemana+' dias/semana'));
  if(progressAvailable&&diaryAvailable){$('dashboard-goals').append(progressRow('Meta mensal',month,goals.mensal),progressRow('Meta anual',year,goals.anual));}
  const next=progressAvailable?(BOOKS.find(b=>readingIds.has(b.id))||remaining[0]):null;
  if(next){$('next-book').append(el('p','kicker',readingIds.has(next.id)?'LEITURA EM ANDAMENTO':'PRÓXIMA LEITURA'),el('h2',null,next.title),el('p','muted',next.author),el('p',null,next.summary),link('Ver livro no acervo','index.html#livro-'+pad(next.id),'hero-link'));}
  else $('next-book').append(el('p',null,progressAvailable?'Jornada concluída!':'Progresso indisponível.'));
  if(progressAvailable)stages.forEach(s=>{const list=BOOKS.filter(b=>b.id>=s.first&&b.id<=s.last);$('stage-progress').append(progressRow(s.name,list.filter(b=>readIds.has(b.id)).length,list.length));});
}
function journal(){
  const selector=$('journal-filter');BOOKS.forEach(b=>{const o=el('option',null,pad(b.id)+' — '+b.title);o.value=b.id;selector.append(o);});
  const render=()=>{const container=$('journal-entries');container.replaceChildren();const filter=selector.value;
    const records=diaryRecords.filter(r=>filter==='all'||String(r.id)===filter);
    if(!records.length){container.append(el('p','empty',diaryAvailable?'Ainda não há registros para esta seleção. Adicione suas anotações em diario.json.':'Diário indisponível. Confira diario.json.'));return;}
    records.forEach(r=>{const b=bookById(r.id),card=el('article','journal-entry');const h=el('h2');h.append(bookLink(b));card.append(h,el('p','muted',b.author));
      const info=[r.inicio?'Início: '+r.inicio:'',r.conclusao?'Conclusão: '+r.conclusao:'',r.avaliacao?'Nota: '+r.avaliacao+'/5':'',Number.isInteger(r.paginasLidas)?r.paginasLidas+' páginas lidas':''].filter(Boolean);
      card.append(el('p','book-info',info.join(' · ')));
      for(const [key,label] of Object.entries({ideias:'Principais ideias',citacoes:'Citações',concordo:'Concordâncias',discordo:'Discordâncias',reflexoes:'Reflexões',relacoes:'Relações com outras obras'})){
        const value=r[key];if(!value||Array.isArray(value)&&!value.length)continue;card.append(el('h3',null,label));if(Array.isArray(value)){const ul=el('ul');value.forEach(v=>ul.append(el('li',null,String(v))));card.append(ul);}else card.append(el('p','journal-text',String(value)));
      }container.append(card);
    });
  };selector.addEventListener('change',render);render();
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
async function start(){await loadData();$('data-warning').textContent=dataWarnings.join(' ');if($('dashboard-metrics'))dashboard();if($('journal-entries'))journal();if($('knowledge-map'))knowledgeMap();if($('timeline'))timeline();}
start().catch(e=>{console.error(e);$('data-warning').textContent='Não foi possível carregar os dados.'});
