const $=q=>document.querySelector(q),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),br=s=>s.split('-').reverse().join('/');
const DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const GR=['Peitoral','Costas','Ombros','Bíceps','Tríceps','Antebraços','Abdômen','Quadríceps','Posteriores de coxa','Glúteos','Panturrilhas'];
// Ficha inicial: nome|grupo|séries|mín|máx
const BASE=['Supino inclinado com halteres|0|3|8|12;Supino reto na máquina|0|3|8|12;Crucifixo na polia|0|3|10|15;Desenvolvimento de ombros|2|3|8|12;Elevação lateral|2|3|12|15;Tríceps na polia|4|3|10|15',
'Agachamento livre ou Smith|7|3|8|12;Leg press 45°|7|3|10|12;Cadeira extensora|7|3|10|15;Hip thrust|9|3|8|12;Cadeira abdutora|9|2|12|20;Panturrilha em pé|10|3|10|15',
'Puxada alta|1|3|8|12;Remada baixa|1|3|8|12;Remada unilateral|1|3|10|12;Pullover na polia|1|2|12|15;Rosca direta|3|3|8|12;Rosca martelo|3|3|10|12',
'Supino inclinado na máquina|0|3|8|12;Crucifixo na máquina|0|2|10|15;Elevação lateral|2|3|12|15;Crucifixo inverso|2|3|12|15;Rosca Scott|3|3|10|12;Tríceps francês na polia|4|3|10|15',
'Levantamento terra romeno|8|3|8|12;Mesa flexora|8|3|10|15;Hip thrust|9|3|10|12;Afundo búlgaro (por perna)|9|2|8|10;Cadeira abdutora|9|2|15|20;Panturrilha sentada|10|3|12|20'];
let S={nome:'',ex:BASE.flatMap((d,i)=>d.split(';').map(x=>{const[n,g,s,min,max]=x.split('|');return{id:uid(),n,day:i+1,g:GR[g],sec:'',s:+s,min:+min,max:+max,rest:90,eq:'',load:'',notes:'',url:''}})),logs:[],body:[]};
let tab='home',dia=new Date().getDay(),sel='',db;
// IndexedDB: todo o estado em um registro
const store=m=>db.transaction('s',m).objectStore('s');
const save=()=>{const r=store('readwrite').put(S,'app');r.transaction.onerror=()=>alert('Erro ao salvar. Exporte um backup.')};
const hist=n=>S.logs.filter(l=>l.name===n&&l.sets.length).sort((a,b)=>a.date.localeCompare(b.date));
const top_=l=>Math.max(...l.sets.map(s=>s.w)),vol=ls=>ls.reduce((t,l)=>t+l.sets.reduce((a,s)=>a+s.w*s.r,0),0);
function chart(p){if(!p.length)return'<p><small>Sem registros para o gráfico.</small></p>';
const v=p.map(x=>x[1]),a=Math.min(...v),z=Math.max(...v),xy=p.map((x,i)=>[20+(p.length>1?i*300/(p.length-1):150),110-(z>a?(x[1]-a)/(z-a)*80:40)]);
return`<svg viewBox="0 0 340 140"><polyline fill="none" stroke="#b6f23a" stroke-width="3" points="${xy.join(' ')}"/>${xy.map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="4" fill="#b6f23a"/>`).join('')}<g fill="#9aa39a" font-size="11"><text x="10" y="18">máx ${z} kg, mín ${a} kg</text><text x="10" y="132">${br(p[0][0])}</text><text x="265" y="132">${br(p.at(-1)[0])}</text></g></svg>`}
const views={
home(){const h=new Date(),mon=new Date(h);mon.setDate(h.getDate()-(h.getDay()+6)%7);
const wk=S.logs.filter(l=>l.date>=iso(mon)&&l.sets.length),ds=new Set(wk.map(l=>l.date));
let min=0;ds.forEach(d=>{const t=wk.filter(l=>l.date===d).flatMap(l=>l.sets.map(s=>s.t));min+=(Math.max(...t)-Math.min(...t))/6e4});
const hoje=S.ex.filter(e=>e.day===h.getDay());
const prs=[...new Set(S.logs.filter(l=>l.sets.length).map(l=>l.name))].map(n=>[n,Math.max(...hist(n).map(top_))]);
return`<h1>Se mexe cachorra</h1><small>${h.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</small>
<div class="c"><h3>${hoje.length?[...new Set(hoje.map(e=>e.g))].join(', '):'Descanso'}</h3><small>${hoje.length} exercícios hoje</small><div class="r"><button class="p" data-a="go">Iniciar treino</button><button data-a="tab" data-v="hist">Ver histórico</button></div></div>
<div class="w">${[0,1,2,3,4].map(i=>{const d=new Date(mon);d.setDate(mon.getDate()+i);return`<span class="${ds.has(iso(d))?'on':''}">${DIAS[i+1].slice(0,3)}</span>`}).join('')}</div>
<h2>Sua semana</h2><div class="g">${[[ds.size,'dias treinados'],[wk.length,'exercícios feitos'],[Math.round(min)+' min','entre a 1ª e a última série'],[vol(wk).toLocaleString('pt-BR')+' kg','volume']].map(x=>`<div class="c"><strong>${x[0]}</strong>${x[1]}</div>`).join('')}</div>
<h2>Volume por mês</h2>${chart(Object.entries(S.logs.reduce((o,l)=>{const k=l.date.slice(0,7)+'-01';o[k]=(o[k]||0)+vol([l]);return o},{})).sort())}
<h2>Recordes de carga</h2><div class="c">${prs.map(p=>`<div>${esc(p[0])}: <b>${p[1]} kg</b></div>`).join('')||'Registre sua primeira série em Treinos.'}</div>`},
treino(){return dias()+(S.ex.filter(e=>e.day===dia).map(e=>{const H=hist(e.n),prev=H.filter(l=>l.date<iso()).at(-1),now=H.find(l=>l.date===iso()),last=now?.sets.at(-1);
const up=prev&&prev.sets.length>=e.s&&prev.sets.every(s=>s.r>=e.max)&&e.rej!==prev.date&&e.load!==''&&+e.load<=top_(prev);
const nw=up?top_(prev)+Math.max(1,Math.round(top_(prev)*.05)/1):0;
return`<div class="c"><h3>${esc(e.n)}</h3><small>${e.g}${e.sec?' + '+esc(e.sec):''}. ${e.s}×${e.min}–${e.max}, descanso ${e.rest}s</small>
<div><small>Anterior: ${prev?prev.sets.map(s=>s.w+'kg×'+s.r).join(', '):'sem registro'}</small></div>
${up?`<div class="r">Topo da faixa atingido. Se a execução foi boa, tentar ${nw} kg? <button class="p" data-a="acc" data-id="${e.id}" data-v="${nw}">Aceitar</button><button data-a="rej" data-id="${e.id}" data-v="${prev.date}">Rejeitar</button></div>`:''}
${(now?.sets||[]).map((s,i)=>`<div class="r">Série ${i+1}: ${s.w} kg × ${s.r} <button data-a="dset" data-id="${now.id}" data-v="${i}">Excluir</button></div>`).join('')}
${now?.sets.length>=e.s?`<p><b>Concluído:</b> volume ${vol([now])} kg, carga máxima ${top_(now)} kg.</p>`:''}
<div class="r"><input id="w${e.id}" inputmode="decimal" placeholder="kg" value="${last?.w??e.load}"><input id="r${e.id}" inputmode="numeric" placeholder="reps"><button class="p" data-a="set" data-id="${e.id}">Registrar série</button></div>
<div class="r"><a class="b" target="_blank" rel="noopener" href="${esc(/^https?:/.test(e.url)?e.url:'https://www.youtube.com/results?search_query='+encodeURIComponent('como fazer '+e.n))}">Ver demonstração</a><button data-a="h" data-id="${e.id}">Histórico</button></div>${e.notes?`<small>${esc(e.notes)}</small>`:''}</div>`}).join('')||'<div class="c">Dia de descanso. Adicione exercícios em Exercises.</div>')},
ex(){return`<div class="r"><button class="p" data-a="edit">Adicionar exercício</button></div>`+dias()+(S.ex.filter(e=>e.day===dia).map(e=>`<div class="c"><h3>${esc(e.n)}</h3><small>${e.g}, ${e.s}×${e.min}–${e.max} ${esc(e.eq)}</small><div class="r">${[['mv','↑',-1],['mv','↓',1],['edit','Editar'],['dup','Duplicar'],['del','Excluir']].map(b=>`<button data-a="${b[0]}" data-id="${e.id}" data-v="${b[2]||''}">${b[1]}</button>`).join('')}</div></div>`).join('')||'<div class="c">Descanso.</div>')},
hist(){const names=[...new Set(S.logs.map(l=>l.name))];if(!names.includes(sel))sel=names[0];
if(!sel)return'<div class="c">Nenhum registro ainda.</div>';
return`<h2>Evolução da carga</h2><select id="sel">${names.map(n=>`<option ${n===sel?'selected':''}>${esc(n)}</option>`).join('')}</select>${chart(hist(sel).map(l=>[l.date,top_(l)]))}
${hist(sel).reverse().map(l=>`<div class="c"><h3>${br(l.date)}</h3>${l.sets.map((s,i)=>`<div class="r">${s.w} kg × ${s.r}<button data-a="eset" data-id="${l.id}" data-v="${i}">Editar</button><button data-a="dset" data-id="${l.id}" data-v="${i}">Excluir</button></div>`).join('')}</div>`).join('')}`},
body(){const F=['Peso (kg)','Altura (cm)','Peito','Ombros','Braços','Cintura','Quadril','Coxas','Panturrilhas'];
return`<h2>Novas medidas</h2><div class="c"><label>Data<input type="date" id="bd" value="${iso()}"></label><div class="g">${F.map((f,i)=>`<label>${f}<input class="bf" data-f="${f}" inputmode="decimal"></label>`).join('')}</div><button class="p" data-a="body">Salvar medidas</button></div>
<h2>Peso</h2>${chart(S.body.filter(b=>b.v['Peso (kg)']).map(b=>[b.date,b.v['Peso (kg)']]))}
${[...S.body].reverse().map(b=>`<div class="c"><h3>${br(b.date)}</h3>${Object.entries(b.v).map(x=>esc(x[0])+': '+x[1]).join('<br>')}<div class="r"><button data-a="dbody" data-id="${b.id}">Excluir</button></div></div>`).join('')}`},
perfil(){return`<h2>Perfil</h2><label>Seu nome<input id="nome" value="${esc(S.nome)}"></label>
<h2>Backup</h2><p><small>Os dados ficam só neste aparelho e não sincronizam. Exporte com frequência.</small></p><button class="p" data-a="exp">Exportar JSON</button><label>Restaurar backup<input type="file" id="imp" accept=".json"></label><button data-a="wipe">Apagar tudo</button>`}};
const dias=()=>`<label>Dia<select id="dia">${DIAS.map((d,i)=>`<option value="${i}" ${i===dia?'selected':''}>${d}</option>`).join('')}</select></label>`;
function render(){$('#m').innerHTML=views[tab]();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===tab))}
function form(e){const o=e||{day:dia,g:GR[0],s:3,min:8,max:12,rest:90};
const inp=(k,t,x='')=>`<label>${t}<input name="${k}" value="${esc(o[k])}" ${x}></label>`,num='type="number" min="1" required';
$('#d').innerHTML=`<form method="dialog" id="f" data-id="${o.id||''}">${inp('n','Nome','required')}<label>Grupo principal<select name="g">${GR.map(g=>`<option ${g===o.g?'selected':''}>${g}</option>`).join('')}</select></label>${inp('sec','Grupos secundários')}<label>Dia<select name="day">${DIAS.map((d,i)=>`<option value="${i}" ${i===o.day?'selected':''}>${d}</option>`).join('')}</select></label>${inp('s','Séries',num)}${inp('min','Repetições mínimas',num)}${inp('max','Repetições máximas',num)}${inp('rest','Descanso (s)',num)}${inp('eq','Equipamento')}${inp('load','Carga inicial (kg)','type="number" step="any" min="0"')}${inp('url','Link de GIF ou vídeo','type="url"')}${inp('notes','Instruções, erros comuns e observações')}<div class="r"><button class="p">Salvar</button><button type="button" data-a="close">Cancelar</button></div></form>`;$('#d').showModal()}
document.addEventListener('submit',ev=>{const f=ev.target,o=Object.fromEntries(new FormData(f));['day','s','min','max','rest'].forEach(k=>o[k]=+o[k]);
if(!o.n.trim()||o.min>o.max){ev.preventDefault();return alert('Confira o nome e a faixa de repetições.')}
const e=S.ex.find(x=>x.id===f.dataset.id);
if(e){if(e.n!==o.n&&!S.ex.some(x=>x!==e&&x.n===e.n))S.logs.forEach(l=>{if(l.name===e.n)l.name=o.n});Object.assign(e,o)}else S.ex.push({id:uid(),...o});
dia=o.day;save();render()});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const{a,id,v}=b.dataset,e=S.ex.find(x=>x.id===id),l=S.logs.find(x=>x.id===id);
if(a==='tab'){tab=v;scrollTo(0,0)}else if(a==='go'){tab='treino';dia=new Date().getDay()}
else if(a==='close')return $('#d').close();else if(a==='edit')return form(e);else if(a==='t')return timer(v);
else if(a==='set'){const w=parseFloat($('#w'+id).value.replace(',','.')),r=+$('#r'+id).value;
if(!(w>=0&&Number.isInteger(r)&&r>0))return alert('Informe carga e repetições válidas.');
let d=S.logs.find(x=>x.name===e.n&&x.date===iso());if(!d)S.logs.push(d={id:uid(),name:e.n,date:iso(),sets:[]});d.sets.push({w,r,t:Date.now()});timer(e.rest)}
else if(a==='acc')e.load=+v;else if(a==='rej')e.rej=v;else if(a==='h'){sel=e.n;tab='hist'}
else if(a==='dup')S.ex.push({...e,id:uid()});
else if(a==='mv'){const L=S.ex.filter(x=>x.day===e.day),o=L[L.indexOf(e)+ +v];if(o){const i=S.ex.indexOf(e),j=S.ex.indexOf(o);[S.ex[i],S.ex[j]]=[o,e]}}
else if(a==='del'){if(!confirm('Retirar '+e.n+' da rotina? O histórico será mantido.'))return;S.ex=S.ex.filter(x=>x!==e);
if(!S.ex.some(x=>x.n===e.n)&&hist(e.n).length&&confirm('Apagar TAMBÉM o histórico deste exercício? Cancelar mantém.'))S.logs=S.logs.filter(x=>x.name!==e.n)}
else if(a==='dset'){if(!confirm('Excluir esta série?'))return;l.sets.splice(+v,1);if(!l.sets.length)S.logs=S.logs.filter(x=>x!==l)}
else if(a==='eset'){const s=l.sets[v],t=prompt('Carga x repetições',s.w+'x'+s.r);if(t===null)return;const m=t.replace(/,/g,'.').match(/^\s*([\d.]+)\s*x\s*(\d+)\s*$/i);if(!m||isNaN(+m[1])||!+m[2])return alert('Use o formato 12x10.');s.w=+m[1];s.r=+m[2]}
else if(a==='body'){const o={};document.querySelectorAll('.bf').forEach(i=>{const n=parseFloat(i.value.replace(',','.'));if(n>0)o[i.dataset.f]=n});if(!Object.keys(o).length||!$('#bd').value)return alert('Preencha a data e ao menos uma medida.');S.body.push({id:uid(),date:$('#bd').value,v:o});S.body.sort((x,y)=>x.date.localeCompare(y.date))}
else if(a==='dbody'){if(!confirm('Excluir estas medidas?'))return;S.body=S.body.filter(x=>x.id!==id)}
else if(a==='exp'){const u=document.createElement('a');u.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));u.download='coroinhas-'+iso()+'.json';u.click();return}
else if(a==='wipe'){if(!confirm('Apagar TODOS os dados?'))return;store('readwrite').delete('app').onsuccess=()=>location.reload();return}
save();render()});
document.addEventListener('change',async ev=>{const t=ev.target;
if(t.id==='dia')dia=+t.value;else if(t.id==='sel')sel=t.value;else if(t.id==='nome'){S.nome=t.value;return save()}
else if(t.id==='imp'){try{const o=JSON.parse(await t.files[0].text());if(![o.ex,o.logs,o.body].every(Array.isArray))throw 0;if(!confirm('Substituir os dados atuais por este backup?'))return;S=o;save();alert('Backup restaurado.')}catch{return alert('Arquivo de backup inválido.')}}else return;render()});
// Cronômetro baseado no horário final: continua correto após bloquear a tela
let end=0,left=90,total=90,au;
function timer(v){au=au||new(window.AudioContext||webkitAudioContext)();au.resume();
if(v==='p'){if(end){left=Math.ceil((end-Date.now())/1000);end=0}else end=Date.now()+(left||total)*1000}
else{if(v==='c')v=prompt('Segundos:',total);const n=v==='z'?total:+v;if(!(n>0))return;total=left=n;end=v==='z'?0:Date.now()+n*1000}draw()}
function draw(){const s=end?Math.max(0,Math.ceil((end-Date.now())/1000)):left;
if(end&&!s){end=0;left=0;const o=au.createOscillator();o.connect(au.destination);o.start();o.stop(au.currentTime+.8);navigator.vibrate?.(500)}
$('#tv').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('#tp').textContent=end?'Pausar':'Iniciar'}
$('#timer').innerHTML=[60,90,120].map(n=>`<button data-a="t" data-v="${n}">${n}s</button>`).join('')+'<button data-a="t" data-v="c">Outro</button><b id="tv"></b><button id="tp" data-a="t" data-v="p"></button><button data-a="t" data-v="z">Zerar</button>';
setInterval(draw,250);
const q=indexedDB.open('coroinhas',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');
q.onerror=()=>$('#m').textContent='Não foi possível abrir o armazenamento. Saia do modo privado.';
q.onsuccess=()=>{db=q.result;store('readonly').get('app').onsuccess=ev=>{if(ev.target.result)S=ev.target.result;else save();render()}};
navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
