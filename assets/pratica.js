/* Prática comum aos guias e às trilhas. Uma rodada não altera as marcações de estudo. */
(()=>{
'use strict';
const paths={
 roteiro:'M5 5h14M5 12h14M5 19h14M2 5h.1M2 12h.1M2 19h.1',
 simulado:'M3 6h3c4 0 8 12 12 12h3m-4-4 4 4-4 4M3 18h3c1.5 0 2.7-1.6 4-3.4M14 9.4C15.2 7.6 16.5 6 18 6h3l-4-4m4 4-4 4',
 checklist:'M18 4h2v17H4V4h2m2-2h8v5H8zM8 14l3 3 5-6',
 ir:'M4 12h16m-6-6 6 6-6 6',
 voltar:'M7 4 2 9l5 5M2 9h12a6 6 0 0 1 0 12h-3',
 proxima:'m9 5 7 7-7 7',
 fonte:'M4 19V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0 0 4h14m-2-4v4M9 8h7M9 12h5'
};
const icon=k=>'<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>';
const labels={roteiro:'Roteiro',simulado:'Simulado',checklist:'Checklist'};
const node=(tag,cls='',value='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=value;return el};
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// Estudos de caso complementares aos enunciados e comentários já disponíveis.
const cases={
 DIR03043:[
 ['unidade-i','Em uma universidade, onde observar estrutura e agência em um movimento estudantil?','O estatuto e a distribuição dos recursos delimitam as possibilidades de ação. Quando estudantes se organizam e mudam uma regra, exercem agência. Verifique se a nova regra também modifica as condições das próximas mobilizações.'],
 ['unidade-i','Como distinguir a institucionalização de uma disciplina do surgimento de um novo problema social?','Um problema pode ser debatido muito antes de ser objeto de um campo autônomo. Procure métodos compartilhados, ensino regular, periódicos e instituições que formam pesquisadores.'],
 ['unidade-ii','Uma horta comunitária recebe verba municipal e vende alimentos. Como identificar três formas de coordenação?','Examine a reciprocidade e as decisões coletivas, as condições impostas pelo financiamento estatal e os preços negociados no mercado. Mostre como cada forma distribui responsabilidades.'],
 ['unidade-ii','Duas comunidades sofrem a mesma cheia, com danos muito diferentes. O que investigar?','Compare infraestrutura, acesso a transporte, condições de moradia e participação nas decisões sobre o território. Considere exposição ao risco e capacidade de recuperar renda e habitação.'],
 ['unidade-ii','Aumento de renda elimina necessariamente a experiência de desrespeito?','Recursos podem alterar oportunidades materiais. O reconhecimento envolve também como a pessoa é tratada e se sua voz é considerada. Busque indícios de ambas as dimensões.'],
 ['unidade-iii','Como distinguir o argumento decisivo de um acórdão de uma observação lateral?','Reconstrua os fatos e o pedido. Pergunte que fundamento sustenta o resultado e se excluir a observação alteraria o raciocínio. Compare o voto vencedor e uma eventual divergência.'],
 ['unidade-iii','Dois profissionais com a mesma renda podem ter posições sociais distintas?','Sim. Compare recursos e relações de trabalho com prestígio, pertencimento e barreiras ao acesso a determinados círculos sociais. Justifique cada distinção com elementos do caso.'],
 ['unidade-iii','Como a ausência de legendas em um seminário pode produzir desvantagem?','Identifique a barreira de comunicação, verifique a limitação à participação e proponha uma mudança no ambiente. Compare o acesso antes e depois de disponibilizar a legenda.']
 ],
 DIR04019:[
 ['unidade-1','O preço de um produto sobe 10% e a quantidade procurada cai 5%. Como interpretar a reação?','Usando essas variações percentuais, a elasticidade é aproximadamente −0,5. A quantidade reage proporcionalmente menos que o preço. Considere o prazo e a disponibilidade de substitutos.'],
 ['unidade-1','Uma empresa vende a prazo e entrega por ferrovia. Quais formas de circulação estão presentes?','A venda e o financiamento são parte da circulação econômica. A ferrovia integra a circulação física. Um problema logístico pode afetar custos, acesso ao mercado e formação de preços.'],
 ['unidade-2','Por que uma economia com preços de mercado pode ter planejamento e costumes?','Compare a escolha privada de fornecedores com um orçamento público de infraestrutura e uma prática de sucessão familiar. Identifique a regra de decisão que predomina em cada atividade.'],
 ['unidade-3','Um país produz mais, mas a maioria das famílias enfrenta perda de renda real. Que conclusão cabe?','Separe expansão da produção agregada e distribuição dos benefícios. Examine renda mediana, acesso a serviços e danos ambientais antes de sustentar uma conclusão sobre desenvolvimento.'],
 ['unidade-3','Como avaliar uma tarifa temporária destinada a estimular uma indústria local?','Compare aprendizagem produtiva, custo para consumidores, impacto sobre insumos e risco de dependência da proteção. Defina um horizonte e indicadores para revisar a política.'],
 ['unidade-4','Como diferenciar uma previsão econômica de uma prescrição jurídica sobre crédito?','Uma previsão estima a reação de agentes à taxa cobrada. Uma prescrição define deveres, poderes ou limites. Discuta os efeitos prováveis separadamente das razões jurídicas para editar uma regra.'],
 ['unidade-4','Que perguntas a análise de política econômica acrescenta à leitura isolada de um contrato?','Investigue qual objetivo coletivo a medida persegue, quem tem competência para adotá-la, os incentivos produzidos e a distribuição de benefícios e custos.']
 ],
 DIR03304:[
 ['sumula','Que diferença há entre interpretar uma regra e investigar seu cumprimento?','A pergunta dogmática examina fontes e condições de aplicação. A sociológica verifica comportamentos e efeitos. A reflexão filosófica pode justificar ou contestar os fundamentos da própria regra.'],
 ['conteudos','Uma prática repetida em todas as reuniões de um conselho já constitui uma regra?','Investigue se os participantes a tratam como padrão para exigir condutas e justificar críticas. Para avaliar seu status jurídico, procure ainda os critérios institucionais de reconhecimento.'],
 ['conteudos','Por que limitar o poder também exige criar instituições?','Uma garantia precisa de procedimentos que indiquem competência, formas de contestação e meios de controle. Dê um exemplo de quem pode rever uma decisão e por quais razões.'],
 ['juspositivismo','O que ocorre quando um grupo possui regras de conduta, mas nenhum meio aceito para alterá-las?','Mudanças podem depender de transformações lentas das práticas. Uma regra de alteração identifica autoridades e procedimentos para introduzir ou revogar padrões de conduta.'],
 ['hart','Como uma situação imprevista ajuda a compreender a textura aberta da linguagem?','Compare um caso claramente incluído em uma regra com outro de fronteira. Explique que razões de finalidade, coerência e contexto poderiam orientar a decisão.'],
 ['debates','É possível concordar sobre os valores em jogo e discordar sobre quem decide?','Sim. Diferencie o conteúdo de um direito da competência institucional para determinar seu alcance. Compare as razões para privilegiar deliberação legislativa ou controle judicial.'],
 ['debates','O que muda quando um conflito sobre direitos chega a outra instância?','Verifique o objeto da decisão, os limites da revisão e o peso de textos, argumentos e precedentes. Explicite qual razão justificaria conservar ou modificar a conclusão.']
 ],
 DIR02001:[
 ['idade-media','Como a recepção do direito romano alterou o estudo dos costumes locais?','Investigue o uso de conceitos eruditos para classificar conflitos e interpretar tradições locais. Considere em que situações um costume prevalecia diante do direito comum.'],
 ['imperio','Que diferença há entre consolidar leis civis e elaborar um projeto de código?','A consolidação organiza o direito existente. Um projeto também pode propor uma nova estrutura e soluções para lacunas. Compare esses dois trabalhos no percurso de Teixeira de Freitas.'],
 ['codigo-2002','Como estudar historicamente uma cláusula geral sem projetar valores atuais sobre o passado?','Compare redações contemporâneas de cada período, identifique o problema a que respondiam e examine como os intérpretes de então compreendiam o papel do juiz.']
 ]
};
function guideBank(p,tr){
 if(p.exercises)return p.exercises.map(([number,id,q,a])=>({number,id,q,a}));
 const bank=[],seen=new Set();
 function add(id,q,a){
  const text=normalize(q);
  if(!text||!a||seen.has(text)||!p.sections[id])return;
  seen.add(text);bank.push({number:bank.length+1,id,q,a});
 }
 for(const t of tr.items){add(t.id,t.q,t.a);if(t.more)add(t.id,...t.more)}
 for(const [id,[,...parts]] of Object.entries(p.sections)){
  if(id==='avaliacao')continue;
  for(const b of parts)if(Array.isArray(b)&&b[2])add(b[4]||id,b[2],b[3]);
 }
 for(const row of cases[p.code]||[])add(...row);
 return bank;
}
const models=new Map(),data=window.trilhasDeEstudo,plans=window.planosUFRGS;
if(plans&&data){
 plans.aplicar(data);
 for(const tr of data.groups.guias){
  const file=tr.file.slice(6),p=plans.porGuia[file];
  if(!p)continue;
  const bank=guideBank(p,tr);
  const lessons=tr.items.filter(o=>!p.exercises||o.t.startsWith('Aula '));
  const ids={roteiro:'roteiro',simulado:p.exercises?'avaliacao':'simulado',checklist:p.list};
  models.set(file,{bank,lessons,ids,p,tr});
  for(const [section,anchor,words] of [['Roteiro de estudo',ids.roteiro,lessons.map(t=>t.t).join(' ')],['Simulado',ids.simulado,bank.map(t=>t.q).join(' ')]]){
   const index=window.PORTAL_SEARCH_INDEX||[];
   if(index.some(o=>o.file===file&&o.anchor===anchor))continue;
   index.push({file,guide:tr.name,section,anchor,text:section+' · '+tr.name+' · '+words});
  }
 }
}
function switcher(target,active,action,aria){
 const nav=node('nav','study-switch');
 nav.setAttribute('aria-label',aria||'Modos de estudo');
 for(const [id,title] of Object.entries(labels)){
  const link=typeof action==='function'?node('button'):node('a');
  if(link.tagName==='A'){link.href=action[id];if(id===active)link.setAttribute('aria-current','page')}
  else{link.type='button';link.setAttribute('aria-pressed',String(id===active));link.onclick=()=>action(id)}
  link.dataset.study=id;link.innerHTML=icon(id)+'<span>'+title+'</span>';
  nav.append(link);
 }
 target.append(nav);return nav;
}
const fallback=new Map();
function loadRound(key){
 try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return fallback.get(key)}
}
function roundFor(bank,scope){
 const key='portal:rodada:v1:'+scope;
 const code=bank.map(b=>b.id+'-'+b.number+'-'+b.q.length+'-'+b.q.slice(0,26)).join('|');
 const state=fallback.get(key)||loadRound(key);
 const seen=state?.code===code&&Array.isArray(state?.seen)&&new Set(state.seen).size===state.seen.length&&state.seen.every(n=>Number.isInteger(n)&&n>=0&&n<bank.length)?state.seen.slice():[];
 return {seen,draw(){
   if(seen.length===bank.length)seen.length=0;
   const rest=bank.map((_,i)=>i).filter(i=>!seen.includes(i));
   if(!rest.length)return;
   seen.push(rest[Math.floor(Math.random()*rest.length)]);
   const value={code,seen:seen.slice()};
   try{localStorage.setItem(key,JSON.stringify(value));fallback.delete(key)}
   catch{fallback.set(key,value)}
  },saved:()=>!fallback.has(key)};
}
function practice(el,bank,scope,back,subtitle){
 const box=node('section','study-quiz'),status=node('div','quiz-status'),meter=node('progress'),body=node('div','quiz-body'),btn=node('button','quiz-next'),note=node('div','quiz-note');
 if(!bank.length){el.append(node('p','','Este grupo ainda não tem questões disponíveis.'));return}
 const round=roundFor(bank,scope);
 meter.max=bank.length;meter.setAttribute('aria-label','Questões sorteadas nesta rodada');
 btn.type='button';body.setAttribute('aria-live','polite');body.setAttribute('aria-atomic','true');
 const count=node('span');status.append(node('span','',subtitle),count);
 function paint(){
  const n=round.seen.length,b=bank[round.seen.at(-1)];
  box.classList.toggle('waiting',!b);
  body.replaceChildren();
  count.textContent=n+' de '+bank.length;meter.value=n;
  if(b){
   const d=node('details','quiz-answer'),label=b.hint?'Ver orientação de estudo':'Ver resposta comentada';
   d.append(node('summary','',label),node('p','',b.a));
   body.append(node('div','quiz-id','Questão '+b.number),node('p','quiz-question',b.q),d,back(b));
  }else{
   body.append(node('p','quiz-intro','Responda antes de abrir o comentário. Cada questão aparece uma vez por rodada.'));
  }
  btn.innerHTML=icon('simulado')+'<span>'+(!n?'Sortear tema':n===bank.length?'Iniciar nova rodada':'Sortear outro tema')+'</span>';
  note.textContent=round.saved()?'O sorteio não marca tópicos como concluídos.':'Armazenamento indisponível. A rodada fica apenas nesta sessão.';
 }
 btn.onclick=()=>{round.draw();paint();if(body.getBoundingClientRect().top<72)box.scrollIntoView({block:'start'})};
 box.append(status,meter,body,btn,note);el.append(box);paint();
}
window.portalPratica={models,icon,switcher,practice,normalize,roundFor};
})();
