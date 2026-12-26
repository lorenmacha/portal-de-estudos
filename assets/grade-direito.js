/* A grade usa os planos já associados à matriz. Os links originais continuam na página. */
const el=(name,cls='',text='')=>{const n=document.createElement(name);n.className=cls;n.textContent=text;return n};
const button=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
const mark=(b,value)=>b.setAttribute('aria-pressed',String(value));
const svg=(d)=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="'+d+'"/></svg>';
const star=svg('M12 2l3.1 6.4 7 .9-5.1 5 1.2 7L12 18l-6.2 3.3 1.2-7-5.1-5 7-.9z');
const art=[
 'M2 8l10-5 10 5v1H2zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
 'M3 5h18m-9-3v18m-5 1h10M6 5l-4 9a5 5 0 0 0 8 0L6 5m12 0-4 9a5 5 0 0 0 8 0l-4-9M2 14h8m4 0h8',
 'M3 5c3-1 6-1 9 1 3-2 6-2 9-1v15c-3-1-6-1-9 1-3-2-6-2-9-1V5m9 1v15',
 'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8 12l3 3 5-6',
 'M4 19h16M4 15l5-5 4 4 7-8m-6 0h6v6',
 'M4 3h12l4 4v14H4zM15 3v5h5M8 12h8m-8 4h6'
];
// As duas atividades já pertencem aos dados de cada componente.
export function activities(row,source){
 const {topics,exercise}=row.plan;
 return [
  {number:1,id:'pratica',q:row.q,a:'Retome “'+row.d+'”. Verifique quais conceitos da disciplina sustentam a resposta e registre uma referência de '+source+'.',hint:true,topic:0},
  {number:2,id:'aprofundamento',q:exercise,a:'Confira quais dos tópicos entram na análise. Justifique a escolha a partir das fontes da disciplina e indique os limites da conclusão.',hint:true,topic:topics.length-1}
 ];
}
export function mountLaw({groups,api,study,sources,read,write,blocked,address}){
 const get=id=>document.getElementById(id),catalog=window.portalGuias;
 const version=get('versao'),semester=get('semestre'),query=get('query'),total=get('total');
 const filters=version.closest('nav'),rail=document.querySelector('.trilhas-estudo');
 const matrices=[...document.querySelectorAll('section[data-version]')];
 const entries=[],stages=[],pool=new Map();
 const body=document.body;
 let filter='all',selected=null,mode='roteiro',trigger=null,pending=false;
 const toolbar=el('div','grade-tools'),picks=el('div','grade-picks'),view=el('main','grade-study');
 view.hidden=true;view.id='estudo-disciplina';view.tabIndex=-1;view.setAttribute('aria-label','Estudo da disciplina');
 const header=document.querySelector('header');
 const mast=el('div','mast');
 mast.append(el('span','school','Faculdade de Direito'),el('h1','','Direito · UFRGS'),el('p','','Ciências Jurídicas e Sociais · 2026/2'));
 const archive=el('a','open-archive','Vídeos e documentos');
 archive.href='https://portal-estudos-biblioteca-caar-lfm.workspace-de-3109.chatgpt.site/materiais';archive.target='_top';archive.rel='noreferrer';
 archive.insertAdjacentHTML('afterbegin',svg('M3 5h7l2 3h9v12H3zM3 11h18'));
 mast.append(archive);
 header.replaceChildren(mast);header.after(view);
 filters.className='grade-filters';filters.setAttribute('aria-label','Navegação por semestre');
 version.options[0].textContent='Matriz 183 / 185';
 version.options[1].textContent='Matriz 182 / 184 · V1';
 version.setAttribute('aria-label','Currículo');
 const chapters=el('div','semester-pick'),semesterLabel=el('span','semester-label','Semestre');
 chapters.setAttribute('role','group');chapters.setAttribute('aria-label','Semestre do curso');
 function setTerm(n){
  query.value='';semester.value=n;write('grade:semestre',n||'todos');
  semester.dispatchEvent(new Event('change'));
 }
 for(const n of ['1','2','3','4','5','6','7','8','9','10','']){
  const b=button(n?n+'º':'Todos','term',()=>setTerm(n));
  b.dataset.term=n;b.setAttribute('aria-label',n?n+'º semestre':'Todos os semestres');chapters.append(b);
 }
 semester.hidden=true;
 const controls=el('div','grade-controls'),search=el('div','law-search');
 query.placeholder='Buscar disciplina, código ou tópico';query.setAttribute('aria-label','Buscar disciplina, código ou tópico');
 search.innerHTML=svg('M21 21l-5-5m2-6a8 8 0 1 1-16 0 8 8 0 0 1 16 0');
 const clear=button('','search-clear',()=>{query.value='';query.dispatchEvent(new Event('input'));query.focus()});
 clear.setAttribute('aria-label','Limpar busca');clear.innerHTML=svg('M6 6l12 12M18 6 6 18');
 search.append(query,clear);controls.append(version,search);
 const views=el('div','law-views');views.setAttribute('role','group');views.setAttribute('aria-label','Visualização');
 function layout(name){
  body.classList.toggle('list-mode',name==='lista');
  for(const b of views.children)mark(b,b.dataset.layout===name);
 }
 for(const [id,label,icon] of [['cards','Exibir cartões','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],['lista','Exibir lista','M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12']]){
  const b=button('','',()=>{layout(id);write('grade:layout',id)});b.dataset.layout=id;
  b.innerHTML=svg(icon);b.title=label;b.setAttribute('aria-label',label);views.append(b);
 }
 layout(read('grade:layout')==='lista'?'lista':'cards');
 filters.replaceChildren(semesterLabel,chapters,semester);
 const notice=total.previousElementSibling;
 const info=el('details','grade-info');info.append(el('summary','','Matrizes e planos de ensino'),notice);
 matrices.forEach(v=>{const p=v.querySelector(':scope > p');if(p){p.dataset.matrixLinks=v.dataset.version;info.append(p)}});
 filters.after(controls,toolbar);toolbar.append(picks,total,views);matrices.at(-1).after(rail,info);
 const empty=el('div','grade-empty');empty.append(el('p','','Nenhuma disciplina corresponde à seleção.'),button('Limpar filtros','soft-btn',()=>{
  filter='all';setTerm('');query.focus();
 }));
 toolbar.after(empty);
 const heading=el('div','grade-footer-note');heading.setAttribute('role','status');info.after(heading);
 const memoryWarning=()=>{if(blocked())heading.textContent='O navegador bloqueou o armazenamento. As alterações ficam nesta sessão.'};
 const initial=new URL(location.href).searchParams;
 const saved=read('grade:semestre');
 if(!initial.has('semestre'))semester.value=saved==='todos'?'':/^(10|[1-9])$/.test(saved||'')?saved:'1';
 if(!initial.has('matriz')&&read('grade:matriz')==='1')version.selectedIndex=1;
 version.addEventListener('change',()=>write('grade:matriz',String(version.selectedIndex)));
 function favorites(){
  try{const ids=JSON.parse(localStorage.getItem('portal:favorites:v1')||'[]');return Array.isArray(ids)?ids:[]}catch{return []}
 }
 const fav=x=>x.file?(pool.get(x.file)??favorites().includes(x.file)):read('fav:direito:'+x.id)==='1';
 function toggleFav(x){
  const next=!fav(x);
  if(x.file){
   const ids=favorites().filter(id=>id!==x.file);
   if(next)ids.unshift(x.file);
   try{localStorage.setItem('portal:favorites:v1',JSON.stringify(ids));pool.delete(x.file)}
   catch{pool.set(x.file,next);heading.textContent='A seleção de favoritos vale só nesta sessão.'}
  }else write('fav:direito:'+x.id,next?'1':'0');
  refresh();
  if(x.card.hidden)picks.querySelector('[aria-pressed=true]').focus();
 }
 const checked=(x,i)=>read(x.keys[i])==='1';
 const stats=x=>{
  if(x.guide)return {...catalog.progresso(x.guide),max:x.guide.items};
  const max=x.keys.length,done=x.keys.filter(k=>read(k)==='1').length;
  return {done,max,pct:Math.round(done*100/max)};
 };
 function started(x){
  if(x.file){try{return Boolean(JSON.parse(localStorage.getItem('portal:posicao:'+x.file)||'null')?.sectionId)}catch{return false}}
  return !!read('visita:direito:'+x.id);
 }
 function progress(x,target){
  const {max,done,pct}=stats(x);
  const line=el('div'),meter=el('progress');
  line.append(el('span','',done+' de '+max+(x.guide?' itens':' tópicos')),el('strong','',pct+'%'));
  meter.max=max;meter.value=done;meter.setAttribute('aria-label','Progresso em '+x.t);target.replaceChildren(line,meter);
 }
 const hrefs=x=>Object.fromEntries(Object.entries(x.model.ids).map(([key,id])=>[key,address(x.plan.file,id)]));
 function addControls(x){
  const card=x.card,meta=card.querySelector('small'),title=card.querySelector('h3'),original=card.querySelector('.guide-entry');
  const materials=[...card.querySelectorAll('a:not(.guide-entry)')];
  const top=el('div','grade-meta'),stamp=el('span','grade-icon');
  const paint=x.guide?catalog.lista.indexOf(x.guide):entries.length%6;
  card.dataset.tint=paint;
  stamp.innerHTML=svg(art[paint]);x.fav=button('','grade-star',()=>toggleFav(x));x.fav.innerHTML=star;
  top.append(stamp,meta,x.fav);
  const n=x.model?x.model.lessons.length:x.plan.topics.length;
  const desc=el('p','grade-desc',n+(x.model?.p.exercises?' aulas':x.model?' unidades':' tópicos')+' · '+(x.model?x.model.bank.length+' questões':x.bank.length+' atividades'));
  x.meter=el('div','grade-meter');
  const links=el('div','grade-links');
  const guideLocation=new URL(original.href);
  guideLocation.searchParams.set('matriz',x.v?'v1':'atual');
  original.href=guideLocation.href;original.target='_top';
  original.setAttribute('aria-label','Abrir guia · '+x.t);
  original.insertAdjacentHTML('beforeend',study.icon('ir'));
  links.append(original);
  for(const a of materials){
   a.title=a.textContent;a.setAttribute('aria-label',a.textContent+' · '+x.t);a.className='material-btn';
   a.innerHTML=svg('M3 6h7l2 2h9v12H3zM3 11h18');
   links.append(a);
  }
  card.replaceChildren(top,title,desc,x.meter,links);
  const nav=study.switcher(card,'',x.model?hrefs(x):key=>openStudy(x,key,nav.querySelector('[data-study="'+key+'"]')),'Estudar '+x.t);
  if(x.model)for(const a of nav.querySelectorAll('a'))a.target='_top';
  x.switcher=nav;
 }
 for(const [v,group] of matrices.entries()){
  for(const [s,stage] of [...group.querySelectorAll('details[data-semestre]')].entries()){
   const summary=stage.querySelector('summary'),num=stage.dataset.semestre;
   const count=el('span','grade-count');
   summary.replaceChildren(el('span','',num+'º semestre'),count);
   const items=[];
   for(const [i,card] of [...stage.querySelectorAll('article')].entries()){
    const row=groups[v][s].items[i],{plan}=row,file=plan.file?.slice(6),model=file&&study.models.get(file);
    const x={...row,v,num,stage,card,file,model,guide:file&&catalog.get(file)};
    x.keys=plan.topics.map(t=>'tema:direito:'+x.id+':'+study.normalize(t));
    if(!model)x.bank=activities(row,sources[row.s][0]);
    x.search=study.normalize([x.t,x.u,x.d,...plan.topics,...(model?.lessons||[]).map(l=>l.t)].join(' '));
    addControls(x);items.push(x);entries.push(x);
   }
   stages.push({v,num,stage,items,count});
  }
 }
 for(const [id,title] of [['all','Todos'],['favorites','Favoritos'],['active','Em andamento']]){
  const b=button(title,'',()=>{filter=id;refresh()});b.dataset.filter=id;picks.append(b);
 }
 let expanded=null;
 function refresh(){
  const v=version.selectedIndex,terms=study.normalize(query.value).split(' ').filter(Boolean);
  const scope=terms.length?'':semester.value;
  clear.hidden=!query.value;
  total.classList.toggle('term-total',Boolean(scope));
  for(const b of chapters.children)mark(b,b.dataset.term===scope);
  for(const b of picks.children)mark(b,b.dataset.filter===filter);
  for(const p of info.querySelectorAll('[data-matrix-links]'))p.hidden=Number(p.dataset.matrixLinks)!==v;
  let count=0;
  const restrict=!!(terms.length||scope||filter!=='all');
  if(restrict&&!expanded)expanded=stages.filter(x=>x.stage.open).map(x=>x.stage);
  for(const st of stages){
   if(st.v!==v)continue;
   let shown=0;
   for(const x of st.items){
    const liked=fav(x),p=stats(x);
    const match=terms.every(t=>x.search.includes(t))&&(!scope||scope===st.num)&&
     (filter==='all'||(filter==='favorites'?liked:p.done<p.max&&(p.done>0||started(x))));
    x.card.hidden=!match;if(!match)continue;
    shown++;mark(x.fav,liked);
    x.fav.setAttribute('aria-label',(liked?'Remover dos favoritos':'Favoritar')+' · '+x.t);
    progress(x,x.meter);
   }
   st.count.textContent=shown+(shown===1?' componente':' componentes');
   st.stage.hidden=!shown;
   if(restrict&&shown)st.stage.open=true;
   else if(!restrict&&expanded)st.stage.open=expanded.includes(st.stage);
   count+=shown;
  }
  if(!restrict){expanded=null;const first=stages.find(s=>s.v===v);if(first&&!stages.some(s=>s.v===v&&s.stage.open))first.stage.open=true}
  total.textContent=(terms.length?'Busca em todos os semestres · ':'')+count+(count===1?' componente':' componentes');
  empty.hidden=count!==0;memoryWarning();
 }
 function closeStudy(scroll=true){
  const target=trigger;selected=null;body.classList.remove('in-study');view.hidden=true;view.replaceChildren();
  refresh();
  const back=target?.isConnected&&!target.closest('[hidden]')?target:query;
  if(!scroll)return;back.focus({preventScroll:true});
  requestAnimationFrame(()=>back.scrollIntoView({block:'center'}));
 }
 function openStudy(x,k,from){
  if(x.model){window.top.location.href=hrefs(x)[k];return}
  if(from)trigger=from;
  selected=x;mode=k;pending=false;
  write('visita:direito:'+x.id,k);
  body.classList.add('in-study');view.hidden=false;
  display();
  view.focus({preventScroll:true});
  requestAnimationFrame(()=>view.scrollIntoView({block:'start'}));
 }
 function display(){
  const x=selected;
  view.replaceChildren();
  const bar=el('div','law-bar'),back=button('Voltar à grade','soft-btn',closeStudy);
  back.insertAdjacentHTML('afterbegin',study.icon('voltar'));
  const choose=el('select');choose.setAttribute('aria-label','Trocar disciplina');choose.add(new Option('Trocar disciplina','',true,true));choose.options[0].disabled=true;
  for(const st of stages.filter(st=>st.v===x.v)){
   const group=el('optgroup');group.label=st.num+'º semestre';
   for(const other of st.items)group.append(new Option(other.t,other.id));
   choose.append(group);
  }
  choose.onchange=()=>{const other=entries.find(o=>o.id===choose.value);if(other)openStudy(other,mode)};
  bar.append(back,choose);
  const meter=el('div','grade-meter');progress(x,meter);
  view.append(bar,el('span','law-caption',x.num+'º semestre · '+x.u),el('h1','',x.t),meter);
  study.switcher(view,mode,k=>{
   mode=k;write('visita:direito:'+x.id,k);display();
   view.querySelector('[data-study="'+k+'"]').focus({preventScroll:true});
  },'Estudar '+x.t);
  const panel=el('section','law-body');view.append(panel);
  const topics=x.plan.topics;
  function openTopic(i){
   write('atual:direito:'+x.id,String(i));mode='roteiro';display();
   const active=view.querySelector('.law-topic[aria-pressed=true]');active.focus({preventScroll:true});active.scrollIntoView({block:'center'});
  }
  if(mode==='simulado'){
   study.practice(panel,x.bank,'direito:'+x.id,b=>button('Retomar · '+topics[b.topic]+' →','',()=>openTopic(b.topic)),x.u+' · Simulado');
   panel.append(el('p','law-help','Atividades discursivas para treino. Confira sua resposta com a orientação e as fontes da disciplina.'));
  }else if(mode==='checklist'){
   const bar=el('div','study-filter'),n=el('span'),ul=el('ul','study-tasks');
   const b=button('Só pendentes','',()=>{pending=!pending;sync()});
   n.setAttribute('role','status');bar.append(n,b);panel.append(bar,ul);
   function sync(){
    const number=stats(x).max-stats(x).done;
    n.textContent=number?number+(number===1?' tópico pendente':' tópicos pendentes'):'Checklist concluído';
    mark(b,pending);progress(x,meter);
    [...ul.children].forEach((li,i)=>li.hidden=pending&&checked(x,i));
   }
   topics.forEach((t,i)=>{
    const li=el('li'),label=el('label'),box=el('input');box.type='checkbox';box.checked=checked(x,i);
    box.onchange=()=>{write(x.keys[i],box.checked?'1':'0');sync();if(li.hidden)(ul.querySelector('li:not([hidden]) input')||b).focus()};
    const go=button('Abrir','',()=>openTopic(i));go.setAttribute('aria-label','Abrir · '+t);
    label.append(box,el('span','',t));li.append(label,go);ul.append(li);
   });
   sync();
  }else{
   const idx=Number(read('atual:direito:'+x.id)||0),current=topics[idx]?idx:0;
   const steps=el('div','law-steps'),task=el('section','law-practice');
   panel.append(el('p','law-lead',x.d),steps,task);
   topics.forEach((t,i)=>{
    const go=button('','law-topic',()=>openTopic(i));
    mark(go,i===current);
    go.append(el('span','step-no',checked(x,i)?'✓':String(i+1).padStart(2,'0')),el('span','',t));
    go.insertAdjacentHTML('beforeend',study.icon('proxima'));steps.append(go);
   });
   const b=x.bank[current===0?0:1];
   task.append(el('h2','',current===0?'Prática da disciplina':'Atividade de aprofundamento'),el('p','',b.q));
   const hint=el('details');hint.append(el('summary','','Como revisar a resposta'),el('p','',b.a));task.append(hint);
   const check=el('label','law-check'),box=el('input');box.type='checkbox';box.checked=checked(x,current);
   box.onchange=()=>{
    write(x.keys[current],box.checked?'1':'0');progress(x,meter);
    steps.children[current].firstChild.textContent=box.checked?'✓':String(current+1).padStart(2,'0');
   };
   check.append(box,el('span','','Concluí este tópico'));task.append(check);
   const actions=el('div','law-actions');
   const prev=button('Anterior','soft-btn',()=>openTopic(current-1));prev.disabled=current===0;
   const next=button(current+1<topics.length?'Próximo tópico':'Ir ao checklist','soft-btn',()=>current+1<topics.length?openTopic(current+1):openStudy(x,'checklist'));
   actions.append(prev,next);panel.append(actions);
  }
  const refs=el('section','law-refs');refs.append(el('h2','','Fontes e materiais'));
  const guideLink=new URL(x.card.querySelector('.guide-entry').href);
  const resource=new URL('https://portal-estudos-biblioteca-caar-lfm.workspace-de-3109.chatgpt.site/materiais');
  resource.searchParams.set('curso',guideLink.pathname.split('/').pop());
  resource.searchParams.set('matriz',x.v?'v1':'atual');
  const topic=Number(read('atual:direito:'+x.id)||0);
  if(mode==='roteiro'&&topics[topic])resource.searchParams.set('topico','topico-'+(topic+1));
  for(const [text,url] of [['Vídeos e documentos · Acervo privado',resource.href],sources[x.s],['UFRGS · Súmula',x.plan.url],['Plano de ensino · login UFRGS',x.plan.plan]]){
   const a=el('a','',text+' ↗');a.target='_blank';a.rel='noopener noreferrer';a.href=url;refs.append(a);
  }
  const links=el('div','law-actions');
  for(const a of x.card.querySelectorAll('.grade-links a'))links.append(a.cloneNode(true));
  links.append(button('Ver na trilha do semestre','soft-btn',()=>{closeStudy(false);api.focusId(x.id)}));
  view.append(refs,links,el('p','law-help',blocked()?'As marcações ficam só nesta sessão.':'O progresso dos tópicos fica salvo neste navegador.'));
 }
 for(const c of [version,semester])c.addEventListener('change',refresh);
 query.addEventListener('input',refresh);
 semester.dispatchEvent(new Event('change'));
 window.addEventListener('pageshow',refresh);
 window.addEventListener('storage',e=>{
  if(!e.key||e.key.startsWith('portal:')||e.key.startsWith('trilhas-estudo:')){refresh();if(selected)display()}
 });
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected)closeStudy()});
 refresh();
}
