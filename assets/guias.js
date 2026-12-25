/* Catálogo compartilhado pelo painel e pelo leitor. */
(()=>{
'use strict';
const lista=[{"file":"politica-teoria-estado.html","title":"Política e Teoria do Estado I","abbr":"PTE","category":"Teoria do Direito","items":166,"desc":"Conteúdos programáticos por unidades, conceitos fundamentais, revisão e bibliografia.","storage":{"type":"json","key":"guia-politica-teoria-estado-i:marcacoes:v1"},"tags":["Estado","Política","Teoria"]},{"file":"criminologia.html","title":"Fundamentos de Criminologia","abbr":"CR","category":"Criminologia","items":44,"desc":"Teorias, escolas criminológicas, cronograma, avaliações, atividades e bibliografia.","storage":{"type":"json","key":"guia-fundamentos-criminologia:marcacoes:v1"},"tags":["Criminologia","Teorias","Escolas"]},{"file":"ciencias-sociais.html","title":"Introdução às Ciências Sociais","abbr":"CS","category":"Ciências Sociais","items":36,"desc":"Plano de ensino com conteúdos, cronograma, bibliografia, avaliações e materiais de apoio.","storage":{"type":"json","key":"guia-introducao-ciencias-sociais:marcacoes:v1"},"tags":["Sociedade","Sociologia","Ciências Sociais"]},{"file":"historia-direito.html","title":"História do Direito","abbr":"HD","category":"História Jurídica","items":216,"desc":"Conteúdos organizados, leituras indicadas e materiais complementares do plano de aulas.","storage":{"type":"json","key":"guia-historia-direito:marcacoes:v1"},"tags":["História","Direito","Roma"]},{"file":"economia-politica.html","title":"Economia Política","abbr":"EP","category":"Economia e Direito","items":59,"desc":"Conceitos fundamentais, bibliografia, cronograma, avaliações e checklist da disciplina.","storage":{"type":"prefix","key":"economia-politica-"},"tags":["Economia","Mercado","Direito Econômico"]},{"file":"introducao-ciencia-direito.html","title":"Introdução à Ciência do Direito I","abbr":"ICD","category":"Teoria do Direito","items":68,"desc":"Instituições, fontes e interpretação em dois módulos, com avaliação por conceitos.","storage":{"type":"prefix","key":"introducao-ciencia-direito-"},"tags":["Hart","Juspositivismo","Teoria Jurídica"]}];
for(const g of lista){
 const p=window.planosUFRGS?.porGuia[g.file];
 g.legacy=g.items;
 g.extra=p?.keys||[];
 g.items+=g.extra.length;
}
const get=file=>lista.find(g=>g.file===file);
function anteriores(g){
 const a=g.storage;
 if(a.type==='prefix')return Array.from({length:g.legacy},(_,i)=>localStorage.getItem(a.key+i)==='1');
 const obj=JSON.parse(localStorage.getItem(a.key)||'{}');
 return Array.from({length:g.legacy},(_,i)=>!!obj?.[i]);
}
function marcas(g){
 return anteriores(g).concat(g.extra.map(k=>localStorage.getItem(k)==='1'));
}
function marcar(g,i,on){
 const a=g.storage;
 if(!Number.isInteger(i)||i<0||i>=g.items)throw Error('Item desconhecido');
 if(i>=g.legacy){localStorage.setItem(g.extra[i-g.legacy],on?'1':'0');return}
 if(a.type==='prefix'){localStorage.setItem(a.key+i,on?'1':'0');return}
 const obj=JSON.parse(localStorage.getItem(a.key)||'{}');
 if(!obj||typeof obj!=='object')throw Error('Formato anterior');
 obj[i]=on;localStorage.setItem(a.key,JSON.stringify(obj));
}
const percentual=(done,n)=>n?done===n?100:Math.min(99,Math.round(done*100/n)):0;
function progresso(g){
 let done=0;
 try{done=marcas(g).filter(Boolean).length}catch{}
 return {done,pct:percentual(done,g.items)};
}
const url=(file,anchor='')=>'leitor.html?guia='+encodeURIComponent(file)+(anchor?'#'+encodeURIComponent(anchor):'');
function destino(path){
 try{
  const target=new URL(path,document.baseURI),dir=new URL('guias/',document.baseURI);
  if(target.origin===dir.origin&&target.pathname.startsWith(dir.pathname)){
   const file=decodeURIComponent(target.pathname.slice(dir.pathname.length));
   if(get(file))return url(file,decodeURIComponent(target.hash.slice(1)));
  }
 }catch{}
 return path;
}
window.portalGuias={lista,get,marcas,marcar,progresso,percentual,url,destino};
})();
