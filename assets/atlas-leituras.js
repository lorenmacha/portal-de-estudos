(() => {
  'use strict';
  const atlas = window.atlasDeLeituras;
  const byId = new Map(atlas.people.map(author => [author.id, author]));
  const prefix = 'portal:atlas:' + atlas.id + ':';
  const $ = id => document.getElementById(id);
  const statuses = { planned: 'No plano', reading: 'Em leitura', done: 'Finalizadas' };
  let selected;
  let planTab = 'planned';
  const volatile = new Map();
  function read(key) {
    if (volatile.has(key)) return volatile.get(key);
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, value);
      volatile.delete(key);
    } catch {
      volatile.set(key, value);
      $('save-warning').hidden = false;
    }
  }
  function loadBooks() {
    try {
      const record = JSON.parse(read(prefix + 'books') || '{}');
      return record && typeof record === 'object' && !Array.isArray(record) ? record : {};
    } catch { return {}; }
  }
  let books = loadBooks();
  const normalize = text => text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const workKey = (author, title) => author.id + '/' + normalize(title).replaceAll(' ', '-');
  const schools = new Map(atlas.schools.map(s => [s.id, s]));
  const topicsByAuthor = new Map(atlas.people.map(a => [a.id, new Map()]));
  for (const school of schools.values()) {
    for (const topic of school.topics) {
      for (const authorId of topic.authors) {
        const memberships = topicsByAuthor.get(authorId);
        if (!memberships.has(school.id)) memberships.set(school.id, []);
        memberships.get(school.id).push(topic.name);
      }
    }
  }
  const fields = [...new Set(atlas.people.map(a => a.field))].sort((a,b) => a.localeCompare(b,'pt-BR'));
  const lookup = new Map(atlas.people.map(a => {
    const terms = [...topicsByAuthor.get(a.id)].flatMap(([id, topics]) => [schools.get(id).name, ...topics]);
    return [a.id, normalize([a.name,a.field,a.period,...a.works,...a.tags,a.question,...terms].join(' '))];
  }));
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(label, handler, className='text-btn') {
    const node = el('button',label,className);
    node.type = 'button';
    node.addEventListener('click',handler);
    return node;
  }
  function choice(value, text) { return new Option(text, value); }
  function addChoices(select, values) {
    for (const value of values) select.add(choice(value, value));
  }
  function link(text, href) {
    const node=el('a',text);
    node.href=href;
    return node;
  }
  function resource(text,href) {
    const node=link(text,href);
    node.target='_blank'; node.rel='noopener noreferrer';
    return node;
  }
  function schoolUrl(schoolId, topicName) {
    const url = new URL(location.href);
    url.searchParams.delete('escola');
    url.searchParams.delete('tema');
    if (schools.has(schoolId)) {
      url.searchParams.set('escola',schoolId);
      if (topicName) url.searchParams.set('tema',normalize(topicName).replaceAll(' ','-'));
    }
    return url;
  }
  function updateTopics(schoolId, topicName='') {
    const school = schools.get(schoolId);
    $('school').value = school?.id || '';
    const field = $('field');
    field.replaceChildren(choice('',school ? 'Todos os temas desta escola' : 'Todos os temas'));
    const names = school ? school.topics.map(t => t.name) : fields;
    addChoices(field,names);
    if (names.includes(topicName)) field.value = topicName;
    const focus = $('school-focus');
    focus.hidden = !school;
    if (school) {
      focus.querySelector('h3').textContent = school.name;
      focus.querySelector('p').textContent = school.focus;
    }
  }
  function readSchoolUrl() {
    const params = new URLSearchParams(location.search);
    const school = schools.get(params.get('escola'));
    const topic = school?.topics.find(t => normalize(t.name).replaceAll(' ','-') === params.get('tema'));
    updateTopics(school?.id,topic?.name);
  }
  function schoolLink(school, topicName) {
    const url = schoolUrl(school.id,topicName);
    url.hash = 'catalogo';
    const a = link(topicName || school.name,url.href);
    a.addEventListener('click',event => {
      if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      $('search').value = ''; $('period').value = '';
      updateTopics(school.id,topicName);
      if (location.href !== url.href) history.pushState(null,'',url);
      $('school-groups').closest('details').open = false;
      renderCatalog();
      $('school').focus({preventScroll:true});
      $('catalogo').scrollIntoView({block:'start'});
    });
    return a;
  }
  function buildSchoolIndex() {
    const families = new Map();
    for (const school of schools.values()) {
      if (!families.has(school.family)) {
        const options = el('optgroup');
        options.label = school.family;
        $('school').append(options);
        const section = el('details',null,'school-family');
        const list = el('ul');
        section.append(el('summary',school.family),list);
        $('school-groups').append(section);
        families.set(school.family,{options,list});
      }
      const {options,list} = families.get(school.family);
      options.append(choice(school.id,school.name));
      const item = el('li');
      const topics = el('div',null,'school-topics');
      school.topics.forEach(t => topics.append(schoolLink(school,t.name)));
      item.append(schoolLink(school),topics);
      list.append(item);
    }
  }
  function showAuthor(author, focus=true) {
    $('search').value=''; $('period').value='';
    updateTopics('');
    history.replaceState(null,'',schoolUrl(''));
    selected=author;
    renderCatalog();
    if (focus) $('ficha').focus();
  }
  function setStatus(author, title, status) {
    const key=workKey(author,title);
    books=loadBooks();
    if (status in statuses) books[key]={status, changed:Date.now()};
    else delete books[key];
    write(prefix+'books',JSON.stringify(books));
    if (selected) renderProfile(selected);
    renderPlan();
    $('feedback').textContent= title+' · '+(statuses[status] || 'Fora do plano');
  }
  function statusControl(author, title) {
    const select=el('select');
    select.setAttribute('aria-label','Leitura de '+title+' — '+author.name);
    select.add(choice('','Fora do plano'));
    for (const [key,label] of Object.entries(statuses)) select.add(choice(key,label));
    select.value=books[workKey(author,title)]?.status || '';
    select.addEventListener('change',()=>{
      const inProfile=!!select.closest('#ficha');
      setStatus(author,title,select.value);
      const controls=inProfile?$('ficha').querySelectorAll('select'):$('plan-tabs').querySelectorAll('button');
      const next=inProfile?[...controls].find(n=>n.getAttribute('aria-label')===select.getAttribute('aria-label')):[...controls].find(n=>n.getAttribute('aria-pressed')==='true');
      next?.focus({preventScroll:true});
    });
    return select;
  }
  const portraits = new Map();
  async function portraitFor(author) {
    const title=author.name==='H. L. A. Hart'?'Herbert Hart':author.name;
    const params=new URLSearchParams({action:'query',format:'json',origin:'*',redirects:'1',prop:'pageimages',piprop:'name',titles:title,pilicense:'free'});
    const response=await fetch('https://pt.wikipedia.org/w/api.php?'+params);
    const page=Object.values((await response.json()).query.pages)[0];
    if (!page?.pageimage) return null;
    const query=new URLSearchParams({action:'query',format:'json',origin:'*',prop:'imageinfo',titles:'File:'+page.pageimage,iiprop:'url|extmetadata',iiurlwidth:'160'});
    const files=await fetch('https://commons.wikimedia.org/w/api.php?'+query);
    const image=Object.values((await files.json()).query.pages)[0]?.imageinfo?.[0];
    const license=image?.extmetadata?.LicenseShortName?.value || '';
    if (!/^(Public domain|CC0)/i.test(license) || !image.thumburl?.startsWith('https://upload.wikimedia.org/') || !image.descriptionurl?.startsWith('https://commons.wikimedia.org/')) return null;
    return image;
  }
  function addPortrait(box, author) {
    if (author.name.includes(' e Argelina') || navigator.onLine===false) return;
    if (!portraits.has(author.id)) portraits.set(author.id,portraitFor(author).catch(()=>null));
    portraits.get(author.id).then(image=>{
      if (!image || !box.isConnected) return;
      const pic=el('img'); pic.alt='Ilustração de '+author.name; pic.referrerPolicy='no-referrer';
      pic.onload=()=>{const a=resource('Crédito da imagem',image.descriptionurl);box.append(pic,a);box.hidden=false;};
      pic.src=image.thumburl;
    });
  }
  function renderProfile(author) {
    const panel=$('ficha');
    panel.replaceChildren();
    if (!author) {
      panel.append(el('p','A ficha aparece quando a busca encontra um autor.','hint'));
      return;
    }
    write(prefix+'last',author.id);
    const portrait=el('div',null,'portrait');portrait.hidden=true;
    panel.append(portrait,el('p',author.period+' / '+author.field,'period'),el('h3',author.name));
    addPortrait(portrait,author);
    const related = el('div',null,'profile-schools');
    related.setAttribute('role','group');
    related.setAttribute('aria-label','Escolas e tradições de leitura');
    for (const id of topicsByAuthor.get(author.id).keys()) related.append(schoolLink(schools.get(id)));
    panel.append(related);
    const tags=el('div',null,'tags');
    author.tags.forEach(t=>tags.append(el('span',t)));
    panel.append(tags,el('blockquote',author.question),el('p',author.guide),el('h4','Obras para ler'));
    author.works.forEach(title=>{
      const row=el('div',null,'book');
      row.append(el('strong',title),statusControl(author,title));panel.append(row);
    });
    const note=el('label','Anotações sobre '+author.name,'note-label');
    const area=el('textarea');
    area.placeholder='Uma tese, uma passagem ou uma dúvida para retomar…';
    area.value=read(prefix+'note:'+author.id) || '';
    area.addEventListener('input',()=>write(prefix+'note:'+author.id,area.value));
    note.append(area);panel.append(note);
  }
  function renderCatalog() {
    const tokens=normalize($('search').value).split(' ').filter(Boolean);
    const schoolId = $('school').value;
    const field = $('field').value;
    const period = $('period').value;
    const filtered = atlas.people.filter(a => {
      const topics = topicsByAuthor.get(a.id).get(schoolId);
      if (schoolId && !topics) return false;
      if (field && !(schoolId ? topics.includes(field) : a.field === field)) return false;
      return (!period || a.period === period) && tokens.every(t => lookup.get(a.id).includes(t));
    });
    if (!filtered.includes(selected)) selected=filtered[0];
    const buttons=filtered.map(a=>{
      const b=button(a.name,()=>{
        selected=a;
        for(const node of $('results').children) node.setAttribute('aria-pressed', String(node===b));
        renderProfile(a);
        if (matchMedia('(max-width:700px)').matches) $('ficha').focus();
      },'person');
      const subjects = schoolId ? topicsByAuthor.get(a.id).get(schoolId).join(' · ') : a.field;
      b.append(el('small',subjects+' · '+a.period));b.setAttribute('aria-pressed',String(a===selected));
      return b;
    });
    $('results').replaceChildren(...buttons);$('empty').hidden=filtered.length>0;
    $('tally').textContent=filtered.length+' de '+atlas.people.length+' fichas';
    renderProfile(selected);
  }
  function renderPlan() {
    const groups={planned:[],reading:[],done:[]};
    for(const author of atlas.people) for(const title of author.works) {
      const record=books[workKey(author,title)];
      if(record && Object.hasOwn(groups, record.status)) groups[record.status].push({author,title,changed:record.changed});
    }
    for(const items of Object.values(groups)) items.sort((a,b)=>b.changed-a.changed);
    const tabs=$('plan-tabs');tabs.replaceChildren();
    for(const [key,label] of Object.entries(statuses)) {
      const b=button(label+' ('+groups[key].length+')',()=>{
        planTab=key;renderPlan();$('plan-tabs').querySelector('[aria-pressed=true]').focus({preventScroll:true});
      },'tab');
      b.setAttribute('aria-pressed',String(key===planTab));tabs.append(b);
    }
    const list=$('plan-list');list.replaceChildren();
    if(!groups[planTab].length) list.append(el('p',planTab==='planned'?'Escolha uma obra no catálogo e marque “No plano”.':planTab==='reading'?'As obras que você iniciar aparecem aqui.':'As obras que você concluir aparecem aqui.','hint'));
    for(const {author,title} of groups[planTab]) {
      const row=el('div',null,'plan-row'),info=el('div');
      info.append(el('strong',title),el('small',author.name));
      row.append(info,button('Abrir ficha',()=>showAuthor(author)),statusControl(author,title));list.append(row);
    }
    const box=$('next-read');box.replaceChildren();
    const last=groups.done[0];if(!last) return;
    const paired=atlas.debates.filter(p=>p.authors.includes(last.author.id)).flatMap(p=>p.authors).filter(id=>id!==last.author.id);
    const candidates=[...new Set([...paired.map(id=>byId.get(id)),...atlas.people.filter(a=>a.field===last.author.field && a!==last.author),...atlas.people])];
    let author,title;
    for(const a of candidates){const available=a.works.find(w=>!books[workKey(a,w)]);if(available){author=a;title=available;break;}}
    if(!author) return;
    const why=paired.includes(author.id)?'Os autores aparecem juntos em uma leitura em paralelo.':author.field===last.author.field?'As obras se encontram no tema '+author.field+'.':'A seleção abre um tema diferente no catálogo.';
    box.append(el('h3','Próxima leitura sugerida'),el('p','Depois de '+last.title+': '+title+' · '+author.name+'. '+why),button('Ver a obra',()=>showAuthor(author)),document.createTextNode('  ·  '),button('Incluir no plano',()=>setStatus(author,title,'planned')));
  }
  function init() {
    $('save-warning').hidden=true;
    const type=read('atlas:portal:typeface:v1');
    if(['academic','cultural','newsreader'].includes(type)) document.documentElement.dataset.typeface=type;
    const first=byId.get(atlas.featured);
    $('opening-question').textContent=first.question;
    $('opening-author').textContent=first.name+' · '+first.works[0]+' →';
    $('opening-author').addEventListener('click',event=>{event.preventDefault();showAuthor(first)});
    buildSchoolIndex();
    readSchoolUrl();
    addChoices($('period'),new Set(atlas.people.map(a=>a.period)));
    $('search').addEventListener('input',renderCatalog);
    $('period').addEventListener('change',renderCatalog);
    for (const id of ['school','field']) $(id).addEventListener('change',() => {
      if (id === 'school') updateTopics($('school').value);
      history.replaceState(null,'',schoolUrl($('school').value,$('field').value));
      renderCatalog();
    });
    window.addEventListener('popstate',() => {
      $('search').value = ''; $('period').value = '';
      readSchoolUrl();
      renderCatalog();
    });
    $('clear').addEventListener('click',()=>{showAuthor(first,false);$('search').focus()});
    for(const pair of atlas.debates) {
      const card=el('article',null,'pair'),authors=el('div',null,'authors');
      pair.authors.forEach(id=>authors.append(button(byId.get(id).name,()=>showAuthor(byId.get(id)))));
      card.append(el('h3',pair.title),el('p',pair.question),authors);$('pairs').append(card);
    }
    atlas.sources.forEach(s=>{const card=el('article',null,'source');card.append(resource(s.title+' ↗',s.url),el('p',s.description));$('references').append(card)});
    selected=byId.get(read(prefix+'last')) || first;
    renderCatalog();renderPlan();
    window.addEventListener('storage',e=>{
      if(e.key===prefix+'books' || e.key===null) {books=loadBooks();renderCatalog();renderPlan();}
    });
  }
  init();
})();
