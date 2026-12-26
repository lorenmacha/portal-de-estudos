/* Interface do Portal de Estudos. Preserva as rotas e os dados dos guias. */
(()=>{
'use strict';
const el=(selector,ctx=document)=>ctx.querySelector(selector);
const root=document.documentElement, main=el('main.content'), header=el('.portal-head'), bar=el('.topbar'), home=el('#inicio');
if(!home||!header||!bar)return;
const glyphs={
 house:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z',
 star:'m12 2 3 6.3 7 .9-5 5 1.2 6.8-6.2-3.3L5.8 21 7 14.2l-5-5 7-.9Z',
 books:'M3 4h4v16H3zM9 4h4v16H9zM15 5l3-.7 3.6 15-3.3.7zM3 8h4M9 16h4',
 cap:'m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
 clock:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM10 2h4M12 2v3m0 9 3-4M18 8l2-2',
 circle:'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5M12 8v4l3 2',
 book:'M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 court:'m2 8 10-5 10 5v1H2zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 scroll:'M17 19V5a2 2 0 1 1 4 0v3h-4M19 3H7a3 3 0 0 0-3 3v11m0 0H2v1a3 3 0 0 0 3 3h10a2 2 0 0 0 2-2v-2H4M8 8h5m-5 4h4',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20',
 translate:'M2 5h12m-6-3v3m4 0q-1 8-9 12M5 9q1.5 3 5 6m2 6 4.5-11L21 21m-7-4h5',
 folder:'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 next:'m9 6 6 6-6 6',arrow:'M4 12h16m-6-6 6 6-6 6',out:'M6 18 18 6M7 6h11v11',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M18 6 6 18',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20',
 moon:'M21 13a9 9 0 0 1-10-10A9.5 9.5 0 1 0 21 13Z',
 calendar:'M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3-3v6m10-6v6M3 10h18M8 14h1m3 0h1m3 0h.1M8 17h1m3 0h1',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 scale:'M12 3v17m-5 1h10M3 7l9-2 9 2M5 7l-3 8q3 3 6 0L5 7m14 0-3 8q3 3 6 0l-3-8M2 15h6m8 0h6',
 user:'M15 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM4.5 20c0-7 14-7 14 0M17 5c4 0 4 6 0 6m1 3q4 1 4 5M6 5c-4 0-4 6 0 6m-1 3q-4 1-4 5',
 trend:'M3 3v17h18M7 14l4-5 4 3 6-7m-5 0h5v5',
 pen:'M4 20l3-10 10-6 3 3-6 10-10 3Zm0 0 6-6M14 6l4 4M12 12a1.3 1.3 0 1 1-2.6 0 1.3 1.3 0 1 1 2.6 0Z',
 shield:'M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3Zm-3 9 2 2 4-4',
 panel:'M3 4h18v16H3zM9 4v16M6 8v.2M6 12v.2',
 graph:'M3 20h18M5 16v-4m7 4V4m7 12V8',
 check:'M4 5h16v16H4ZM8 3v4m8-4v4M8 14l3 3 5-6',
 lamp:'M12 2a7 7 0 0 0-5 12q2 2 2 3h6q0-1 2-3a7 7 0 0 0-5-12M9 21h6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
};
const svg=k=>'<svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[k]+'"/></svg>';
const logo='<svg width="39" height="39" aria-hidden="true" viewBox="0 0 40 40"><path fill="currentColor" d="M3 10q8 0 15 6v18Q12 28 3 28zm34 0q-8 0-15 6v18q6-6 15-6z"/><path fill="var(--bronze)" d="M20 1q-7 7 0 13 7-6 0-13M9 4q0 7 8 8-1-7-8-8m22 0q0 7-8 8 1-7 8-8"/></svg>';
const navs=[...document.querySelectorAll('.portal-sub a')];
const nav=(id,label,ico)=>{
 const a=navs.find(a=>a.hash==='#'+id)?.cloneNode(false)||document.createElement('a');
 a.href='#'+id;a.removeAttribute('aria-current');a.innerHTML=svg(ico)+'<span>'+label+'</span>';return a.outerHTML;
};
const sub=(ico,title,links)=>'<details class="navset"><summary>'+svg(ico)+'<span>'+title+'</span>'+svg('next')+'</summary><div>'+links+'</div></details>';
const original=(group)=>[...el('[data-group="'+group+'"]').children].map(x=>{const a=x.cloneNode(true);a.removeAttribute('aria-current');return a.outerHTML}).join('');
const atlas=navs.filter(a=>a.textContent.includes('Atlas')).map(a=>a.cloneNode(true).outerHTML).join('')+'<a href="atlas-filosofia.html">Filosofia</a><a href="atlas-ciencia-politica.html">Ciência Política</a>';
header.id='studyNav';
header.innerHTML='<div class="rail-top"><a class="mark" href="#inicio">'+logo+'<span>Portal de Estudos</span></a><button id="closeNav" aria-label="Fechar menu">'+svg('close')+'</button></div>'+
 '<nav class="rail" aria-label="Navegação principal"><div class="navgroup">'+nav('inicio','Visão geral','house')+nav('atalhos','Favoritos e recentes','star')+'</div>'+
 '<div class="navgroup"><h2>Estudos</h2>'+nav('guias','Disciplinas','books')+nav('curso-direito','Direito · UFRGS','court')+nav('vestibular','Vestibular','cap')+nav('linguas','Línguas','translate')+sub('globe','Atlas',atlas)+'</div>'+
 '<div class="navgroup"><h2>Organização</h2>'+nav('produtividade','Foco e metas','clock')+nav('memoria','Revisões','circle')+'<a href="https://portal-estudos-biblioteca-caar-lfm.workspace-de-3109.chatgpt.site/materiais" rel="noreferrer">'+svg('folder')+'<span>Acervo privado</span></a>'+sub('folder','Biblioteca',original('biblioteca-direito'))+sub('grid','Ferramentas',original('assistente'))+'</div></nav>'+
 '<button id="railFold" class="rail-fold">'+svg('panel')+'<span>Recolher menu</span></button>';
header.insertAdjacentHTML('afterend','<div class="rail-shade" hidden></div>');
bar.insertAdjacentHTML('afterbegin','<button class="nav-open" aria-label="Abrir menu" aria-controls="studyNav" aria-expanded="false">'+svg('menu')+'</button>');
const now=new Date();
const date=now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
bar.insertAdjacentHTML('beforeend','<span class="calendar">'+svg('calendar')+date[0].toUpperCase()+date.slice(1)+'</span><button class="theme" type="button"></button>');
const search=el('#search'),results=el('#searchResults');
el('.search-wrap').insertAdjacentHTML('afterbegin',svg('search'));
search.insertAdjacentHTML('afterend','<kbd aria-hidden="true">'+(/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl')+' K</kbd>');
const theme=el('.theme');
function appearance(){
 const dark=root.dataset.scheme==='dark',label=dark?'Ativar tema claro':'Ativar tema escuro';
 theme.innerHTML=svg(dark?'sun':'moon');theme.setAttribute('aria-label',label);theme.title=label;
 const fr=el('#curso-grade');if(fr?.contentDocument?.documentElement)fr.contentDocument.documentElement.dataset.scheme=dark?'dark':'light';
 el('meta[name="theme-color"]').content=dark?'#162420':'#f7f8f4';
}
theme.onclick=()=>{
 root.dataset.scheme=root.dataset.scheme==='dark'?'light':'dark';appearance();
 try{localStorage.setItem('portal:appearance',root.dataset.scheme)}catch{}
};
appearance();
const mobile=matchMedia('(max-width: 960px)'),opener=el('.nav-open'),shade=el('.rail-shade'),fold=el('#railFold');
function drawer(open,focus=false){
 const on=open&&mobile.matches;
 root.classList.toggle('nav-shown',on);main.inert=on;header.inert=mobile.matches&&!on;
 shade.hidden=!on;opener.setAttribute('aria-expanded',String(on));
 if(on)el('#closeNav').focus();
 else if(focus)opener.focus();
}
opener.onclick=()=>drawer(true);el('#closeNav').onclick=shade.onclick=()=>drawer(false,true);
mobile.addEventListener('change',()=>drawer(false));drawer(false);
header.addEventListener('click',e=>{if(e.target.closest('a')&&mobile.matches)drawer(false,true)});
function compact(value){
 root.classList.toggle('narrow',value);
 fold.setAttribute('aria-expanded',String(!value));
 fold.title=el('span',fold).textContent=value?'Expandir menu':'Recolher menu';
}
for(const a of header.querySelectorAll('.rail a,.rail summary,.mark'))a.title=a.textContent;
try{compact(localStorage.getItem('portal:rail')==='narrow')}catch{compact(false)}
fold.onclick=()=>{compact(!root.classList.contains('narrow'));try{localStorage.setItem('portal:rail',root.classList.contains('narrow')?'narrow':'full')}catch{}};
header.addEventListener('click',e=>{if(!mobile.matches&&e.target.closest('summary')&&root.classList.contains('narrow'))compact(false)});
function dismiss(){results.classList.remove('open');searchSeq++}
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();drawer(false);search.focus();search.select();return}
 if(e.key==='Escape'){
  if(!shade.hidden){drawer(false,true);return}
  if(results.classList.contains('open')||e.target===search){dismiss();search.value='';renderCards();search.focus()}
 }
 if(e.key==='Tab'&&!shade.hidden){
  const links=[...header.querySelectorAll('a,summary,button')].filter(x=>x.getClientRects().length);
  if(e.shiftKey&&e.target===links[0]){e.preventDefault();links.at(-1).focus()}
  else if(!e.shiftKey&&e.target===links.at(-1)){e.preventDefault();links[0].focus()}
 }
 if(!results.classList.contains('open')||!el('.search-wrap').contains(e.target))return;
 const entries=[search,...results.querySelectorAll('a.search-result')];
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();entries[(entries.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+entries.length)%entries.length].focus();
 }
 if(e.key==='Enter'&&e.target===search&&entries.length>1){e.preventDefault();entries[1].click()}
});
search.onfocus=()=>{if(search.value.trim().length>1)globalSearch(search.value)};
el('.search-wrap').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget)&&e.relatedTarget)dismiss()});
const title=document.createElement('h1');title.id='view-heading';title.tabIndex=-1;bar.after(title);
const shelf=el('.subject-shelf');home.after(shelf);
const summary=el('.summary');
const ring=document.createElement('div');ring.className='meter';
el('#overallPct').before(ring);ring.append(el('#overallPct'));ring.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 104 104"><circle cx="52" cy="52" r="47"/><circle cx="52" cy="52" r="47" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>');
el('h3',summary).insertAdjacentHTML('afterbegin',svg('graph'));
el('#inicio .actions a:last-child').insertAdjacentHTML('afterbegin',svg('clock'));
el('#resumeLabel').before(document.createElement('i'));
el('.resume-head i').innerHTML=svg('book');
el('#todayDue').previousElementSibling.insertAdjacentHTML('afterbegin',svg('check'));
el('#todayReview').previousElementSibling.insertAdjacentHTML('afterbegin',svg('lamp'));
const icons=['court','shield','user','scroll','trend','scale'];
// Os atalhos são gerados a partir do mesmo catálogo utilizado no leitor.

function shortcuts(g,parent){
 const model=study?.models.get(g.file);
 if(!model)return;
 const links={};
 for(const [key,id] of Object.entries(model.ids))links[key]=window.portalGuias.url(g.file,id);
 study.switcher(parent,'',links,'Estudar '+g.title);
}
window.guideCard=g=>{
 const i=guides.indexOf(g),p=progressFor(g),model=study?.models.get(g.file);
 const liked=favorites().includes(g.file),href=window.portalGuias.url(g.file);
 const block=document.createElement('article');
 block.className='guide-tile course';block.dataset.course=i;
 const actions=document.createElement('div');shortcuts(g,actions);
 const info=model?model.lessons.length+' '+(model.p.exercises?'aulas':'unidades')+' · '+model.bank.length+' questões':'';
 const last=safeParse('portal:posicao:'+g.file,null);
 const next=last?.sectionTitle?'Retomar':'Abrir guia';
 block.innerHTML='<div class="guide-kicker"><span class="course-icon">'+svg(icons[i])+'</span><span>'+esc(model?.p.code||g.abbr)+'</span></div>'+
 '<button type="button" class="course-fav" data-fav="'+esc(g.file)+'" aria-pressed="'+liked+'" aria-label="'+(liked?'Remover dos favoritos':'Favoritar')+' · '+esc(g.title)+'">'+svg('star')+'</button>'+
 '<h3><a href="'+href+'">'+esc(g.title)+'</a></h3><p class="guide-info">'+esc(info)+'</p>'+
 '<div class="guide-progress"><div><span>'+p.done+' de '+g.items+' itens</span><b>'+p.pct+'%</b></div><progress aria-label="Progresso de '+esc(g.title)+'" max="'+g.items+'" value="'+p.done+'"></progress></div>'+
 '<a class="guide-go" aria-label="'+next+' · '+esc(g.title)+'" href="'+href+'">'+next+svg('arrow')+'</a>'+actions.innerHTML;
 return block.outerHTML;
};
// Atualiza somente o catálogo de disciplinas. As demais áreas conservam o HTML original.
const container=el('#guias'),audit=el('.uf details',container);
const source=new URL('pratica.js?v=9',document.currentScript.src);
let study=window.portalPratica;
function setupDirectory(){
 const section=document.createElement('section');
 section.innerHTML="\n <div class=\"section-head\"><div><h2>Disciplinas</h2><p>Direito · UFRGS 2026/2</p></div><div class=\"count\" id=\"visibleCount\" role=\"status\">6 guias</div></div>\n <div class=\"picks\">\n  <div class=\"filters\" role=\"group\" aria-label=\"Filtrar disciplinas\">\n   <button class=\"chip active\" data-filter=\"all\">Todos</button>\n   <button class=\"chip\" data-filter=\"favorites\">Favoritos</button>\n   <button class=\"chip\" data-filter=\"active\">Em andamento</button>\n  </div>\n  <select id=\"areaPick\" aria-label=\"Filtrar por área\">\n   <option value=\"\">Todas as áreas</option>\n   <option>Teoria do Direito</option><option>Criminologia</option><option>Ciências Sociais</option><option>História Jurídica</option><option>Economia e Direito</option>\n  </select>\n </div>\n <div class=\"grid\" id=\"cards\"></div>\n <div class=\"empty\" id=\"empty\">Nenhum guia corresponde a esta seleção. <button type=\"button\" id=\"resetGuides\">Limpar filtros</button></div>\n <div id=\"trilhasGuias\"></div>\n <div class=\"uf\">\n</div>";
 if(audit){
  for(const a of audit.querySelectorAll('#checkedGuides a'))a.hash='roteiro';
  el('.uf',section).append(audit);
 }
 container.replaceChildren(...section.childNodes);
 for(const chip of container.querySelectorAll('.chip')){
  chip.onclick=()=>{
   currentFilter=chip.dataset.filter;
   for(const b of container.querySelectorAll('.chip'))b.classList.toggle('active',b===chip);
   renderCards();
  };
 }
 window.renderCards=function(){
 const norm=window.portalPratica?.normalize||((s)=>s.toLowerCase().trim());
 const terms=norm($('#search').value).split(' ').filter(Boolean),favs=favorites(),area=$('#areaPick').value;
 const query=terms.join(' ');
 const byName=query&&guides.filter(g=>norm(g.title).includes(query)||norm(g.abbr)===query||norm(window.planosUFRGS?.porGuia[g.file]?.code)===query);
 const filtered=guides.filter(g=>{
  if(area&&area!==g.category)return false;
  if(currentFilter==='favorites'&&!favs.includes(g.file))return false;
  if(currentFilter==='active'){
   const n=progressFor(g).done;
   if(n>=g.items||(!n&&!safeParse('portal:posicao:'+g.file,null)?.sectionId))return false;
  }
  if(!terms.length)return true;
  if(byName.length)return byName.includes(g);
  const title=norm([g.title,g.category,g.abbr,...g.tags,g.desc,window.planosUFRGS?.porGuia[g.file]?.code].join(' '));
  const needs=terms.filter(t=>!title.includes(t));
  return !needs.length||(window.PORTAL_SEARCH_INDEX||[]).some(item=>item.file===g.file&&needs.every(t=>norm(item.section+' '+item.text).includes(t)));
 });
 document.querySelectorAll('#guias .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===currentFilter)));
 $('#cards').innerHTML=filtered.map(study?window.guideCard:cardHTML).join('');
 $('#visibleCount').textContent=filtered.length+(filtered.length===1?' guia':' guias');
 $('#empty').style.display=filtered.length?'none':'block';
};
$('#areaPick').onchange=renderCards;
$('#resetGuides').onclick=()=>{
 $('#areaPick').value='';$('#search').value='';
 const all=$('#guias .chip[data-filter=all]');all.click();all.focus();
};

}
setupDirectory();
if(!study)import(source.href).then(()=>{
 study=window.portalPratica;
 if(study)updateAll();
}).catch(()=>{ /* Os cartões básicos continuam acessíveis sem o módulo de prática. */ });

renderCards();
const trackGroups=window.trilhasDeEstudo?.groups;
const updateHome=()=>{
 const pct=parseInt(el('#overallPct').textContent)||0;
 el('circle:last-child',ring).setAttribute('stroke-dashoffset',String(100-pct));
 el('#overallCount').title='Cada marcação corresponde a um item disponível nos seis guias.';
 el('#remainingCount').textContent=el('#remainingCount').textContent.replace(/^(\d)(\d{3})$/,'$1.$2');
 const favs=favorites();
 [...el('#shelfGrid').children].forEach((a,i)=>{
  if(!a.matches('a'))return;
  const g=guides[i],p=progressFor(g),liked=favs.includes(g.file);
  const outer=document.createElement('article');outer.className='course';
  a.before(outer);outer.append(a);
  a.innerHTML='<span class="course-icon">'+svg(icons[i])+'</span><strong>'+esc(g.title)+'</strong>'+
   '<div class="course-progress"><span>'+p.done+' de '+g.items+' itens</span><b>'+p.pct+'%</b></div>'+
   '<progress max="100" value="'+p.pct+'" aria-label="Progresso em '+esc(g.title)+'"></progress>';
  const fav=document.createElement('button');fav.type='button';fav.dataset.fav=g.file;fav.className='course-fav';
  fav.title=(liked?'Remover dos favoritos':'Favoritar')+' · '+g.title;
  fav.setAttribute('aria-label',fav.title);fav.setAttribute('aria-pressed',String(liked));fav.innerHTML=svg('star');outer.append(fav);shortcuts(g,outer);
 });
 const last=safeParse('trilhas-estudo:v1:visit',null),guide=safeParse(LAST_KEY,null);
 if(last&&trackGroups&&['vest','idiomas','guias'].includes(last.mode)&&last.time>(guide?.ts||0)){
  const g=trackGroups[last.mode].find(t=>t.name===last.subject),it=g?.items.find(t=>t.id===last.id);
  if(it){
   let done=0;
   try{done=g.items.filter(x=>localStorage.getItem('trilhas-estudo:v1:done:'+last.mode+':'+(g.file||g.code||'')+':'+x.id)==='1').length}catch{}
   const pct=Math.round(100*done/g.items.length);
   el('#resumeTitle').textContent=g.name;el('#resumeLabel').textContent='Retomar trilha';el('#resumeText').textContent=it.t;
   el('#resumePct').textContent=pct+'%';el('#resumeBar').style.width=pct+'%';
   el('#continueBtn').href=({vest:'#vestibular',guias:'#guias',idiomas:'#linguas'})[last.mode];
   el('#continueBtn').textContent='Continuar trilha';
  }
 }
 if(!el('#continueBtn svg'))el('#continueBtn').insertAdjacentHTML('beforeend',svg('arrow'));
};
document.addEventListener('portal:updated',updateHome);
document.addEventListener('click',e=>{
 const f=e.target.closest('.course-fav');
 if(f){const file=f.dataset.fav,container=f.closest('#shelfGrid,#cards');queueMicrotask(()=>[...container.querySelectorAll('.course-fav')].find(a=>a.dataset.fav===file)?.focus({preventScroll:true}))}
},true);
window.addEventListener('pageshow',()=>{updateAll();refreshMemory()});
window.addEventListener('storage',e=>{if(e.key?.startsWith('portal:')||e.key?.startsWith('guia-')||e.key?.startsWith('economia-politica-')||e.key?.startsWith('introducao-ciencia-direito-'))updateAll()});
el('#continueBtn').addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const route=e.currentTarget.hash;
 if(!route)return;
 const visit=safeParse('trilhas-estudo:v1:visit',null);
 if(visit)document.dispatchEvent(new CustomEvent('portal:topic',{detail:visit}));
});
if(trackGroups){
 const topics=trackGroups.vest.flatMap(t=>t.items),count=topics.reduce((n,t)=>n+(t.more?2:1),0);
 el('#study-scope').textContent=topics.length+' tópicos · '+count+' questões comentadas';
}
function plan(){
 const subnav=el('.portal-sub a[aria-current="page"]'),page=subnav?.hash||'#inicio';
 for(const a of header.querySelectorAll('a')){
  if(a.hash===page&&!a.classList.contains('mark')){a.setAttribute('aria-current','page');const d=a.closest('details');if(d)d.open=true}
  else a.removeAttribute('aria-current');
 }
 const label=el('.rail [aria-current]')?.textContent||'Visão geral';
 title.textContent=label;title.hidden=!['#inicio','#atalhos'].includes(page);
 root.dataset.view=page.slice(1);document.title=label+' · Portal de Estudos';
 if(page==='#inicio'){updateResume();updateHome()}
}
plan();updateHome();
window.addEventListener('hashchange',()=>{dismiss();search.value='';renderCards();plan();window.scrollTo({top:0,behavior:'instant'})});
for(const id of ['vestibular','linguas']){
 const section=el('#'+id),group=document.createElement('details');group.className='directory';
 const content=[...section.children].slice(1);
 group.innerHTML='<summary>'+svg('books')+(id==='vestibular'?'Índice completo dos guias':'Práticas complementares')+'</summary>';
 group.append(...content);section.append(group);
}
el('#curso-grade').addEventListener('load',appearance);
root.classList.add('ready');
})();
