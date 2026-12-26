/* Mapa de estudo do portal. O estado das etapas não interfere em livros ou avaliações. */
(async() => {
'use strict';
const data=window.trilhasDeEstudo;
if (!data) return;
const asset=new URL('.',document.currentScript.src);
const lawPage=location.pathname.endsWith('/curriculo-direito.html');
if(lawPage){
 const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('grade-ui.css?v=12',asset);document.head.append(css);
 try{
  await import(new URL('planos.js?v=7',asset).href);
  await import(new URL('guias.js?v=6',asset).href);
 }catch{ /* A grade original continua disponível. */ }
}
if(!window.portalPratica){
 try{await import(new URL('pratica.js?v=9',asset).href)}
 catch{window.planosUFRGS?.aplicar(data)}
}
const practiceUI=window.portalPratica;
const {groups,sources}=data;
if(!document.getElementById('inicio')){
 try{if(localStorage.getItem('portal:appearance')==='dark')document.documentElement.dataset.scheme='dark'}catch{}
}
const root=new URL('../',asset);
const here=location.pathname.split('/').pop()||'index.html';
const get=id=>document.getElementById(id);
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const address=(path,id)=>new URL((path.startsWith('guias/')?'leitor.html?guia='+encodeURIComponent(path.slice(6)):path)+(id?'#'+encodeURIComponent(id):''),root).href;
const ext=(url,txt,cls='')=>'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(txt)+'</a>';
const ref=(k,pg=0,title='')=>ext(sources[k][1]+(pg?'#page='+pg:''),title||sources[k][0]);
const topics=[
 ['platao|platonismo','plato'],['aristot','aristotle'],['cicero','cicero'],['agostinho','augustine'],['aquino','aquinas'],['maquiavel','machiavelli'],['descartes','descartes'],['hobbes','hobbes'],['locke','locke'],['montesquieu','montesquieu'],['hume','hume'],['rousseau','rousseau'],['adam smith','smith-moral-political'],['kant','kant'],['burke','burke'],['bentham','bentham'],['hegel','hegel'],['comte','comte'],['marx','marx'],['spencer','spencer'],['stuart mill','mill'],['kierkegaard','kierkegaard'],['nietzsche','nietzsche'],['weber','weber'],['schmitt','schmitt'],['horkheimer','horkheimer'],['adorno','adorno'],['marcuse','marcuse'],['lukacs','lukacs'],['oakeshott','oakeshott'],['fanon','frantz-fanon'],['nozick','nozick-political'],['rawls','rawls'],['foucault','foucault'],
 ['confuci','confucius'],['daoismo','daoism'],['moismo','mohism'],['madhyamaka','madhyamaka'],['vedanta','shankara'],['kyoto','kyoto-school'],['judaica medieval','maimonides'],['racionalismo moderno|empirismo britanico','rationalism-empiricism'],['contratualismo','contractarianism'],['utilitarismo','utilitarianism-history'],['historicismo','history'],['frankfurt','critical-theory'],['pragmatismo','pragmatism'],['analitica','analysis'],['fenomenologia','phenomenology'],['existencialismo','existentialism'],['hermeneutica','hermeneutics'],['estruturalismo e desconstrucao','postmodernism'],['racionalismo critico','popper'],['kuhn','thomas-kuhn'],['etica das virtudes','ethics-virtue'],['tecnica e das midias','technology'],['positivismo juridico','legal-positivism'],['interpretativismo juridico','law-interpretivist'],['das capacidades','capability-approach'],['filosofias africanas','african-sage'],['filosofia e pedagogia','liberation'],['teorias da representacao','political-representation'],['democracia|poliarquia','democracy'],['republicanismo','republicanism'],['legismo chines','chinese-legalism'],['liberalismo politico','liberalism'],['soberania','sovereignty'],['federalismo','federalism'],['conservadorismo','conservatism'],['socialistas','socialism'],['colonial','colonialism'],['nacao','nationalism'],['acao coletiva','free-rider'],['realismo e neorrealismo','realism-intl-relations'],['feminista','feminism-political'],['ceticismo pirronico','skepticism-ancient'],['neoplatonismo','neoplatonism'],['epicurismo','epicurus'],['estoicismo','stoicism']
].map(([x,y])=>[new RegExp(x),'sep:'+y]);
function bestRef(subject,fallback){
 const found=topics.find(([re])=>re.test(norm(subject)));
 return found&&sources[found[1]]?found[1]:fallback;
}
const memory=new Map();
const ns='trilhas-estudo:v1:';
let blocked=false;
function read(key){
  if(memory.has(key))return memory.get(key);
  try{return localStorage.getItem(ns+key)}catch{blocked=true;return null}
}
function write(key,v){
  try{v===null?localStorage.removeItem(ns+key):localStorage.setItem(ns+key,v)}
  catch{blocked=true;memory.set(key,v)}
}
const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M3 5c4-1 6-1 9 1 3-2 5-2 9-1v14c-4-1-6-1-9 1-3-2-5-2-9-1zM12 6v14"/></svg>';
const searchIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/></svg>';
function mount(parent,mode,tracks,open=false){
 const host=document.createElement('div');
 host.className='trilhas-estudo';
 host.style.cssText='width:100%;min-width:0;grid-column:1/-1;display:block;margin:18px 0 28px;scroll-margin-top:105px';
 parent.after(host);
 const shadow=host.attachShadow({mode:'open'});
 const embedded=!!get('vestibular')&&!!get('guias');
 const direct=embedded&&['vest','idiomas'].includes(mode);
 const light=!!window.atlasDeLeituras||embedded||mode==='vest'||mode==='direito'||mode==='guias';
 const art={
  linguagens:'M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  matematica:'M4 3h16v18H4zM8 7h8M8 12h.5m3.5 0h.5m3.5 0h.5M8 16h.5m3.5 0h.5m3.5 0h.5',
  natureza:'M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15q2-2 5 0 3 2 5 0',
  humanas:'m2 8 10-5 10 5v1H2zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
  next:'m9 6 6 6-6 6', list:'M3 6h.1M8 6h13M3 12h.1M8 12h13M3 18h.1M8 18h13',
  expand:'M8 3H3v5m13-5h5v5m0 8v5h-5M3 16v5h5',shrink:'M3 8h5V3m8 0v5h5m-5 13v-5h5m-18 0h5v5',
  link:'M14 3h7v7M21 3 10 14m1-9H4v15h15v-7',practice:'M4 5h16v16H4ZM8 3v4m8-4v4M8 14l3 3 5-6',
  done:'m4 12 5 5L20 6',filter:'M4 5h16M7 12h10m-7 7h4'
 };
 const sym=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.7"><path d="'+art[k]+'"/></svg>';
 const areas=mode==='vest'?[...new Set(tracks.map(g=>g.group))]:[];
 const areaUI=areas.length>1?'<div class="areas" role="group" aria-label="Área de estudo">'+areas.map((title,i)=>{
  const n=tracks.filter(x=>x.group===title).reduce((sum,t)=>sum+t.items.length,0);
  return '<button type="button" data-area="'+i+'">'+sym(['linguagens','matematica','natureza','humanas'][i])+'<span>'+['Linguagens','Matemática','Natureza','Humanas'][i]+'<small>'+n+' tópicos</small></span></button>';
 }).join('')+'</div>':'';
 let pane='study',onlyOpen=false;
 function remember(){
  if(['vest','idiomas','guias'].includes(mode))write('visit',JSON.stringify({mode,id:cur.id,subject:cur.tr.name,time:Date.now()}));
 }
 let all=[],cur,filter='';
 const title={vest:'Trilhas de vestibular',idiomas:'Prática de idiomas',guias:'Prática por unidade',direito:'Percurso do semestre',ideias:'Percurso de autores',filosofia:'Trilhas de filosofia','ciencia-politica':'Trilhas de ciência política'}[mode];
 const label={vest:'Disciplina',idiomas:'Idioma',guias:'Guia',direito:'Semestre',ideias:'Período'}[mode]||'Grupo de escolas';
 const pathKey='last:'+mode;
 function prepare(){
  all=tracks.flatMap((tr,j)=>tr.items.map((it,i)=>{
   const key=mode+':'+(tr.file||tr.code||'')+':'+it.id;
   const search=norm([tr.name,tr.group,it.t,it.u,it.b,it.f,it.d,it.q,it.a,it.more?.join(' '),it.plan?.topics.join(' '),it.notes?.map(p=>p.name+' '+p.works.join(' ')+' '+p.tags.join(' ')).join(' '),sources[it.s]?.[0],sources[it.s2]?.[0],it.h?'Enem H'+it.h+' Fuvest Unicamp':''].join(' '));
   return {...it,i,j,key,search,tr};
  }));
 }
 prepare();
 if(!all.length){host.remove();return}
 const anchor=()=>all.find(x=>x.id===location.hash.slice(1)&&x.tr.file?.endsWith(here));
 cur=anchor()||all.find(x=>x.key===read(pathKey))||all[0];
 const done=o=>read('done:'+o.key)==='1';
 shadow.innerHTML='<link rel="stylesheet" href="'+new URL('trilhas.css?v=9',asset)+'"><section class="panel '+(light?'light ':'')+(direct?'direct ':'')+mode+'" aria-label="'+title+'"><div class="bar"><button id="toggle" aria-expanded="'+open+'" aria-controls="inside">'+icon+'<span><strong>'+title+'</strong><small id="summary"></small></span><span class="expand"></span></button></div><div id="inside" '+(open?'':'hidden')+'>'+areaUI+'<div id="coverage"></div><div class="grid"><div class="index"><div class="tools"><label class="select"><span>'+label+'</span><select id="track"></select></label><label class="query">'+searchIcon+'<input type="search" id="find" aria-label="Buscar tópico ou fonte" placeholder="Buscar tópico ou fonte"></label></div><button class="reveal" aria-expanded="false" aria-controls="contents" id="show">'+sym('list')+'<span>Ver tópicos</span>'+sym('next')+'</button><div id="contents"><div class="indexHead"><b id="tot"></b><span id="count"></span></div><div class="line"><i></i></div><button type="button" id="pending" aria-pressed="false">'+sym('filter')+'Só pendentes</button><div id="rows" role="group" aria-label="Tópicos em sequência"></div></div></div><article tabindex="-1" id="detail"></article></div><div class="foot"><span id="save"></span><span id="msg" aria-live="polite"></span></div></div></section>';
 const $=id=>shadow.getElementById(id);
 const fit=()=>{$('find').placeholder=mode==='vest'&&host.clientWidth>350?'Buscar em todas as disciplinas':'Buscar tópico ou fonte'};
 const showTopics=on=>{
  $('show').setAttribute('aria-expanded',String(on));
  $('show').querySelector('span').textContent=on?'Ocultar tópicos':'Ver tópicos';
  if(on)list();
 };
 $('show').onclick=()=>showTopics($('show').getAttribute('aria-expanded')!=='true');
 $('pending').onclick=()=>{onlyOpen=!onlyOpen;list()};
 if(embedded)document.addEventListener('portal:topic',({detail})=>{
  if(detail?.mode!==mode)return;
  const row=all.find(x=>x.tr.name===detail.subject&&x.id===detail.id);
  if(!row)return;
  onlyOpen=false;expand(true);go(row);
  requestAnimationFrame(()=>{if(host.clientWidth)detailFocus()});
 });
 function detailFocus(){
  detail.focus({preventScroll:true});
  if(host.clientWidth<=740||detail.getBoundingClientRect().top<0)detail.scrollIntoView({block:'start'});
 }
 if(areas.length>1)shadow.querySelector('.areas').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const group=areas[Number(b.dataset.area)];
  const selection=all.filter(o=>o.tr.group===group);
  const trackKey=read('area:'+group);
  go(selection.find(o=>o.key===trackKey)||selection[0],false,true);
 };
 if(embedded)window.addEventListener('hashchange',()=>{if(!panel.hidden)requestAnimationFrame(list)});
 new ResizeObserver(fit).observe(host);
 const toggle=$('toggle'),panel=$('inside'),rows=$('rows'),detail=$('detail');
 function options(){
  $('track').replaceChildren();
  const batches=new Map();
  tracks.forEach((t,j)=>{
   const op=new Option(t.name,String(j));
   if(mode==='vest'&&tracks.length>4){
    if(!batches.has(t.group)){const a=document.createElement('optgroup');a.label=t.group;$('track').append(a);batches.set(t.group,a)}
    batches.get(t.group).append(op);
   }else $('track').append(op);
  });
 }
 options();
 function coverage(){
  if(mode!=='vest')return;
  const area=cur.tr.group, section=all.filter(o=>o.tr.group===area);
  const questions=section.reduce((n,o)=>n+(o.more?2:1),0);
  const skills=new Map();
  for(const o of section)if(o.h){
   if(!skills.has(o.h))skills.set(o.h,[]);
   skills.get(o.h).push(o);
  }
  const entries=[...skills.entries()].sort(([a],[b])=>a-b);
  const reached=entries.filter(([,v])=>v.some(done)).length;
  const details=$('coverage').querySelector('details');
  const keep=details?.open&&details.dataset.area===area;
  $('coverage').innerHTML='<details data-area="'+esc(area)+'" '+(keep?'open':'')+'><summary><strong>Matriz do Enem · '+esc(area)+'</strong><span>'+section.length+' tópicos · '+questions+' questões · '+skills.size+' habilidades associadas</span></summary>'+
   '<p>Escolha uma habilidade para filtrar as atividades desta área. A associação é uma sugestão de estudo. Uma atividade não esgota a habilidade.</p>'+
   '<div class="skills">'+entries.map(([h,items])=>'<button data-skill="'+h+'" aria-pressed="'+(norm(filter)==='h'+h)+'" title="'+esc(items.map(x=>x.t).join(' · '))+'">H'+h+(items.some(done)?'<small aria-label="uma atividade feita">✓</small>':'')+'</button>').join('')+'</div>'+
   '<p>'+reached+' de '+skills.size+' habilidades com ao menos uma etapa concluída. '+ref('m',entries[0]?.[1][0].pg,'Ler a matriz oficial')+'</p></details>';
 }
 $('coverage').onclick=ev=>{
  const el=ev.target.closest('button[data-skill]');
  if(!el)return;
  filter=el.getAttribute('aria-pressed')==='true'?'':'H'+el.dataset.skill;
  $('find').value=filter;
  list();
  $('coverage').querySelector('details').open=false;
  showTopics(true);const first=rows.querySelector('[data-index]');
  if(first){first.focus({preventScroll:true});rows.scrollTop=0}
  if(shadow.querySelector('.grid').clientWidth<700)rows.scrollIntoView({block:'center'});
 };
 function list(){
  coverage();
  const chosen=all.filter(o=>o.tr===cur.tr);
  const count=chosen.filter(done).length;
  const query=norm(filter).split(' ').filter(Boolean);
  const skill=mode==='vest'&&norm(filter).match(/^(?:enem *)?h *(\d{1,2})$/);
  const matches=skill?all.filter(o=>o.tr.group===cur.tr.group&&o.h>0&&o.h===Number(skill[1])):query.length?all.filter(o=>query.every(a=>o.search.includes(a))).sort((x,y)=>Number(norm(y.t).includes(norm(filter)))-Number(norm(x.t).includes(norm(filter)))):chosen;
  const shown=onlyOpen?matches.filter(o=>!done(o)):matches;
  $('pending').setAttribute('aria-pressed',String(onlyOpen));
  shadow.querySelectorAll('.areas [data-area]').forEach(el=>el.setAttribute('aria-pressed',String(areas[el.dataset.area]===cur.tr.group)));
  $('summary').textContent=cur.tr.name+' · '+(cur.i+1)+' de '+chosen.length+' · '+cur.t;
  $('tot').textContent=skill?'H'+skill[1]+' · '+cur.tr.group:query.length?'Resultados':cur.tr.name;
  $('count').textContent=query.length?String(shown.length):count+' de '+chosen.length;
  $('track').value=cur.j;
  shadow.querySelector('.line i').style.width=(count/chosen.length*100)+'%';
  rows.innerHTML=shown.map(o=>'<button data-index="'+all.indexOf(o)+'" aria-current="'+(o===cur?'step':'false')+'"><span class="num">'+(done(o)?'<span aria-label="Concluído">'+sym('done')+'</span>':String(o.i+1).padStart(2,'0'))+'</span><span>'+esc(o.t)+'<small>'+esc(query.length?o.tr.name:o.u)+'</small></span></button>').join('')||'<p>'+(onlyOpen&&matches.length?'Nenhuma etapa pendente.':'Nenhum tópico encontrado.')+' <button id="reset">Limpar filtros</button></p>';
  if(!query.length){
   const b=rows.querySelector('[aria-current=step]');
   if(b)rows.scrollTop=b.offsetTop-rows.clientHeight/3;
  }else rows.scrollTop=0;
  $('save').textContent=blocked?'O navegador bloqueou o armazenamento. As etapas ficam só nesta sessão.':'Progresso da trilha salvo neste navegador.';
 }
 function action(o){
  if(o.open)return '<button id="visit">'+esc(o.caption)+'</button>';
  if(!o.tr.file)return '';
  const same=o.tr.file.endsWith(here);
  return '<a href="'+esc(address(o.tr.file,o.id))+'" '+(same?'':'target="_blank" rel="noopener noreferrer"')+'>'+(o.partial?'Ver trecho disponível':mode==='vest'?'Abrir no material':'Abrir unidade')+'</a>';
 }
 function material(o){
  let h='<div class="shelf"><b>Material de estudo</b>'+ref(o.s)+(o.s2?' '+ref(o.s2):'');
  if(o.b&&!o.notes)h+='<p>'+esc(o.b)+'</p><small>'+esc(o.f)+'</small>';
  if(mode==='vest'){
   if(o.tr.name==='Língua estrangeira'&&o.s!=='esp')h+=ref('esp');
   if(o.tr.name==='Literatura')h+=ext('https://atlas-de-literatura-lm.workspace-de-3109.chatgpt.site/?mapa=realismo','Mapa de Literatura · privado');
   h+='<details><summary>Programas e provas</summary><p>A correspondência entre tópico e habilidade é uma sugestão de estudo. Consulte o enunciado e as regras da edição escolhida.</p>'+(o.h?ref('m',o.pg,'Enem · '+o.tr.group+' · H'+o.h):o.h===0?ref('red'):'')+ref('fuv',o.fu,'Fuvest 2027 · programa da área')+ref('enp')+ref('uc')+'</details>';
  }
  const courseId=['filosofia','ciencia-politica'].includes(mode)?'atlas-'+mode:mode==='ideias'?'atlas-ideias':mode==='vest'?'vest'+groups.vest.indexOf(o.tr):mode==='idiomas'?'idioma'+groups.idiomas.indexOf(o.tr):mode==='guias'?window.planosUFRGS?.porGuia?.[o.tr.file.split('/').pop()]?.code:mode==='direito'&&o.u.startsWith('DIR')?o.u:'';
  if(courseId){
   const dest=new URL('https://portal-estudos-biblioteca-caar-lfm.workspace-de-3109.chatgpt.site/materiais');
   dest.searchParams.set('curso',courseId);
   if(mode!=='direito')dest.searchParams.set('topico',o.id);
   h+=ext(dest.href,'Vídeos e documentos · Acervo privado');
  }
  if(o.planGuide&&o.s!==o.planGuide)h+=ref(o.planGuide);
  if(o.plan?.url)h+=ext(o.plan.url,'UFRGS · Súmula da disciplina');
  if(o.plan?.plan)h+=ext(o.plan.plan,'UFRGS · Plano de ensino do período');
  if(o.plan?.file)h+=ext(address(o.plan.file),'Estudar as unidades do guia');
  let term=((mode==='direito'?'':o.u)+' '+o.t).replace(/Unidade do guia|Prática de idiomas/gi,'').trim();
  if(o.tr.name==='Inglês'||o.tr.name==='Espanhol')term=o.tr.name+' '+o.t;
  const domain=new URL(sources[o.s][1]).hostname.replace(/^www\./,'');
  let more=[[domain,domain],['scielo.br','SciELO']];
  if(mode==='vest')more.push(['fuvest.br','Fuvest'],['comvest.unicamp.br','Unicamp'],['ufrgs.br/coperse','UFRGS'],['gov.br/inep','Inep']);
  if(mode==='direito'||mode==='guias')more.push(['lume.ufrgs.br','UFRGS · Lume'],['stj.jus.br','STJ']);
  h+='<details><summary>Pesquisar este tópico</summary><small>Buscar no Google apenas no domínio escolhido. Os resultados externos precisam ser avaliados.</small><div class="links">'+more.map(([site,name])=>ext('https://www.google.com/search?q='+encodeURIComponent('site:'+site+' '+term),name)).join('')+'</div></details></div>';
  return h;
 }
 function syllabus(o){
  const p=o.plan;
  if(p)return '<div class="syllabus"><b>Sequência sugerida</b><ol>'+p.topics.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol></div>';
  if(!o.notes)return '';
  return '<div class="syllabus"><b>Leituras em sequência</b>'+o.notes.map((x,i)=>'<details><summary>'+esc((i+1)+'. '+x.name+' · '+x.works[0])+'</summary><p>'+esc(x.guide)+'</p><small>'+esc(x.question)+'</small></details>').join('')+'</div>';
 }
 let studyMode='roteiro',pendingTasks=false;
 function controls(){
  if(!practiceUI)return;
  const nav=practiceUI.switcher(detail,studyMode,k=>{
   if(k===studyMode)return;
   studyMode=k;pane='study';showTopics(false);$('msg').textContent='';
   render();
   detail.querySelector('[data-study="'+k+'"]').focus({preventScroll:true});
   if(detail.getBoundingClientRect().top<60)detail.scrollIntoView({block:'start'});
  },'Estudar '+cur.tr.name);
  detail.prepend(nav);
 }
 function taskLink(row,title){
  const b=document.createElement('button');b.type='button';b.textContent=title;
  b.onclick=()=>go(row,true);return b;
 }
 function practicePane(){
  detail.replaceChildren();controls();
  const chosen=all.filter(o=>o.tr===cur.tr);
  const course=mode==='guias'&&practiceUI.models.get(cur.tr.file.slice(6));
  if(studyMode==='simulado'){
   if(course){
    practiceUI.practice(detail,course.bank,'guia:'+cur.tr.file.slice(6),b=>{
     const link=document.createElement('a');link.href=address(cur.tr.file,b.id);
     link.textContent='Retomar · '+course.p.sections[b.id][0]+' →';return link;
    },cur.tr.name);
   }else{
    const bank=[],seen=new Set();
    for(const row of chosen){
     const add=(q,a)=>{
      const id=row.id,normalized=norm(q);
      if(!normalized||seen.has(normalized))return;
      seen.add(normalized);
      const hint=row.notes?.[0]?.guide||row.d||row.plan?.topics?.join(' · ')||'Retome o tópico e confira as fontes indicadas.';
      bank.push({number:bank.length+1,id,q,a:a||hint,hint:!a,row});
     };
     add(row.q,row.a);
     if(row.more)add(...row.more);
    }
    const scope=[mode,cur.tr.code||cur.tr.file||'',cur.tr.name].join(':');
    practiceUI.practice(detail,bank,scope,b=>taskLink(b.row,'Retomar · '+b.row.t+' →'),cur.tr.name);
   }
   return;
  }
  const heading=document.createElement('h3');
  heading.textContent=cur.tr.name;
  const bar=document.createElement('div'),filter=document.createElement('button'),counter=document.createElement('span');
  const ul=document.createElement('ul');
  counter.setAttribute('role','status');filter.type='button';filter.textContent='Só pendentes';
  ul.className='study-tasks';bar.className='study-filter';bar.append(counter,filter);
  detail.append(heading);
  if(course){
   const more=document.createElement('a');more.href=address(cur.tr.file,course.ids.checklist);
   more.textContent='Abrir o checklist de habilidades do guia →';more.className='guide-tasks';detail.append(more);
  }
  detail.append(bar,ul);
  function refreshTasks(){
   const n=chosen.filter(done).length;
   counter.textContent=n===chosen.length?'Trilha concluída':n+' de '+chosen.length+' etapas concluídas';
   filter.setAttribute('aria-pressed',String(pendingTasks));
   for(const [i,item] of Array.from(ul.children).entries())item.hidden=pendingTasks&&done(chosen[i]);
  }
  filter.onclick=()=>{pendingTasks=!pendingTasks;refreshTasks()};
  for(const row of chosen){
   const item=document.createElement('li'),label=document.createElement('label'),box=document.createElement('input'),text=document.createElement('span');
   text.textContent=row.t;box.type='checkbox';box.checked=done(row);
   box.onchange=()=>{
    write('done:'+row.key,box.checked?'1':'0');list();refreshTasks();
    if(item.hidden)(ul.querySelector('li:not([hidden]) input')||filter).focus();
   };
   const link=taskLink(row,'Abrir');link.setAttribute('aria-label','Abrir · '+row.t);
   label.append(box,text);item.append(label,link);ul.append(item);
  }
  refreshTasks();
 }
 function render(){
  list();
  if(studyMode!=='roteiro'&&practiceUI){practicePane();return}
  const n=all.indexOf(cur),next=all[n+1],prev=all[n-1],finished=done(cur);
  const compact=shadow.querySelector('.grid').classList.contains('reading');
  detail.innerHTML='<div class="lessonbar"><div class="meta">Etapa '+(cur.i+1)+' de '+cur.tr.items.length+' · '+esc(cur.u)+(mode==='vest'?(cur.h?' · Enem H'+cur.h:cur.h===0?' · Redação':' · Aprofundamento'):'')+'</div><button id="reading" aria-pressed="'+compact+'" title="'+(compact?'Mostrar lista de tópicos':'Modo leitura')+'" aria-label="'+(compact?'Mostrar lista de tópicos':'Modo leitura')+'">'+sym(compact?'shrink':'expand')+'</button></div><h3>'+esc(cur.t)+'</h3>'+
  '<div class="pages" role="group" aria-label="Seções do tópico"><button data-page="study" aria-controls="study" aria-pressed="'+(pane==='study')+'">Aula e prática</button><button data-page="sources" aria-controls="sources" aria-pressed="'+(pane==='sources')+'">Fontes e materiais</button></div>'+
  '<div id="study" '+(pane==='study'?'':'hidden')+'>'+
  (cur.d?'<p>'+esc(cur.d)+'</p>':'')+
  syllabus(cur)+
  (cur.partial?'<small class="notice">O guia original está incompleto. Esta explicação e a resposta sugerida são material de apoio.</small>':'')+
  '<div class="practice"><b>'+sym('practice')+'Pratique</b><p>'+esc(cur.q)+'</p>'+
  (cur.a?'<details class="answer"><summary>'+(mode==='vest'?'Ver resposta comentada':'Ver exemplo de resposta')+'</summary><p>'+esc(cur.a)+'</p></details>':'')+
  (cur.more?'<details class="answer" style="margin-top:10px"><summary>Questão de aprofundamento</summary><p>'+esc(cur.more[0])+'</p><details><summary>Ver resolução da segunda questão</summary><p>'+esc(cur.more[1])+'</p></details></details>':'')+
  (cur.plan?.exercise&&cur.plan.exercise!==cur.q?'<details class="answer"><summary>Atividade de aprofundamento</summary><p>'+esc(cur.plan.exercise)+'</p></details>':'')+
  '</div></div><div id="sources" '+(pane==='sources'?'':'hidden')+'>'+material(cur)+'</div><div class="open">'+action(cur)+'</div>'+
  '<div class="actions"><button class="done" aria-pressed="'+finished+'" data-action="mark">'+(finished?'✓ Concluída · desfazer':'Concluir etapa')+'</button>'+
  '<button data-action="prev" '+(prev?'':'disabled')+'>Anterior</button><button data-action="next" '+(next?'':'disabled')+'>Próxima</button></div>'+
  (next?'<div class="after">A seguir · '+esc(next.tr!==cur.tr?next.tr.name+' / '+next.t:next.t)+'</div>':'<div class="after">Última etapa deste percurso</div>')+
  '<button data-action="list" class="back">Voltar aos tópicos</button>';
  controls();
 }
 function go(row,focus=false,keep=false){
  if(!row)return;
  if(!keep)studyMode='roteiro';
  cur=row;pane='study';filter='';showTopics(false);remember();
  if(areas.length)write('area:'+cur.tr.group,cur.key);
  $('find').value='';write(pathKey,cur.key);$('msg').textContent='';render();
  if(focus)detailFocus();
 }
 function expand(on){
  panel.hidden=!on;toggle.setAttribute('aria-expanded',String(on));
  if(on)list();
 }
 toggle.onclick=()=>expand(panel.hidden);
 $('find').oninput=()=>{filter=$('find').value;showTopics(true)};
 $('find').onkeydown=ev=>{if(ev.key==='Enter')rows.querySelector('[data-index]')?.click()};
 $('track').onchange=()=>{
  onlyOpen=false;
  const subset=all.filter(o=>o.j===Number($('track').value));
  go(subset.find(o=>!done(o))||subset[0],false,true);
 };
 rows.onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.id==='reset'){onlyOpen=false;filter='';$('find').value='';list();$('find').focus();return}
  go(all[Number(b.dataset.index)],true);
 };
 detail.onclick=ev=>{
  const el=ev.target.closest('button');if(!el)return;
  if(el.dataset.page){
   pane=el.dataset.page;
   detail.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
   $('study').hidden=pane!=='study';$('sources').hidden=pane!=='sources';remember();return;
  }
  if(el.id==='reading'){
   const on=shadow.querySelector('.grid').classList.toggle('reading');
   el.innerHTML=sym(on?'shrink':'expand');el.setAttribute('aria-pressed',String(on));
   el.title=on?'Mostrar lista de tópicos':'Modo leitura';el.setAttribute('aria-label',el.title);list();return;
  }
  if(el.id==='visit'){cur.open();return}
  const act=el.dataset.action;
  if(act==='prev'||act==='next'){go(all[all.indexOf(cur)+(act==='prev'?-1:1)],true);return}
  if(act==='list'){showTopics(true);host.scrollIntoView({block:'start'});rows.querySelector('[aria-current=step]')?.focus({preventScroll:true});return}
  if(act==='mark'){
   const val=!done(cur);remember();
   write('done:'+cur.key,val?'1':'0');write(pathKey,cur.key);
   el.setAttribute('aria-pressed',String(val));el.textContent=val?'✓ Concluída · desfazer':'Concluir etapa';
   list();$('msg').textContent=val?'Etapa concluída.':'Conclusão desfeita.';
  }
 };
 window.addEventListener('storage',e=>{if(e.key?.startsWith(ns+'done:'))render()});
 window.addEventListener('hashchange',()=>{const link=anchor();if(link)go(link)});
 render();
 shadow.querySelector('link').addEventListener('load',()=>{if(!panel.hidden&&!filter)list()});
 const focusId=id=>{expand(true);go(all.find(o=>o.id===id));host.scrollIntoView({block:'start'});toggle.focus({preventScroll:true})};
 return {focusId,refresh(next,first){tracks=next;prepare();options();go(all.find(x=>x.id===first)||all[0])}};
}
function see(el){el?.scrollIntoView({block:'start'});if(el){el.tabIndex=-1;el.focus({preventScroll:true})}}
function extraUnits(){
 const index=window.PORTAL_SEARCH_INDEX||[];
 const main=document.querySelector('main');
 for(const x of index.filter(x=>x.file===here&&x.anchor&&!get(x.anchor))){
  const section=document.createElement('section');section.id=x.anchor;
  section.innerHTML='<h2>'+esc(x.section)+'</h2><p><b>Resumo parcial do índice</b></p><p>'+esc(x.text)+'</p>';
  main.append(section);
 }
 const target=get(location.hash.slice(1));
 if(target)requestAnimationFrame(()=>see(target));
}
function hook(el,fn){
 const b=document.createElement('button');b.type='button';b.textContent='Ver na trilha';
 b.style.cssText='display:inline-flex;align-items:center;min-height:44px;padding:6px 10px;margin:5px 0;background:transparent;border:1px solid currentColor;border-radius:9px;font:600 14px/1.35 system-ui;color:inherit;cursor:pointer';
 b.onclick=fn;el.after(b);
}
function searchSteps(q){
 const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const phrase=normalize(q), terms=phrase.split(/\s+/);
 const study=window.trilhasDeEstudo;
 if(!study)return [];
 const results=[];
 for(const tr of [...study.groups.vest,...study.groups.guias]){
  for(const it of tr.items){
   const title=normalize(it.t);
   const key=normalize([tr.name,it.t,it.u,it.d,it.q,it.b,study.sources[it.s]?.[0]].join(' '));
   if(!terms.every(t=>key.includes(t)))continue;
   results.push({rank:title===phrase?3:title.includes(phrase)?2:terms.every(t=>title.includes(t))?1:0,href:tr.file+'#'+encodeURIComponent(it.id),guide_title:tr.name,section_title:it.t,snippet:it.d,source_type:'step'});
  }
 }
 return results.sort((a,b)=>b.rank-a.rank);
}
function combineSteps(q,rows){
 const topics=searchSteps(q), prim=topics.filter(x=>x.rank>0);
 const known=new Set(topics.map(t=>t.href));
 const other=rows.filter(t=>!known.has(t.href||('guias/'+t.guide_file+'#'+t.section_id)));
 return [...prim.slice(0,8),...other.slice(0,6),...prim.slice(8),...topics.filter(x=>!x.rank),...other.slice(6)].slice(0,14);
}
function extendPortal(){
 const input=get('search');
 if(input&&typeof window.paintSearch==='function'){
  const fit=()=>input.placeholder=innerWidth<=580?'Buscar no portal':'Buscar tópicos, guias, aulas e links…';
  fit();window.addEventListener('resize',fit);
  const renderResults=window.paintSearch;
  window.paintSearch=(rows,q,meta)=>{
   const merged=combineSteps(q,rows);
   renderResults(merged,q,meta);
   // A classificação do índice geral não mede a pertinência dos tópicos agregados.
   const status=get('searchResults')?.querySelector('.search-meta');
   if(status){
    status.setAttribute('role','status');
    status.textContent=merged.length===1?'1 resultado':merged.length+' resultados'+(merged.length===14?' em destaque':'');
   }
   get('searchResults')?.querySelectorAll('.search-result .source-badge').forEach((badge,i)=>{
    if(merged[i]?.source_type!=='step')return;
    badge.textContent='Tópico';
    const result=merged[i],link=badge.closest('a');
    const [file,anchor]=result.href.split('#');
    if(!groups.vest.some(t=>t.file===file))return;
    link.addEventListener('click',ev=>{
     if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||ev.button!==0)return;
     ev.preventDefault();
     input.value='';input.dispatchEvent(new Event('input'));
     if(location.hash!=='#vestibular')location.hash='vestibular';
     document.dispatchEvent(new CustomEvent('portal:topic',{detail:{mode:'vest',id:decodeURIComponent(anchor),subject:result.guide_title}}));
    });
   });
  };
 }
 for(const card of get('vestibular').querySelectorAll('.topic-card')){
  const tr=groups.vest.find(x=>x.name===card.querySelector('summary strong')?.textContent);
  if(!tr)continue;
  card.querySelector('summary small').textContent=tr.items.length+' tópicos';
  for(const el of card.querySelectorAll('h4,ul'))el.remove();
  let previous='',ul;
  for(const x of tr.items){
   if(x.u!==previous){
    const h=document.createElement('h4');
    h.textContent=x.u;
    ul=document.createElement('ul');
    card.append(h,ul);
    previous=x.u;
   }
   const li=document.createElement('li'),a=document.createElement('a');
   a.href=address(tr.file,x.id);
   a.textContent=x.t;
   li.append(a);ul.append(li);
  }
 }
}
if(get('vestibular')&&get('guias')){
 extendPortal();
 for(const [where,mode,open] of [['vestibular','vest',true],['guias','guias',false],['linguas','idiomas',true]]){
  mount((mode==='guias'&&get('trilhasGuias'))||get(where).querySelector('.section-head'),mode,groups[mode],open);
 }
}else if(groups.vest.some(x=>x.file.endsWith('/'+here))){
 const ctx=mount(document.querySelector('main header'),'vest',groups.vest.filter(g=>g.file.endsWith('/'+here)),!location.hash);
 for(const t of document.querySelectorAll('h4[id]'))hook(t,()=>ctx.focusId(t.id));
}else if(groups.guias.some(x=>x.file.endsWith('/'+here)) && !new URLSearchParams(location.search).has('original')){
 location.replace(address('guias/'+here,location.hash.slice(1)));
}else if(groups.guias.some(x=>x.file.endsWith('/'+here))){
 extraUnits();
 const track=groups.guias.filter(g=>g.file.endsWith('/'+here));
 const ctx=mount(document.querySelector('header'),'guias',track,!location.hash);
 for(const r of track[0].items){const h=get(r.id)?.querySelector('h2');if(h)hook(h,()=>ctx.focusId(r.id))}
}else if(here==='curriculo-direito.html'){
 const groupsByVersion=[...document.querySelectorAll('[data-version]')].map(v=>[...v.querySelectorAll('details[data-semestre]')].map(stage=>{
  const term=stage.dataset.semestre;
  return {name:term+'º semestre',group:'Direito',code:v.dataset.version+'-'+term,items:[...stage.querySelectorAll('article')].map(card=>{
   const t=card.querySelector('h3').textContent;
   const code=card.querySelector('small').textContent.split(' · ')[0];
   const id=v.dataset.version+'-'+(code==='Atividade curricular'?t:code);
   const [s,d,q]=data.law[id]||['dir','Consulte o plano da disciplina.','Registre o objetivo e as fontes da disciplina.'];
   return {id,t,u:code,s,d,q,plan:data.planos?.[id],caption:'Localizar na grade',open:()=>{
    get('query').value='';get('query').dispatchEvent(new Event('input'));
    if(get('semestre').value&&get('semestre').value!==term){get('semestre').value=term;get('semestre').dispatchEvent(new Event('change'))}
    stage.open=true;see(card);
   }};
  })};
 }));
 const selected=()=>groupsByVersion[get('versao').selectedIndex];
 const api=mount(document.querySelector('nav'),'direito',selected());
 function sync(){api.refresh(selected(),selected().find(g=>g.name.startsWith(get('semestre').value+'º'))?.items[0].id)}
 get('versao').addEventListener('change',sync);get('semestre').addEventListener('change',sync);
 if(practiceUI?.models.size===6&&window.portalGuias){
  const ui=await import(new URL('grade-direito.js?v=12',asset).href);
  ui.mountLaw({groups:groupsByVersion,api,study:practiceUI,sources,read,write,blocked:()=>blocked,address});
 }else if(get('semestre').value)sync();
}else if(window.atlasDeLeituras){
 const atlas=window.atlasDeLeituras;
 atlas.sources.forEach((x,i)=>sources['s'+i]=[x.title,x.url]);
 const byId=new Map(atlas.people.map(p=>[p.id,p]));
 const tracks=[];
 for(const school of atlas.schools){
  let t=tracks.find(t=>t.name===school.family);
  if(!t)tracks.push(t={name:school.family,items:[]});
  for(const topic of school.topics){
   const a=topic.authors.map(id=>byId.get(id)).filter(Boolean),first=a[0];
   const ids=topic.authors.join(' '),term=norm(school.name+' '+topic.name);
   let s=atlas.id==='filosofia'?'sep':'books';
   if(atlas.id==='filosofia'){
    const special=[['platao','s1'],['aristoteles','s2'],['kyoto','s3'],['averrois','s5'],['estoic','s6'],['positivismo juridico','s7'],['dworkin','s8']].find(([q])=>(term+' '+ids).includes(q));
    if(special)s=special[1];
   }else{
    const special=[['presidencialismo de coalizao','s2'],['eleitor','s3'],['arretche','s5'],['institucionalismo','s6'],['pensamento politico brasileiro','s7'],['prebisch','s8'],['hobbes','yale'],['maquiavel','yale']].find(([q])=>(term+' '+ids).includes(q));
    if(special)s=special[1];
   }
   const specific=bestRef(school.name,bestRef(first.name,s));
   if(s==='sep'||s==='books')s=specific;
   if(atlas.id==='ciencia-politica'&&school.family.includes('no Brasil')&&s==='books')s='s7';
   t.items.push({id:school.id+'-'+norm(topic.name).replaceAll(' ','-'),u:school.name,t:topic.name,d:school.focus,
    notes:a,b:a.map(p=>p.name).join(' · '),f:first?.works[0],s,s2:s!==specific&&specific.startsWith('sep:')?specific:null,q:first.question+' '+(a.length>1?'Compare a posição de '+first.name+' com a de '+a[1].name+' sobre o problema do tópico. Indique uma passagem de cada obra.':'Relacione o argumento a uma passagem da obra e formule uma objeção.'),
    caption:'Abrir autores e obras',open:()=>{
     get('search').value='';get('period').value='';get('school').value=school.id;get('school').dispatchEvent(new Event('change'));
     get('field').value=topic.name;get('field').dispatchEvent(new Event('change'));see(get('catalogo'));
    }});
  }
 }
 mount(document.querySelector('nav.tabs'),atlas.id,tracks);
}else if(here==='atlas-das-ideias.html'&&typeof A!=='undefined'){
 const periods=['Antiguidade','Medieval','Moderna','Seculo XIX','Seculo XX','Contemporanea'];
 const refs={Antiguidade:'plat',Medieval:'phil',Moderna:'yale','Seculo XIX':'sep','Seculo XX':'books',Contemporanea:'sep'};
 const tr=periods.map(p=>({name:eraLabel[p],items:A.filter(a=>a.era===p).sort((a,b)=>a.born-b.born).map(a=>({
   id:norm(a.name),t:a.name,u:a.trad,d:a.desc,b:a.works.join(' · '),f:eraLabel[p],
   s:bestRef(a.name,({'Karl Marx':'marx','Max Weber':'soc','Jean-Jacques Rousseau':'rus','Michel Foucault':'pho'})[a.name]||refs[p]),
   q:'Leia um trecho de '+a.works[0]+'. Identifique uma tese, a razão que a sustenta e uma possível objeção. Compare com um autor relacionado no mapa.',
   caption:'Abrir perfil no mapa',open:()=>{selectAuthor(a);see(get('detailPanel'))}
 }))})).filter(t=>t.items.length);
 mount(document.querySelector('.nav'),'ideias',tr);
}
})();
