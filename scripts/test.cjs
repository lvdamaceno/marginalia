const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const books=vm.runInNewContext(fs.readFileSync('livros.js','utf8')+';BOOKS'),steps=JSON.parse(fs.readFileSync('etapas.json','utf8'));
const fixture={lidos:books.slice(0,1).map(b=>b.id),lendo:books.slice(1,2).map(b=>b.id),reler:books.slice(2,6).map(b=>b.id)};
const records=books.slice(0,2).map((b,i)=>({id:b.id,inicio:'2026-12-01',conclusao:i?'':'2026-12-08',avaliacao:i?0:4,paginasLidas:20,ideias:['Teste']}));
class E{
 constructor(tag='div'){this.tag=tag;this.children=[];this.style={};this.className='';this.classList={add:c=>this.className+=' '+c,toggle:(c,on)=>{const set=new Set(this.className.split(' '));on?set.add(c):set.delete(c);this.className=[...set].join(' ')}};this.value='';this.textContent='';this.events={};this.hidden=false;this.dataset={};}
 append(...n){this.children.push(...n)}replaceChildren(...n){this.children=n}addEventListener(type,fn){this.events[type]=fn}setAttribute(k,v){this[k]=v}removeAttribute(k){delete this[k]}querySelector(tag){return this.children.find(n=>n.tag===tag)||null}getAttribute(k){return this[k]}scrollIntoView(){}focus(){}
}
const count=(n,c)=>Number(n.className.split(' ').includes(c))+n.children.reduce((s,x)=>s+count(x,c),0);
// Repositório falso para exercitar a gravação pela API do GitHub.
function fakeRepo(files){
 return {files,async fetch(url,options={}){const name=url.split('/contents/')[1].split('?')[0];
  if(options.method==='PUT'){files[name]=JSON.parse(Buffer.from(JSON.parse(options.body).content,'base64'));return {ok:true,json:async()=>({})};}
  return {ok:true,json:async()=>({sha:'x',content:Buffer.from(JSON.stringify(files[name])).toString('base64')})};}};
}
async function test(file,script,custom,repo){
 const html=fs.readFileSync(file,'utf8'),ids=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new E()]));
 for(const [id,v] of Object.entries({'search':'','stage':'all','filter-status':'all','filter-difficulty':'all','filter-genre':'all','filter-topic':'all','filter-rating':'all','calc-pages':'20','calc-length':'300','calc-days':'7','calc-scope':'remaining','journal-filter':'all','timeline-stage':'all'}))if(ids[id])ids[id].value=v;
 const document={getElementById:id=>ids[id]||null,createElement:t=>new E(t),querySelectorAll:()=>[]};const window={addEventListener(){}};const fetch=async(path,options)=>path.startsWith('https://api.github.com/')?repo.fetch(path,options):({ok:true,json:async()=>path==='progresso.json'?fixture:path==='diario.json'?{registros:records}:JSON.parse(fs.readFileSync(path,'utf8'))});
 const errors=[];const ctx=vm.createContext({document,window,fetch,localStorage:{getItem:()=>repo?'token':''},TextEncoder,TextDecoder,atob,btoa,location:{hostname:'example.com',pathname:'/',hash:'',href:'https://example.com/index.html'},console:{error:(...a)=>errors.push(a),warn:(...a)=>errors.push(a)},Intl,Date,URL,Math,setTimeout,navigator:{}});
 for(const f of ['livros.js','github.js','dados.js',script])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
 await new Promise(r=>setTimeout(r,25));assert.equal(errors.length,0,JSON.stringify(errors));await custom(ids,ctx);console.log('OK: '+file+(repo?' (gravação)':''));
}
(async()=>{
await test('index.html','app.js',(d,c)=>{assert.equal(count(d.shelves,'book'),books.length);assert.equal(count(d.shelves,'is-collapsed'),books.length-fixture.lendo.length);assert.equal(count(d.shelves,'status-lendo'),fixture.lendo.length);assert.equal(count(d.shelves,'status-reler'),fixture.reler.length);assert.equal(count(d.shelves,'status-lido'),fixture.lidos.length);d['filter-status'].value='reler';vm.runInContext('render()',c);assert.equal(count(d.shelves,'book'),fixture.reler.length);assert.equal(count(d.shelves,'is-collapsed'),fixture.reler.length-1);d['filter-status'].value='all';d['filter-rating'].value='4';vm.runInContext('render()',c);assert.equal(count(d.shelves,'book'),1)});
await test('calculadora.html','app.js',(d,c)=>{assert.equal(d['calc-book-count'].textContent,new Intl.NumberFormat('pt-BR').format(books.length-1));const expected=vm.runInContext('BOOKS.filter(b=>!readIds.has(b.id)).reduce((n,b)=>n+effectivePages(b,300,true),0)',c);assert(d['calc-page-count'].textContent.includes(new Intl.NumberFormat('pt-BR').format(expected)));assert.equal(d['calc-stages'].children.length,steps.length);d['calc-scope'].value='all';vm.runInContext('renderReadingCalculator()',c);assert.equal(d['calc-book-count'].textContent,new Intl.NumberFormat('pt-BR').format(books.length))});
await test('dashboard.html','jornada.js',d=>{assert.equal(d['dashboard-metrics'].children.length,6);assert.equal(d['stage-progress'].children.length,steps.length);assert.equal(d['dashboard-goals'].children.length,2)});
await test('diario.html','jornada.js',d=>{assert.equal(d['journal-entries'].children.length,records.length);d['journal-filter'].value=String(books[0].id);d['journal-filter'].events.change();assert.equal(d['journal-entries'].children.length,1)});
await test('mapa.html','jornada.js',d=>assert.equal(d['knowledge-map'].children.length,steps.length));
await test('linha-do-tempo.html','jornada.js',d=>{assert.equal(d.timeline.children.length,books.length);d['timeline-stage'].value='0';d['timeline-stage'].events.change();assert.equal(d.timeline.children.length,steps[0].last-steps[0].first+1)});
const repo=()=>fakeRepo({'progresso.json':structuredClone(fixture),'diario.json':{registros:structuredClone(records)},'metas.json':{mensal:1,anual:12,paginasPorDia:20,diasPorSemana:7}});
const plain=x=>JSON.parse(JSON.stringify(x));
{
 const r=repo(),id=books[6].id;
 await test('index.html','app.js',async(d,c)=>{assert.equal(count(d.shelves,'status-editor'),books.length);
  await vm.runInContext(`setBookStatus(${id},'lendo')`,c);assert(r.files['progresso.json'].lendo.includes(id));
  const started=r.files['diario.json'].registros.find(x=>x.id===id);assert(started.inicio&&!started.conclusao);
  await vm.runInContext(`setBookStatus(${id},'lido')`,c);const p=r.files['progresso.json'];assert(p.lidos.includes(id)&&!p.lendo.includes(id));
  assert(r.files['diario.json'].registros.find(x=>x.id===id).conclusao);
  await vm.runInContext(`startReading(${id},'2999-01-02')`,c);const again=r.files['diario.json'].registros.find(x=>x.id===id);
  assert(r.files['progresso.json'].lendo.includes(id));assert.deepEqual([again.inicio,again.conclusao],['2999-01-02','']);
  await vm.runInContext(`setBookStatus(${id},'pendente')`,c);assert(![...r.files['progresso.json'].lidos,...r.files['progresso.json'].lendo,...r.files['progresso.json'].reler].includes(id));
 },r);
}
{
 const r=repo(),submit=form=>form.events.submit({preventDefault(){}});
 await test('dashboard.html','jornada.js',async d=>{d['goal-month'].value='3';await submit(d['goals-form']);assert.equal(r.files['metas.json'].mensal,3);assert.equal(d['dashboard-metrics'].children.length,6);assert.equal(d['dashboard-goals'].children.length,2);
  d['goal-days'].value='9';await submit(d['goals-form']);assert.equal(r.files['metas.json'].diasPorSemana,7)},r);
 await test('diario.html','jornada.js',async d=>{d['entry-book'].value=String(books[0].id);d['entry-book'].events.change();assert.equal(d['entry-ideias'].value,'Teste');
  d['entry-ideias'].value='Um\n\nDois';await submit(d['entry-form']);assert.deepEqual(plain(r.files['diario.json'].registros[0].ideias),['Um','Dois']);
  r.files['diario.json'].registros[0].reflexoes='mudou fora';d['entry-reflexoes'].value='local';await submit(d['entry-form']);assert.equal(r.files['diario.json'].registros[0].reflexoes,'mudou fora')},r);
}
{
 const c=vm.createContext({document:{getElementById:()=>null},Intl,Date,Math});vm.runInContext(fs.readFileSync('habito.js','utf8'),c);
 const s=vm.runInContext("habitStats({'2026-11-29':true,'2026-11-30':true,'2026-12-01':false,'2026-12-03':true},'2026-12-04')",c);
 assert.deepEqual([s.current,s.best,s.read,s.total,s.months.length],[1,2,3,5,2]);assert.equal(s.months[0].blank,1);
 const {decide}=require('./lembrete.cjs'),cfg={ativo:true,hora:20,fuso:'America/Sao_Paulo'},at=t=>new Date(t);
 assert.deepEqual(decide(cfg,{dias:{}},at('2026-12-08T23:10:00Z')),{data:'2026-12-08',enviar:true});
 assert.equal(decide(cfg,{dias:{}},at('2026-12-08T22:10:00Z')).enviar,false);
 assert.equal(decide(cfg,{dias:{'2026-12-08':false}},at('2026-12-08T23:10:00Z')).enviar,false);
 console.log('OK: hábito e lembrete');
}
})().catch(e=>{console.error(e);process.exitCode=1});
