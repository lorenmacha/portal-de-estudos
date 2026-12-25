/* Leitura dos guias públicos, preservando a posição das marcações nos arquivos de origem. */
(async()=>{
'use strict';
const $=q=>document.querySelector(q),all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const params=new URLSearchParams(location.search),model=window.portalGuias;
const g=model?.get(params.get('guia')),root=document.documentElement;
const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const make=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e};
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="'+d+'"/></svg>';
const label=(b,t)=>{b.title=t;b.setAttribute('aria-label',t)};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let timer;
function message(t){const e=$('#message');e.textContent=t;e.hidden=false;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,3000)}
function store(k,d){try{localStorage.setItem(k,JSON.stringify(d));return true}catch{message('Armazenamento indisponível. Não foi possível salvar.');return false}}
function theme(){
 const dark=root.dataset.scheme==='dark';
 $('#theme').innerHTML=icon(dark?'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0':'M20.8 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z');
 label($('#theme'),dark?'Ativar tema claro':'Ativar tema escuro');
}
$('#theme').onclick=()=>{root.dataset.scheme=root.dataset.scheme==='dark'?'light':'dark';theme();try{localStorage.setItem('portal:appearance',root.dataset.scheme)}catch{}};
theme();
function large(on){root.classList.toggle('large',on);label($('#size'),on?'Restaurar texto':'Aumentar texto');$('#size').setAttribute('aria-pressed',String(on))}
large(read('portal:letraGrande',false)===true);
$('#size').onclick=()=>{large(!root.classList.contains('large'));store('portal:letraGrande',root.classList.contains('large'))};
function fail(text){const a=make('a','Ver disciplinas');a.href='index.html?v=9#guias';$('#loading').replaceChildren(make('p',text),a)}
if(!g)return fail('Escolha uma disciplina para começar.');
const data=window.trilhasDeEstudo,track=data?.groups.guias.find(x=>x.file==='guias/'+g.file);
if(!track)return fail('A trilha não carregou. Reabra o guia com uma conexão ativa.');
const plan=window.planosUFRGS?.porGuia[g.file];
// O índice, o catálogo e as trilhas usam os mesmos identificadores.
const study=window.portalPratica,course=study?.models.get(g.file);
if(course){
 const sections={roteiro:['Roteiro de estudo']};
 for(const [id,parts] of Object.entries(plan.sections)){
  if(id===plan.list&&!plan.exercises)sections.simulado=['Simulado'];
  sections[id]=parts;
 }
 plan.sections=sections;
}else window.planosUFRGS?.aplicar(data);
const subject=$('#subject');
for(const guide of model.lista)subject.add(new Option(guide.title,guide.file));
const currentMode=()=>course&&Object.keys(course.ids).find(k=>course.ids[k]===active?.id);
subject.onchange=()=>{
 const target=study?.models.get(subject.value);
 location.href=model.url(subject.value,target?.ids[currentMode()]||'');
 subject.value='';
};

const index=(window.PORTAL_SEARCH_INDEX||[]).filter(x=>x.file===g.file&&x.anchor);
const favKey='portal:favorites:v1',recentKey='portal:recent:v1',lastKey='portal:lastAccess:v1',key='portal:posicao:'+g.file;
const arr=k=>{const a=read(k,[]);return Array.isArray(a)?a:[]};
$('#fav').innerHTML=icon('m12 2 3 6.6 7 .8-5.1 5 1.4 7-6.3-3.5-6.3 3.5 1.4-7-5.1-5 7-.8z');
function fav(){const on=arr(favKey).includes(g.file);$('#fav').setAttribute('aria-pressed',String(on));label($('#fav'),on?'Remover dos favoritos':'Favoritar guia')}
$('#fav').onclick=()=>{let a=arr(favKey);if(store(favKey,a.includes(g.file)?a.filter(x=>x!==g.file):[g.file,...a]))fav()};fav();
let doc;
try{
 const r=await fetch(track.file);
 if(!r.ok)throw Error();
 const loaded=new DOMParser().parseFromString(await r.text(),'text/html');
 if(loaded.querySelector('nav.indice'))doc=loaded;
}catch{}
if(!doc&&!index.length)return fail('Não foi possível abrir o guia. Verifique a conexão e tente novamente.');
const orig=doc?all('main section[id]',doc):[],links=doc?all('nav.indice a[href^="#"]',doc):[];
const inputs=doc?all('main input[type="checkbox"]',doc):[];
const atlas=doc?.querySelector('main a[href^="../atlas-"]');
const remote=doc&&all('script:not([src])',doc).some(e=>e.textContent.includes('location.replace('));
if(remote&&!plan){$('#original').hidden=false;$('#original').href=track.file}
const ids=[...new Set([...Object.keys(plan?.sections||{}),...links.map(a=>a.hash.slice(1)),...index.map(x=>x.anchor),...orig.map(e=>e.id),...track.items.map(t=>t.id)])];
const contents=ids.map(id=>{
 const node=orig.find(e=>e.id===id),idx=index.find(x=>x.anchor===id),it=track.items.find(x=>x.id===id);
 const title=plan?.sections[id]?.[0]||it?.t||links.find(a=>a.hash==='#'+id)?.textContent.trim()||idx?.section||node?.querySelector('h2')?.textContent.trim()||id;
 const boxes=node?all('input[type=checkbox]',node):[];
 const a=make('a');a.href='#'+id;
 const number=make('span','', 'num'),txt=make('span',title);
 a.append(number,txt,make('span','','symbol'));
 $('#sections').append(a);
 return {id,title,idx,node,it,boxes,a,number,partial:!!it?.partial||!node||node===orig.at(-1),search:norm([title,(!plan||plan.keep.includes(id))?node?.textContent:'',idx?.text,it?.q,it?.d].join(' '))};
});
if(!contents.length)return fail('Não há seções disponíveis para esta disciplina.');
const valid=inputs.length===g.legacy;
const extra=[];
const list=contents.find(c=>c.id===plan?.list);
let marks=[];
function progress(){
 try{marks=model.marcas(g)}catch{marks=[]}
 const n=marks.filter(Boolean).length,pc=model.percentual(n,g.items);
 $('#stats').textContent=n+' de '+g.items+' itens';$('#percent').textContent=pc+'%';$('#meter').max=g.items;$('#meter').value=n;
 inputs.forEach((b,i)=>{b.checked=!!marks[i];b.disabled=!valid||!marks.length});
 extra.forEach((b,i)=>{b.checked=!!marks[g.legacy+i];b.disabled=!marks.length});
 filterChecklist();
 contents.forEach((c,i)=>{
  const n=c.boxes.filter(b=>b.checked).length;
  c.number.textContent=c.boxes.length&&n===c.boxes.length?'✓':String(i+1).padStart(2,'0');
  if(i===pos)$('#checked').textContent=c.boxes.length?n+' de '+c.boxes.length+' itens':'';
 });
}
const cleanUrl=(value,base)=>{
 try{const u=new URL(value,base);return ['https:','mailto:'].includes(u.protocol)||u.origin===location.origin?u.href:''}catch{return ''}
};
for(const c of contents){
 if(!c.node)continue;
 const node=c.node;node.removeAttribute("id");
 all('script,style,iframe,object,embed,form,button,svg,link,img',node).forEach(x=>x.remove());
 all('.titulo-secao,.secao-titulo',node).forEach(x=>x.remove());
 for(const e of all('*',node)){
  for(const a of Array.from(e.attributes))if(/^on|^style$|^src/i.test(a.name))e.removeAttribute(a.name);
  if(e.tagName==='A'){
   const to=cleanUrl(e.getAttribute('href'),new URL(track.file,location.href));
   if(to){e.href=to;e.rel='noopener noreferrer';e.target='_blank'}else e.removeAttribute('href');
  }
 }
 for(const b of c.boxes){
  const i=inputs.indexOf(b),li=b.closest('li');
  if(li&&!b.closest('label')){const lab=make('label');lab.append(...li.childNodes);li.append(lab);li.classList.add('task')}
  if(!b.closest('label'))b.setAttribute('aria-label',b.parentNode.textContent.trim()||'Item '+(i+1));
  b.addEventListener('change',()=>{try{model.marcar(g,i,b.checked)}catch{message('A marcação não pôde ser salva.')}progress()});
 }
}
if(list){
 for(let i=0;i<g.extra.length;i++){
  const b=make('input');b.type='checkbox';
  b.onchange=()=>{
   try{model.marcar(g,g.legacy+i,b.checked)}catch{message('A marcação não pôde ser salva.')}
   progress();
   if(pendingOnly&&b.checked){
    const remaining=extra.filter(el=>!el.checked);
    (remaining.find(el=>extra.indexOf(el)>i)||remaining[0]||$('#check-filter')).focus();
   }
  };
  extra.push(b);list.boxes.push(b);
 }
}
let pos=-1,mode='texto',active,ready=false,busy=false;
const mem=new Map(),drafts=new Map();
$('h1').textContent=g.title;$('#category').textContent=g.category;
function updateNotes(){
 for(const c of contents){
  const rec=mem.get(c.id),badge=c.a.lastElementChild;
  badge.textContent=rec?.status==='weak'?'⚑':rec?.status==='strong'?'✓':rec?.note?'✎':'';
  badge.title=rec?.status==='weak'?'Revisar':rec?.status==='strong'?'Dominado':rec?.note?'Com nota':'';
 }
 if(!active)return;
 const m=mem.get(active.id)||{};
 for(const b of ['weak','strong']){
  $('#'+b).setAttribute('aria-pressed',String(m.status===b));$('#'+b).disabled=!ready||busy;
 }
 $('#note').disabled=$('#save').disabled=!ready||busy;
 $('#note').value=drafts.get(active.id)??m.note??'';
 $('#saved').textContent=!ready?'':drafts.has(active.id)?'Rascunho':m.note?'Nota salva':'';
 $('[data-pane="notas"]').textContent=m.note?'Notas •':'Notas';
}
const api=async(route,body)=>{
 if(!window.PORTAL_WEB_BACKEND)throw Error();
 const r=await fetch('api/'+route,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 if(!r.ok)throw Error();
 return r.json();
};
async function initNotes(){
 try{
  const d=await api('dashboard');
  for(const t of d.topics||[])if(t.guide_file===g.file)mem.set(t.section_id,t);
  ready=true;updateNotes();
 }catch{$('#saved').textContent='Notas indisponíveis neste navegador.';message('O banco local de notas e revisões está indisponível.')}
}
async function save(action){
 if(busy||!ready)return;
 const {id,title}=active,old=mem.get(id)||{status:'neutral',note:''};
 const status=action==='note'?old.status:old.status===action?'neutral':action;
 const note=action==='note'?$('#note').value.trim():old.note;
 busy=true;updateNotes();
 try{
  await api('topic',{file:g.file,sectionId:id,sectionTitle:title,status,note});
  mem.set(id,{status,note});
  if(action==='note')drafts.delete(id);
  message(action==='note'?note?'Nota salva':'Nota removida':status==='weak'?'Adicionada às revisões':status==='strong'?'Seção dominada':'Marcação removida');
 }catch{message('Não foi possível salvar. Tente novamente.')}
 finally{busy=false;updateNotes()}
}
$('#note').oninput=()=>{drafts.set(active.id,$('#note').value);$('#saved').textContent='Rascunho'};
$('#weak').onclick=()=>save('weak');$('#strong').onclick=()=>save('strong');$('#save').onclick=()=>save('note');
window.addEventListener('beforeunload',e=>{if(drafts.size){e.preventDefault();e.returnValue=''}});
function pane(name){
 if(name!==mode&&mode==='texto'&&active&&document.activeElement?.matches('[data-pane]'))remember();
 mode=name;
 for(const b of all('[data-pane]')){const on=b.dataset.pane===name;b.setAttribute('aria-pressed',String(on));$('#'+b.dataset.pane).hidden=!on}
}
all('[data-pane]').forEach(b=>b.onclick=()=>pane(b.dataset.pane));
const external=(href,t)=>{
 const a=make('a',t+' ↗','source');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
};
function sources(el){
 el.append(external(plan.uri,'Súmula da UFRGS · 2026/2'),
  external(plan.library,plan.libraryLabel||'Biblioteca privada · '+plan.edition),
  external(plan.plan,'Plano no portal da UFRGS · 2026/2 · requer login'));
}
function jump(id,caption){
 const a=make('a',caption||plan.sections[id][0],'source');
 a.href='#'+id;return a;
}
if(plan){
 const panel=$('#coverage');panel.hidden=false;
 panel.append(make('summary',plan.edition+' · Ver fontes'),make('p',plan.code+' · '+plan.summary),
  make('p','O roteiro é uma síntese de estudo. Os trechos preservados dos arquivos originais estão identificados em cada seção.'));
 sources(panel);
}
function roadmap(el){
 const intro=make('p',plan.summary,'route-intro'),steps=make('ol','','route-steps');
 const docs=make('div','','route-docs');
 for(const id of plan.route){
  if(id===plan.list||id===course.ids.simulado||course.lessons.some(l=>l.id===id))continue;
  docs.append(jump(id));
 }
 el.append(intro);
 if(docs.childElementCount)el.append(docs);
 for(const [i,unit] of course.lessons.entries()){
  const li=make('li'),a=make('a');
  a.href='#'+unit.id;
  const name=unit.t.replace(/^Aula \d+ · /,'');
  a.append(make('span',String(i+1).padStart(2,'0'),'route-number'),make('span',name));
  a.insertAdjacentHTML('beforeend',study.icon('proxima'));li.append(a);steps.append(li);
 }
 el.append(steps);
}
let pendingOnly=false;
function filterChecklist(){
 const counter=$('#check-counter');
 if(!counter)return;
 const count=extra.filter(b=>!b.checked).length;
 counter.textContent=count===0?'Checklist concluído':count+(count===1?' item pendente':' itens pendentes');
 $('#check-filter').setAttribute('aria-pressed',String(pendingOnly));
 for(const group of all('#texto .review-group')){
  const rows=all('li.task',group);
  for(const item of rows)item.hidden=pendingOnly&&item.querySelector('input').checked;
  group.hidden=rows.every(item=>item.hidden);
 }
}
function renderPage(c,el,[title,...blocks]){
 if(course&&c.id===course.ids.roteiro){roadmap(el);return}
 if(course&&c.id===course.ids.simulado){
  study.practice(el,course.bank,'guia:'+g.file,b=>jump(b.id,'Retomar · '+plan.sections[b.id][0]+' →'),g.abbr+' · Simulado');
 }
 if(c===list){
  const bar=make('div','','study-filter'),counter=make('span'),filter=make('button','Só pendentes');
  filter.type='button';filter.id='check-filter';counter.id='check-counter';counter.setAttribute('role','status');
  filter.onclick=()=>{pendingOnly=!pendingOnly;filterChecklist()};
  bar.append(counter,filter);el.append(bar);
 }
 if(plan.code==='DIR04019'&&c.id==='avaliacao'){
  el.append(make('p','O plano apresenta dois formatos de prova. Confira a orientação da turma.','notice'));
 }
 for(const b of blocks){
  if(typeof b==='string'){el.append(make('p',b));continue}
  const [name,body,q,a,to]=b;
  el.append(make('h3',name),make('p',body));
  if(q){
   const box=make('div','','exercise'),d=make('details');
   d.append(make('summary','Ver resposta comentada'),make('p',a));
   box.append(make('p',q),d);el.append(box);
  }
  if(to)el.append(jump(to,'Revisar · '+plan.sections[to][0]+' →'));
 }
 if(plan.videos?.[c.id]){
  const video=make('div','','video-guide');
  video.append(make('strong','Para localizar no Moodle'),make('p',plan.videos[c.id]),external('https://moodle.ufrgs.br/','Moodle UFRGS · entre na turma'));
  el.append(video);
 }
 if(c===list){
  let n=0;
  for(const [name,to,checks] of plan.tasks){
   const group=make('section','','review-group'),ul=make('ul');
   group.append(make('h3',name),ul);
   for(const [,text] of checks){
    const li=make('li','','task'),label=make('label');
    label.append(extra[n++],make('span',text));li.append(label);ul.append(li);
   }
   group.append(jump(to,'Retomar · '+plan.sections[to][0]+' →'));el.append(group);
  }
 }
 if(plan.exercises&&c.id==='cronograma'){
  el.append(make('p',plan.summary,'notice'));
 }
 if(plan.keep.includes(c.id)){
  if(c.node){
   el.append(make('h3',c.partial?'Parte preservada do guia original':'Material do guia original'),c.node);
  }
  if(c.partial&&c.idx?.original){
   const box=make('details','','excerpt');
   box.append(make('summary','Trecho preservado no índice original'));
   paragraphs(box,c.idx.original);el.append(box);
  }
 }else if(c.node&&c.boxes.length&&c!==list){
  const box=make('details','','excerpt');
  box.append(make('summary','Lista anterior · '+c.boxes.length+' itens de apoio'),
   make('p',plan.exercises?'As marcações antigas foram preservadas para consulta. Para as cinco causas, use a explicação revisada desta aula.':'Marcações preservadas. A seleção de textos e o calendário atuais constam no roteiro acima e no plano da turma.','notice'));
  const ul=make('ul');
  for(const b of c.boxes){
   const li=make('li','','task'),lab=b.closest('label');
   if(c.id==='objeto'&&plan.exercises&&lab?.textContent.includes('dimensão histórica ou dinâmica')){
    lab.replaceChildren(b,make('span','Contexto histórico da formação estatal · tópico complementar, fora da lista de causas.'));
   }
   if(lab)li.append(lab);else{const wrap=make('label');wrap.append(b,make('span',b.getAttribute('aria-label')));li.append(wrap)}
   ul.append(li);
  }
  box.append(ul);el.append(box);
 }
}

function support(c){
 const el=$('#apoio');el.replaceChildren();
 const it=c.it;
 if(plan){el.append(make('h3','Documentos da disciplina'));sources(el)}
 if(it){
  el.append(make('h3','Ideia central'),make('p',it.d));
  const b=make('div','','exercise'),details=make('details');
  details.append(make('summary','Ver resposta sugerida'),make('p',it.a));
  b.append(make('h3','Pratique'),make('p',it.q),details);el.append(b);
 }
 el.append(make('h3',it?'Fontes para esta seção':'Referências do guia'));
 const refs=new Set(plan?.refs?.[c.id]??(it?[it]:track.items).flatMap(o=>[o.s,o.s2]).filter(Boolean));
 for(const k of refs){if(k===plan?.code)continue;const r=data.sources[k];if(r)el.append(external(r[1],r[0]))}
 const bib=contents.find(o=>o.id.startsWith('bibliografia'));
 if(bib&&bib!==c){const a=make('a','Bibliografia da disciplina →','source');a.href='#'+bib.id;el.append(a)}
 if(atlas){const url=cleanUrl(atlas.getAttribute('href'),new URL(track.file,location.href));if(url)el.append(external(url,atlas.textContent.trim()))}
 if(remote&&!plan)el.append(external(track.file,'Plano integrado da disciplina'));
}
function paragraphs(node,str){
 const parts=str.trim().split(/\s+(?=\d{1,2}\.\s+[A-ZÀ-Ú])/);
 for(const part of parts){
  let p='';
  for(const f of part.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ú])/)){
   if(p.length>340){node.append(make('p',p));p=''}
   p+=(p?' ':'')+f;
  }
  if(p)node.append(make('p',p));
 }
}
function content(c){
 const el=$('#texto');el.replaceChildren();
 const page=plan?.sections[c.id];
 if(page){
  renderPage(c,el,page);
  $('#origin').textContent=plan.exercises?'Roteiro de revisão do portal. Datas, leituras obrigatórias e critérios de avaliação aguardam conferência no plano integral de 2026/2.':'Síntese e exercícios do portal com base nas referências indicadas. As marcações ficam neste navegador.';
  return;
 }
 $('#origin').textContent=c.partial?'O arquivo original termina antes do fim do guia. As atividades complementares estão separadas do material disponível.':'As marcações ficam salvas neste navegador.';
 if(c.node){
  if(c.partial)el.append(make('p','Trecho disponível do guia original.','notice'));
  el.append(c.node);
 }
 if(c.partial&&c.idx){
  const box=make(c.node&&c.node.textContent.trim().length>150?'details':'div','','excerpt');
  box.append(make(box.tagName==='DETAILS'?'summary':'h3',c.node?'Consultar trecho do índice de busca':'Trecho recuperado do índice de busca'));
  paragraphs(box,c.idx.text);el.append(box);
 }else if(!c.node){
  el.append(make('p','Esta seção não está no arquivo nem no índice. Use as perguntas da trilha para revisar o conteúdo disponível.','notice'));
  for(const it of track.items){
   const a=make('a',it.t,'source');a.href='#'+it.id;
   el.append(a,make('p',it.q));
  }
 }
}
function remember(){
 if(!active||document.hidden||mode!=='texto')return;
 const rec={file:g.file,title:g.title,sectionTitle:active.title,sectionId:active.id,scrollY:Math.round(scrollY),ts:Date.now()};
 store(key,rec);store(lastKey,rec);store(recentKey,[rec,...arr(recentKey).filter(o=>o&&o.file!==g.file)].slice(0,8));
}
const toggle=on=>$('#toggle').setAttribute('aria-expanded',String(on));
$('#toggle').onclick=()=>toggle($('#toggle').getAttribute('aria-expanded')!=='true');
const query=$('#query');
function filter(){
 const terms=norm(query.value).split(' ').filter(Boolean);
 for(const c of contents)c.a.hidden=!terms.every(t=>c.search.includes(t));
 $('#none').hidden=contents.some(c=>!c.a.hidden);
}
query.oninput=filter;$('#clear').onclick=()=>{query.value='';filter();query.focus()};
query.onkeydown=e=>{if(e.key==='Enter')contents.find(c=>!c.a.hidden)?.a.click()};
function go(i){
 if(i<0||i>=contents.length)return;
 if(location.hash==='#'+contents[i].id)show(i);else location.hash=contents[i].id;
}
$('#prev').onclick=()=>go(pos-1);$('#next').onclick=()=>go(pos+1);
$('#advance').onclick=()=>{if(pos+1<contents.length)go(pos+1);else location.href='index.html?v=9#guias'};
function show(i,first=false){
 pos=i;active=contents[i];
 const tools=$('#course-tools');tools.replaceChildren();
 if(course){
  const links=Object.fromEntries(Object.entries(course.ids).map(([key,id])=>[key,'#'+id]));
  study.switcher(tools,currentMode(),links,'Estudar '+g.title);
  tools.onclick=e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();show(pos)}};
 }
 if(currentMode())$('#notas').after($('.memory'));
 else $('#texto').before($('.memory'));
 if(first&&params.get('plano')==='1')$('#heading').after($('#coverage'));
 else $('.foot').before($('#coverage'));
 $('#number').textContent='Seção '+(i+1)+' de '+contents.length;
 $('#heading').textContent=active.title;$('#coverage').open=first&&params.get('plano')==='1';
 document.title=active.title+' · '+g.title;
 $('#prev').disabled=i===0;$('#next').disabled=i===contents.length-1;
 $('#advance').textContent=contents[i+1]?'A seguir · '+contents[i+1].title+' →':'Voltar às disciplinas →';
 $('[data-pane="apoio"]').textContent=active.it?'Prática e fontes':'Fontes';
 contents.forEach(c=>{if(c===active)c.a.setAttribute('aria-current','page');else c.a.removeAttribute('aria-current')});
 toggle(false);query.value='';filter();
 pane(first&&params.get('nota')==='1'?'notas':'texto');
 content(active);support(active);progress();updateNotes();
 const nav=$('#sections');nav.scrollTop=active.a.offsetTop-nav.clientHeight/2;
 if(!first&&params.has('nota')){
  const dest=new URL(location.href);dest.searchParams.delete('nota');history.replaceState(null,'',dest);
 }
 if(!first){$('#heading').focus({preventScroll:true});window.scrollTo(0,matchMedia('(max-width:880px)').matches?Math.max(0,$('main').getBoundingClientRect().top+scrollY-72):0)}
 remember();
}
$('#toggle').addEventListener('click',()=>{
 if($('#toggle').getAttribute('aria-expanded')==='true'){
  const rail=$('#sections');rail.scrollTop=active.a.offsetTop-rail.clientHeight/2;
 }
});
const fromHash=()=>contents.findIndex(c=>c.id===(course?.ids[location.hash.slice(1)]||location.hash.slice(1)));
window.addEventListener('hashchange',()=>{const n=fromHash();if(n>=0)show(n)});
$('#sections').onclick=e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();show(pos)}};
window.addEventListener('storage',e=>{if(!e.key||e.key===favKey)fav();if(!e.key||e.key.startsWith(g.storage.key)||g.extra.includes(e.key))progress()});
const prev=read(key,null)||arr(recentKey).find(t=>t.file===g.file);
const start=location.hash?fromHash():contents.findIndex(c=>c.id===prev?.sectionId);
const fallback=contents.findIndex(c=>course?c.id==='roteiro':!!c.it);
$('#loading').hidden=true;$('.layout').hidden=false;
show(start>=0?start:Math.max(0,fallback),true);
if(!location.hash&&start>=0&&prev?.scrollY>0&&mode==='texto'){window.scrollTo(0,prev.scrollY);remember()}
if(!valid)message('Arquivo parcial. A lista está disponível apenas para consulta.');
if(location.hash&&start<0)message('Seção não encontrada. Abrimos a primeira unidade de estudo.');
let delay;
window.addEventListener('scroll',()=>{clearTimeout(delay);delay=setTimeout(remember,250)},{passive:true});
window.addEventListener('pagehide',()=>{clearTimeout(delay);remember()});
await initNotes();
})().catch(()=>{document.getElementById('loading').hidden=false;document.getElementById('loading').textContent='O guia não carregou. Volte a Disciplinas e tente novamente.'});
