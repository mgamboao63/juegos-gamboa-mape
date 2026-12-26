/* Juegos nuevos. La tele manda: cada juego define qué pasa en la tele, en el control y en el celular.
   Usa las funciones de index.html (S, punto, pitar, nombre, esc…). */
(function(){
const azar=l=>l[Math.floor(Math.random()*l.length)];
const mezclar=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const banco=id=>window.PREGUNTAS[id];
const catActual=id=>{const c=Object.keys(banco(id));return c.includes(S.real)?S.real:c[0];};   // la categoría de lo último que salió
/* elige algo del banco sin repetir hasta que se agote */
function sacar(id){
  const cat=catReal(id), clave=id+cat, todo=banco(id)[cat];
  S.real=cat;
  let usadas=S.usadas[clave]||[], libres=todo.filter(x=>!usadas.includes(x));
  if(!libres.length){ usadas=[]; libres=todo; }
  const x=azar(libres); S.usadas[clave]=[...usadas,x]; return x;
}
const jugando=()=>S.en.filter(id=>jugadores[id]);
const turnoSiguiente=()=>{const l=listaJ();S.turno=l.length?l[(l.findIndex(j=>j.id===S.turno)+1)%l.length].id:'';};
const turnoValido=()=>{if(!jugadores[S.turno]) turnoSiguiente();};
function reloj(fase,seg){ S.fase=fase; S.fin=Date.now()+seg*1000; }
const fichas=(ids,listos)=>`<div class="fila">${ids.map(id=>`<span class="chapa ${listos.includes(id)?'ya':''}">${listos.includes(id)?'✔ ':''}${esc(nombre(id))}</span>`).join('')||'<span class="chapa">Escaneen el código para entrar</span>'}</div>`;
const titulo=(t,extra)=>`<div class="cat">${t}${extra?' · '+esc(extra):''}</div>`;
const grande=t=>`<div class="preg">${t}</div>`;
const sub=t=>`<div class="turno">${t}</div>`;
const cuenta=()=>`<div class="reloj" style="font-size:18vh" data-seg>${resta()}</div>`;
const votaron=ids=>`<div class="chapa">🗳 ${ids.filter(id=>S.votaron.includes(id)).length} de ${ids.length}</div>`;
const botonesTurno=(s,b)=>'<h3>Turno de</h3><div class="fila">'+listaJ().map(j=>b('turno',j.id,esc(j.nombre),j.id===s.turno?'activo':'')).join('')+'</div>';
const caja=h=>`<div class="caja">${h}</div>`;
const mirar=caja('<div class="preg">📺 ¡Miren la tele!</div>');

/* ---------- votaciones (se usa en varios juegos) ---------- */
function abrirVoto(){ S.fase='voto'; S.fin=0; S.votos={}; S.votaron=[]; }
function votar(d,validos,alTerminar){
  if(S.fase!=='voto'||d.ronda!==S.ronda||!jugadores[d.id]||!validos(d.id).includes(d.v)) return false;
  S.votos[d.id]=d.v;
  if(!S.votaron.includes(d.id)) S.votaron.push(d.id);
  if(!S.en.includes(d.id)) S.en.push(d.id);
  pitar(660,.12);
  if(jugando().every(id=>S.votaron.includes(id)||!validos(id).length)) alTerminar();
}
const conteo=()=>Object.values(S.votos).reduce((c,v)=>(c[v]=(c[v]||0)+1,c),{});
const barras=(filas)=>{const max=Math.max(1,...filas.map(f=>f[1]));return `<div class="votos">${filas.map(([t,n])=>`<div><span class="barra" style="width:${n/max*100}%"></span><span>${t}</span><b>${n}</b></div>`).join('')}</div>`;};
const celVoto=(s,opciones,pregunta)=>{
  if(!opciones.length) return mirar;
  const ya=s.votaron.includes(yo);
  return caja(`<b>${pregunta}</b><div class="${opciones.length>6?'rejilla':'mando-p'}">${opciones.map(([v,t])=>`<button class="grande ${miVoto===s.ronda+'|'+v?'activo':''}" data-voto="${esc(v)}">${t}</button>`).join('')}</div><span class="nota">${ya?'✅ Voto enviado (puedes cambiarlo)':'Toca una opción'}</span>`);
};

/* quién está anotado pero no ha entrado con su celular */
const faltan=s=>{
  const no=listaJ().filter(j=>!s.en.includes(j.id)), si=listaJ().length-no.length;
  return `<p class="nota">📱 ${si} celular${si===1?'':'es'} conectado${si===1?'':'s'}${si<3?' · mínimo 3':''}${no.length?'. Falta que entren con su celular: <b>'+no.map(j=>esc(j.nombre)).join(', ')+'</b>':''}</p>`;
};

const J={};

/* ================= El impostor ================= */
J.impostor={t:'🕵️ El impostor',
  nueva(){ S.fase='listo'; },
  oculta:true,
  clave:()=>S.fase==='listo'?'':`${S.secreto} · Impostor: ${S.impostores.map(nombre).join(' y ')}`,
  repartir(){
    const l=jugando(); if(l.length<3){ avisoTele('Faltan celulares: el impostor necesita mínimo 3 celulares conectados.'); return false; }
    const n=Math.min(S.num||1,Math.floor((l.length-1)/2))||1;
    S.impostores=mezclar(l).slice(0,n);
    S.secreto=sacar('impostor');
    S.pista=S.conPista?catActual('impostor'):'';
    S.cartas=Object.fromEntries(l.map(id=>[id,S.impostores.includes(id)?'IMPOSTOR':S.secreto]));
    S.orden=mezclar(l); S.fase='cartas'; S.fin=0; S.ronda=Date.now(); S.resultado=null;
  },
  accion(a,v){
    if(a==='num'){ S.num=[1,2,3].includes(Number(v))?Number(v):1; }
    else if(a==='pista'){ S.conPista=!S.conPista; }
    else if(a==='repartir') return this.repartir();
    else if(a==='debate'&&S.fase==='cartas') reloj('debate',180);
    else if(a==='votar'&&(S.fase==='debate'||S.fase==='cartas')) abrirVoto();
    else if(a==='revelar'&&S.fase==='voto') this.revelar();
    else return false;
  },
  fin(){ abrirVoto(); pitar(220,.9); },
  revelar(){
    const c=conteo(), max=Math.max(0,...Object.values(c)), mas=Object.keys(c).filter(k=>c[k]===max);
    const atrapado=max>0&&mas.length===1&&S.impostores.includes(mas[0]);
    S.impostores.filter(id=>jugadores[id]).forEach(id=>{ if(!atrapado) punto(id,'Impostor',2); });
    if(atrapado) Object.keys(S.cartas).filter(id=>!S.impostores.includes(id)&&jugadores[id]).forEach(id=>punto(id,'Impostor',1));
    S.resultado={atrapado,impostores:S.impostores,palabra:S.secreto,votos:c}; S.fase='fin'; S.fin=0; sonar('redoble');
  },
  recibir(d){ if(d.t==='voto') return votar(d,id=>Object.keys(S.cartas).filter(x=>x!==id),()=>this.revelar()); return false; },
  tele(){
    let h=titulo(this.t,S.fase==='listo'?'':catActual('impostor'));
    if(S.fase==='listo') { const n=jugando().length; return h+grande(n<3?'Entren con su celular':'¡Listos para repartir!')+sub(n<3?`Falta${n<2?'n':''} ${3-n} celular${n<2?'es':''} (mínimo 3)`:`${n} celulares conectados`)+fichas(listaJ().map(j=>j.id),jugando()); }
    if(S.fase==='cartas') return h+grande('🤫 Miren su celular en secreto')+sub('Por turnos, digan una palabra relacionada')+`<div class="fila">${S.orden.map((id,i)=>`<span class="chapa">${i+1}. ${esc(nombre(id))}</span>`).join('')}</div>`;
    if(S.fase==='debate') return h+grande('¿Quién es el impostor?')+cuenta()+sub('¡A debatir! Cada uno dice una palabra');
    if(S.fase==='voto') return h+grande('🗳 Voten en el celular')+votaron(Object.keys(S.cartas));
    const r=S.resultado;
    return h+grande(r.atrapado?'🎯 ¡Lo atraparon!':'😈 ¡El impostor se salvó!')+sub('Era: '+r.impostores.map(id=>esc(nombre(id))).join(' y ')+' · La palabra: '+esc(r.palabra))+
      barras(Object.entries(r.votos).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([id,n])=>[esc(nombre(id)),n]));
  },
  mando(s,b){
    let h='<div class="fila">'+b('num',1,'1 impostor',(s.num||1)===1?'activo':'')+b('num',2,'2 impostores',s.num===2?'activo':'')+b('num',3,'3 impostores',s.num===3?'activo':'')+b('pista','','💡 Pista al impostor',s.conPista?'activo':'')+b('repartir','',s.fase==='listo'?'🃏 Repartir palabras':'🃏 Nueva palabra','oro')+'</div><div class="fila">';
    if(s.fase==='cartas') h+=b('debate','','⏱ Empezar debate (3 min)');
    if(s.fase==='cartas'||s.fase==='debate') h+=b('votar','','🗳 Votar ya','verde');
    if(s.fase==='voto') h+=b('revelar','','👀 Revelar','oro');
    return h+'</div>'+(s.fase==='listo'?faltan(s):'');
  },
  cel(s){
    const carta=s.cartas[yo];
    if(!carta) return caja('🕵️ Espera la próxima ronda…');
    const tarjeta=`<details class="caja secreto"><summary>👁 Toca para ver tu palabra</summary><div class="preg">${carta==='IMPOSTOR'?'<span style="color:#ff7a8a">🕵️ IMPOSTOR</span>':esc(carta)}</div>${carta==='IMPOSTOR'&&s.pista?'<span class="nota">Pista: '+esc(s.pista)+'</span>':''}</details>`;
    if(s.fase==='voto') return tarjeta+celVoto(s,Object.keys(s.cartas).filter(id=>id!==yo).map(id=>[id,esc(nombre(id))]),'¿Quién es el impostor?');
    return s.fase==='fin'?mirar:tarjeta;
  }
};

/* ================= ¿Quién es más probable? ================= */
J.probable={t:'👉 ¿Quién es más probable?',
  nueva(){ S.secreto=''; S.texto=sacar('probable'); S.resultado=null; abrirVoto(); },
  revelar(){ S.resultado=conteo(); const max=Math.max(0,...Object.values(S.resultado));
    Object.keys(S.resultado).filter(id=>S.resultado[id]===max&&max>0).forEach(id=>S.coronas[id]=(S.coronas[id]||0)+1);
    S.fase='fin'; pitar(990,.4); },
  accion(a){ if(a==='revelar'&&S.fase==='voto') this.revelar(); else return false; },
  recibir(d){ if(d.t==='voto') return votar(d,()=>listaJ().map(j=>j.id),()=>this.revelar()); return false; },
  tele(){
    let h=titulo(this.t)+grande('¿Quién es más probable que '+esc(S.texto)+'?');
    if(S.fase==='voto') return h+sub('Voten en el celular')+votaron(jugando());
    const f=Object.entries(S.resultado).sort((a,b)=>b[1]-a[1]);
    return h+sub(f.length?'👑 '+f.filter(x=>x[1]===f[0][1]).map(x=>esc(nombre(x[0]))).join(' y '):'Nadie votó')+barras(f.slice(0,6).map(([id,n])=>[esc(nombre(id))+(S.coronas[id]?` · 👑${S.coronas[id]}`:''),n]));
  },
  mando(s,b){ return '<div class="fila">'+(s.fase==='voto'?b('revelar','','👀 Mostrar votos','oro'):'')+b('sig','','⏭ Siguiente')+'</div>'; },
  cel(s){ return s.fase==='voto'?caja('<b>¿Quién es más probable que '+esc(s.texto)+'?</b>')+celVoto(s,listaJ().map(j=>[j.id,esc(j.nombre)]),'Tu voto'):mirar; }
};

/* ================= ¿Qué prefieres? ================= */
J.prefiero={t:'🤔 ¿Qué prefieres?',
  nueva(){ S.opciones=sacar('prefiero').split('~'); S.resultado=null; abrirVoto(); },
  revelar(){
    const c=conteo(), a=c.a||0, b=c.b||0, gana=a===b?'':a>b?'a':'b';
    if(gana) Object.keys(S.votos).filter(id=>S.votos[id]===gana&&jugadores[id]).forEach(id=>punto(id,'Qué prefieres',1));
    S.resultado={a,b,gana}; S.fase='fin'; pitar(990,.4);
  },
  accion(a){ if(a==='revelar'&&S.fase==='voto') this.revelar(); else return false; },
  recibir(d){ if(d.t==='voto') return votar(d,()=>['a','b'],()=>this.revelar()); return false; },
  tele(){
    const h=titulo(this.t)+`<div class="dos"><div class="a">🅰️ ${esc(S.opciones[0])}</div><div class="b">🅱️ ${esc(S.opciones[1])}</div></div>`;
    if(S.fase==='voto') return h+sub('Debatan y voten')+votaron(jugando());
    const r=S.resultado;
    return h+barras([['🅰️',r.a],['🅱️',r.b]])+sub(r.gana?'+1 a la mayoría':'¡Empate!');
  },
  mando(s,b){ return '<div class="fila">'+(s.fase==='voto'?b('revelar','','👀 Mostrar resultado','oro'):'')+b('sig','','⏭ Siguiente')+'</div>'; },
  cel(s){ return s.fase==='voto'?celVoto(s,[['a','🅰️ '+esc(s.opciones[0])],['b','🅱️ '+esc(s.opciones[1])]],'¿Qué prefieres?'):mirar; }
};

/* ================= Tabú ================= */
J.tabu={t:'🚫 Tabú',
  nueva(){ turnoValido(); S.fase='listo'; S.aciertos=0; },
  carta(){ const [p,no]=sacar('tabu').split('~'); S.cartas={[S.turno]:{p,no}}; S.ronda=Date.now(); },
  accion(a,v){
    if(a==='turno'&&jugadores[v]){ S.turno=v; S.fin=0; S.fase='listo'; S.cartas={}; }
    else if(a==='empezar'&&S.fase==='listo'&&jugadores[S.turno]){ S.aciertos=0; this.carta(); reloj('corre',60); pitar(880,.15); }
    else if(a==='bien'&&S.fase==='corre'){ S.aciertos++; punto(S.turno,'Tabú',1); pitar(1100,.15); this.carta(); }
    else if(a==='mal'&&S.fase==='corre'){ punto(S.turno,'Tabú',-1); sonar('mal'); this.carta(); }
    else if(a==='paso'&&S.fase==='corre'){ pitar(500,.15); this.carta(); }
    else return false;
  },
  clave:()=>S.cartas[S.turno]?.p||'',
  sig(){ turnoSiguiente(); },
  fin(){ S.fase='fin'; S.cartas={}; pitar(220,.9); },
  recibir(d){ if(d.t==='tabu'&&d.id===S.turno&&d.ronda===S.ronda) return this.accion(['bien','mal','paso'].includes(d.v)?d.v:'paso'); return false; },
  tele(){
    let h=titulo(this.t)+sub('Describe: '+cara(S.turno)+esc(nombre(S.turno)));
    if(S.fase==='listo') return h+grande('Tu palabra sale en tu celular')+sub('Tienes 60 segundos');
    if(S.fase==='corre') return h+cuenta()+grande('Aciertos: '+S.aciertos);
    return h+grande('⏰ ¡Tiempo!')+sub(S.aciertos+' aciertos');
  },
  mando(s,b){
    let h=botonesTurno(s,b)+'<div class="fila">';
    if(s.fase==='listo') h+=b('empezar','','▶ Empezar 60 segundos','oro');
    if(s.fase==='corre') h+=b('bien','','✅ Correcto (+1)','verde')+b('paso','','⏭ Pasar','oro')+b('mal','','📢 Dijo prohibida (−1)','rojo');
    return h+b('sig','','⏭ Siguiente jugador')+'</div>';
  },
  cel(s){
    const c=s.cartas[yo];
    if(!c) return s.turno===yo?caja('<div class="preg">Te toca describir. Espera el inicio…</div>'):mirar;
    return caja(`<div class="preg">${esc(c.p)}</div><b>No puedes decir:</b><div class="prohibidas">${c.no.split(',').map(x=>esc(x.trim())).join('<br>')}</div><button class="grande verde" data-tabu="bien">✅ Correcto</button><button class="grande oro" data-tabu="paso">⏭ Pasar</button><button class="grande rojo" data-tabu="mal">📢 Dije una prohibida (−1)</button>`);
  }
};

/* ================= Mímica o dibujo ================= */
let papel={h:1000,t:[]};   // trazos que van llegando del celular
J.mimica={t:'🎭 Mímica o dibujo',
  clave:()=>S.secreto,
  nueva(){
    turnoValido(); S.fase='listo'; papel={h:1000,t:[]}; const reto=sacar('mimica'), real=S.real, dib=real.includes('Dibujo');
    S.dib=dib; S.secreto=(dib?'Dibuja ':'Haz la mímica de ')+reto+', '+sacar('retos'); S.real=real;
    S.cartas=jugadores[S.turno]?{[S.turno]:S.secreto}:{};
  },
  accion(a,v){
    if(a==='turno'&&jugadores[v]){ S.turno=v; nuevaPregunta(); }
    else if(a==='empezar'&&S.fase==='listo'&&jugadores[S.turno]){ reloj('corre',45); pitar(880,.15); }
    else if(a==='bien'&&(S.fase==='corre'||S.fase==='juzga')){ punto(S.turno,'Mímica y dibujo',1); S.fase='fin'; S.fin=0; S.logro=true; pitar(1100,.3); }
    else if(a==='mal'&&(S.fase==='corre'||S.fase==='juzga')){ S.fase='fin'; S.fin=0; S.logro=false; pitar(150,.7); }
    else return false;
  },
  sig(){ turnoSiguiente(); },
  fin(){ S.fase='juzga'; pitar(220,.9); },
  recibir(d){
    if(d.t!=='trazo'||!S.dib||!['corre','juzga'].includes(S.fase)||d.id!==S.turno||d.ronda!==S.ronda) return false;
    const n=d.n|0; if(n<0||n>500) return false;
    papel.h=Math.max(300,Math.min(3500,Number(d.h)||1000));
    if(d.corta) papel.t.length=Math.min(n,papel.t.length);
    else if(Array.isArray(d.p)&&d.p.length<9000&&d.p.every(Number.isFinite)){
      while(papel.t.length<=n) papel.t.push({c:COLORES[0],p:[]});
      const x=papel.t[n], i=(d.i|0)*2;
      if(COLORES.includes(d.c)) x.c=d.c;
      if(i<=x.p.length){ if(d.todo||i+d.p.length>x.p.length) x.p=[...x.p.slice(0,i),...d.p]; }   // lo repetido o atrasado no daña el trazo
    }
    this.pintado(); return false;   // el dibujo no viaja de vuelta a los celulares
  },
  pintado(){ const c=$('lienzo-tv'); if(c) dibujarEn(c,papel.t,papel.h,1100); },
  tele(){
    let h=titulo(this.t,catActual('mimica'))+sub('Turno de '+cara(S.turno)+esc(nombre(S.turno)));
    if(S.fase==='listo') return h+grande('El reto sale en tu celular 🤫');
    if(S.dib) h=`<div class="turno" style="font-size:4vh">🎨 ${cara(S.turno)}${esc(nombre(S.turno))}${S.fase==='corre'?` · ⏱ <span data-seg>${resta()}</span>`:''}</div><canvas class="foto" id="lienzo-tv"></canvas>`;
    if(S.fase==='corre') return S.dib?h:h+cuenta();
    if(S.dib) return h+`<div class="turno" style="font-size:4vh">${S.fase==='juzga'?'⏰':S.logro?'✅ ¡Adivinaron!':'❌'} ${esc(S.secreto)}</div>`;
    if(S.fase==='juzga') return h+grande('⏰ ¡Tiempo!')+sub(esc(S.secreto));
    return h+grande(S.logro?'✅ ¡Adivinaron!':'❌ No adivinaron')+sub(esc(S.secreto));
  },
  mando(s,b){
    let h=botonesTurno(s,b)+'<div class="fila">';
    if(s.fase==='listo') h+=b('empezar','','▶ Empezar 45 segundos','oro');
    if(s.fase==='corre'||s.fase==='juzga') h+=b('bien','','✅ Adivinaron (+1)','verde')+b('mal','','❌ No','rojo');
    return h+b('sig','','⏭ Siguiente jugador')+'</div>';
  },
  cel(s){
    const c=s.cartas[yo];
    if(!c) return mirar;
    return caja(`<div class="preg">${esc(c)}</div><span class="nota">${s.dib?(s.fase==='corre'?'Dibuja: todos lo ven en vivo en la tele':'Gira el celular: se dibuja más grande y se ve mejor en la tele'):'Actúa sin hablar'}</span>`);
  },
  pizarra(s){ return !!(s.dib&&s.fase==='corre'&&s.cartas[yo]); }
};

/* ================= La bomba ================= */
let bombaDura=1, hilos=null, latido=0;
const avance=()=>Math.min(1,Math.max(0,1-(S.fin-Date.now())/bombaDura));
/* música de suspenso hecha en el momento: sube con la bomba y se acelera en los últimos 20 segundos */
function suspenso(){
  callaSuspenso();
  if(audio?.state!=='running') return;
  const m=audio.createGain(), f=audio.createBiquadFilter(), ag=audio.createGain(), o=[];
  m.gain.value=0; f.type='lowpass'; f.frequency.value=140; ag.gain.value=0;
  f.connect(m); ag.connect(m); m.connect(audio.destination);
  for(const [hz,tipo,a] of [[55,'sawtooth',f],[58.3,'sawtooth',f],[82.4,'triangle',f],[415,'triangle',ag],[440,'triangle',ag]]){ const x=audio.createOscillator(); x.type=tipo; x.frequency.value=hz; x.connect(a); x.start(); o.push(x); }
  hilos={m,f,ag,o}; latido=audio.currentTime+.2;
}
function callaSuspenso(){ if(!hilos) return; const {m,o}=hilos; hilos=null; m.gain.cancelScheduledValues(audio.currentTime); m.gain.setTargetAtTime(0,audio.currentTime,.05); o.forEach(x=>x.stop(audio.currentTime+.4)); }
function golpe(t,hz,vol,dur){
  const o=audio.createOscillator(), g=audio.createGain();
  o.frequency.setValueAtTime(hz,t); o.frequency.exponentialRampToValueAtTime(Math.max(30,hz*.4),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(hilos.m); o.start(t); o.stop(t+dur);
}
function tensar(){
  if(!hilos) return;
  const t=audio.currentTime, p=avance(), u=Math.max(0,1-(S.fin-Date.now())/20000);   // u: los últimos 20 segundos
  hilos.m.gain.setTargetAtTime(.22+.2*p+.25*u,t,.3);
  hilos.f.frequency.setTargetAtTime(140+350*p+900*u,t,.3);
  hilos.ag.gain.setTargetAtTime(.02*p+.16*u,t,.3);
  hilos.o[3].frequency.setTargetAtTime(415*(1+u),t,.3); hilos.o[4].frequency.setTargetAtTime(440*(1+u),t,.3);
  if(latido<t-.5) latido=t;
  while(latido<t+.25){
    const paso=u?.62-.44*u:1.25-.55*p;
    golpe(latido,95,1,.22); golpe(latido+paso*.28,75,.6,.2);
    if(u) golpe(latido+paso/2,1300+700*u,.12,.05);
    latido+=paso;
  }
}
function explota(){
  if(audio?.state!=='running') return;
  const t=audio.currentTime, n=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate), d=n.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/audio.sampleRate*2.6);
  const s=audio.createBufferSource(), f=audio.createBiquadFilter(), g=audio.createGain();
  s.buffer=n; f.type='lowpass'; f.frequency.setValueAtTime(3500,t); f.frequency.exponentialRampToValueAtTime(90,t+1.6); g.gain.value=.9;
  s.connect(f).connect(g).connect(audio.destination); s.start();
}
const BOMBA=`<svg viewBox="0 0 200 220"><path d="M128 52C140 20 165 40 172 14" fill="none" stroke="#c9a06a" stroke-width="7" stroke-linecap="round"/><g class="chispa"><circle cx="172" cy="14" r="13" fill="#ff8a1f"/><circle cx="172" cy="14" r="7" fill="#fff3a8"/></g><rect x="102" y="42" width="42" height="26" rx="6" transform="rotate(22 123 55)" fill="#4a4f66"/><circle cx="94" cy="132" r="78" fill="#3a3f63"/><circle cx="94" cy="132" r="78" fill="none" stroke="#15172a" stroke-width="5"/><ellipse cx="62" cy="98" rx="20" ry="13" transform="rotate(-38 62 98)" fill="#ffffff55"/><circle cx="70" cy="136" r="13" fill="#fff"/><circle cx="118" cy="136" r="13" fill="#fff"/><circle cx="73" cy="139" r="6" fill="#111"/><circle cx="115" cy="139" r="6" fill="#111"/><path d="M52 116l28 9M136 116l-28 9" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M72 172q22-16 44 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;
const tamano=()=>`transform:scale(${(.3+.7*avance()).toFixed(3)})`;
const REGLAS=['En cualquier parte','Al principio','Al final'];
J.bomba={t:'💣 La bomba',
  nueva(){ turnoValido(); S.fase='listo'; S.texto=sacar('bomba'); },
  accion(a,v){
    if(a==='turno'&&jugadores[v]) S.turno=v;
    else if(a==='empezar'&&S.fase!=='corre'){ if(S.fase==='fin') this.nueva(); bombaDura=60000+Math.random()*60000; reloj('corre',bombaDura/1000); suspenso(); }
    else if(a==='regla'&&S.fase!=='corre') S.regla=(Number(v)||0)%3;
    else if(a==='pasa'&&S.fase==='corre') turnoSiguiente();
    else if(a==='castigo'&&S.fase==='fin'&&!S.castigado&&jugadores[S.turno]){ S.castigado=true; punto(S.turno,'La bomba',-1); }
    else return false;
  },
  tic(){
    const b=$('bomba'); if(b){ b.style.transform=`scale(${(.3+.7*avance()).toFixed(3)})`; b.classList.toggle('nervios',S.fin-Date.now()<20000); }
    if(hilos) tensar();
  },
  callar:callaSuspenso,
  fin(){ S.fase='fin'; S.castigado=!!jugadores[S.turno]; if(S.castigado) punto(S.turno,'La bomba',-1); callaSuspenso(); explota(); sonar('boom'); },
  sig(){},
  tele(){
    let h=titulo(this.t);
    if(S.fase==='listo') return h+grande('💣 Digan una palabra con la sílaba…')+sub(REGLAS[S.regla||0]+' · pasen antes de que explote')+(S.turno?sub('Empieza '+esc(nombre(S.turno))):'');
    if(S.fase==='corre') return `<div class="ronda-bomba"><div><div class="silaba">${esc(S.texto)}</div>${sub(REGLAS[S.regla||0])}<div class="preg">${cara(S.turno)}${esc(nombre(S.turno))}</div></div><div class="sitio-bomba"><div id="bomba" style="${tamano()}">${BOMBA}</div></div></div>`;
    return h+'<div class="reloj pum">💥</div>'+grande(cara(S.turno)+'¡Le explotó a '+esc(nombre(S.turno))+'!')+(S.castigado?'<div class="castigo">−1 punto</div>':'');
  },
  mando(s,b){
    let h=botonesTurno(s,b)+(s.fase==='corre'?'':'<div class="fila">'+REGLAS.map((t,i)=>b('regla',i,t,(s.regla||0)===i?'activo':'')).join('')+'</div>')+'<div class="fila">';
    if(s.fase==='corre') h+=b('pasa','','✅ Dijo palabra → pasa','verde grande');
    else h+=b('empezar','',s.fase==='fin'?'💣 Otra bomba':'💣 Encender la bomba','oro')+b('sig','','🔤 Cambiar sílaba');
    return h+'</div>';
  },
  cel(){ return mirar; }
};

/* ================= Dos verdades y una mentira ================= */
J.verdades={t:'🤥 Dos verdades y una mentira',
  nueva(){ turnoValido(); S.fase='listo'; S.texto=sacar('verdades'); S.resultado=null; S.votos={}; S.votaron=[]; S.secreto=''; S.marcada=false; },
  accion(a,v){
    if(a==='turno'&&jugadores[v]){ S.turno=v; this.nueva(); S.ronda=Date.now(); }
    else if(a==='preparar'&&S.fase==='listo'){ reloj('prepara',20); pitar(880,.15); }
    else if(a==='empezar'&&(S.fase==='listo'||S.fase==='prepara')){ reloj('corre',30); pitar(880,.15); }
    else if(a==='votar'&&['listo','prepara','corre'].includes(S.fase)) abrirVoto();
    else if(a==='mentira'&&S.fase==='voto'&&['1','2','3'].includes(String(v))){
      const c=conteo(), bien=Object.keys(S.votos).filter(id=>S.votos[id]===String(v)&&jugadores[id]);
      bien.forEach(id=>punto(id,'Verdades y mentira',1));
      if(!bien.length&&jugadores[S.turno]) punto(S.turno,'Verdades y mentira',1);
      S.resultado={v:String(v),c,bien}; S.fase='fin'; pitar(990,.4);
    }else return false;
  },
  clave:()=>S.marcada?'La mentira es la frase '+S.secreto:'',
  sig(){ turnoSiguiente(); },
  fin(){ if(S.fase==='prepara') reloj('corre',30); else abrirVoto(); pitar(220,.9); },
  recibir(d){
    if(d.t==='mentira'&&d.id===S.turno&&d.ronda===S.ronda&&S.fase!=='fin'&&['1','2','3'].includes(d.v)){ S.secreto=d.v; S.marcada=true; this.cerrar(); return; }
    if(d.t==='voto') return votar(d,id=>id===S.turno?[]:['1','2','3'],()=>this.cerrar());
    return false;
  },
  /* cuando ya votaron todos y se sabe la mentira, se revela sola */
  cerrar(){
    const faltan=jugando().filter(id=>id!==S.turno&&!S.votaron.includes(id));
    if(S.fase==='voto'&&S.marcada&&S.votaron.length&&!faltan.length) this.accion('mentira',S.secreto);
  },
  tele(){
    let h=titulo(this.t)+sub('Turno de '+cara(S.turno)+esc(nombre(S.turno)));
    if(S.fase==='listo') return h+grande('Tema: '+esc(S.texto))+sub('Di 3 frases: 2 verdades y 1 mentira');
    if(S.fase==='prepara') return h+grande('Piensa tus 3 frases: '+esc(S.texto))+cuenta();
    if(S.fase==='corre') return h+grande('¡Háganle preguntas!')+cuenta();
    if(S.fase==='voto') return h+grande('🗳 ¿Cuál es la mentira? 1, 2 o 3')+votaron(jugando().filter(id=>id!==S.turno));
    const r=S.resultado;
    return h+grande('La mentira era la '+r.v)+barras([1,2,3].map(n=>['Frase '+n,r.c[n]||0]))+sub(r.bien.length?'+1 a '+r.bien.slice(0,8).map(id=>esc(nombre(id))).join(', ')+(r.bien.length>8?' y '+(r.bien.length-8)+' más':''):'¡Nadie adivinó! +1 a '+esc(nombre(S.turno)));
  },
  mando(s,b){
    let h=botonesTurno(s,b)+'<div class="fila">';
    if(s.fase==='listo') h+=b('preparar','','🧠 20 segundos para pensar','oro');
    if(s.fase==='listo'||s.fase==='prepara') h+=b('empezar','','⏱ 30 segundos de preguntas','oro');
    if(['listo','prepara','corre'].includes(s.fase)) h+=b('votar','','🗳 Votar ya','verde');
    if(s.fase==='voto') h+='<span class="nota">La mentira era:</span>'+[1,2,3].map(n=>b('mentira',n,'Frase '+n,'oro')).join('');
    return h+b('sig','','⏭ Siguiente jugador')+'</div>';
  },
  cel(s){
    if(s.turno===yo) return s.fase==='fin'?mirar:caja('<b>¿Cuál de tus 3 frases es la mentira?</b><span class="nota">Márcala en secreto</span>'+[1,2,3].map(n=>`<button class="grande ${miVoto===s.ronda+'|m'+n?'activo':''}" data-mentira="${n}">Frase ${n}</button>`).join(''));
    if(s.fase!=='voto') return mirar;
    return celVoto(s,[['1','Frase 1'],['2','Frase 2'],['3','Frase 3']],'¿Cuál es la mentira?');
  }
};

/* ================= Películas con emojis ================= */
J.emojis={t:'😀 Películas con emojis',
  nueva(){ const [e,t]=sacar('emojis').split('~'); Object.assign(S,{texto:e,secreto:t,item:'x',fase:'ver',pista:'',timbre:[],fuera:[],quien:'',ganador:'',veredicto:''}); },
  valor:s=>s.pista?1:2,
  clave:()=>S.secreto,
  accion(a){
    if(a==='pista'&&S.fase==='ver'){ const p=S.secreto.split(' '); S.pista=`${p.length} palabra${p.length>1?'s':''} · empieza por ${S.secreto[0]}`; }
    else return false;
  },
  tele(){
    return titulo(this.t)+`<div class="emojis">${S.texto.replace(/\{(\w+)\}/g,(m,k)=>window.ICONOS?.[k]||m)}</div>`+(S.pista&&S.fase!=='resp'?sub('💡 '+esc(S.pista)):'')+
      (S.fase==='resp'?grande(esc(S.secreto)):`<div class="chapa">Vale ${this.valor(S)} punto${this.valor(S)>1?'s':''}</div>`)+avisoTimbre();
  },
  mando(s,b){ return '<div class="fila">'+b('pista','','💡 Pista','oro')+b('resp','','👀 Mostrar respuesta')+b('sig','','⏭ Siguiente')+'</div>'+mandoTimbre(s,b); },
  cel(s){ return celTimbre(s); }
};

/* ================= Canta el reto ================= */
J.canta={t:'🎤 Canta el reto', banco:'canciones',
  nueva(){
    turnoValido();
    const cancion=sacar('canciones'), modos=banco('modos')['🎤 Modos'];
    Object.assign(S,{texto:azar(modos),secreto:cancion,item:'x',fase:'listo',timbre:[],fuera:[],quien:'',ganador:'',veredicto:''});
    S.cartas=jugadores[S.turno]?{[S.turno]:cancion}:{};
  },
  valor:()=>1,
  clave:()=>S.secreto,
  accion(a,v){
    if(a==='turno'&&jugadores[v]){ S.turno=v; nuevaPregunta(); }
    else if(a==='empezar'&&S.fase==='listo'&&jugadores[S.turno]){ reloj('ver',45); pitar(880,.15); }
    else return false;
  },
  sig(){ turnoSiguiente(); },
  fin(){ S.fase='resp'; sonar('mal'); },
  tele(){
    let h=titulo(this.t)+sub('Canta: '+cara(S.turno)+esc(nombre(S.turno)))+grande(esc(S.texto));
    if(S.fase==='listo') return h+sub('La canción sale en tu celular 🤫');
    if(S.fase==='ver'&&S.fin) h+=cuenta();
    if(S.fase==='resp') h+=sub('🎵 '+esc(S.secreto));
    return h+avisoTimbre();
  },
  mando(s,b){
    return botonesTurno(s,b)+'<div class="fila">'+(s.fase==='listo'?b('empezar','','▶ Empezar 45 segundos','oro'):'')+b('resp','','👀 Mostrar canción')+b('sig','','⏭ Siguiente cantante')+'</div>'+(s.fase==='listo'?'':mandoTimbre(s,b));
  },
  cel(s){
    if(s.turno===yo) return s.cartas[yo]?caja(`<b>Canta:</b><div class="preg">${esc(s.cartas[yo])}</div><span class="nota">${esc(s.texto)}. No digas el título.</span>`):mirar;
    return s.fase==='listo'?mirar:celTimbre(s);
  }
};

/* ================= Países y capitales ================= */
J.paises={t:'🌎 Países y capitales',
  nueva(){ const [p,c]=sacar('paises').split('~'); Object.assign(S,{texto:p,secreto:c,item:'x',fase:'ver',timbre:[],fuera:[],quien:'',ganador:'',veredicto:''}); },
  valor:()=>1,
  clave:()=>S.secreto,
  accion(){ return false; },
  tele(){
    return titulo(this.t,S.real)+grande(esc(S.texto))+sub(S.fase==='resp'?'🏛 '+esc(S.secreto):'¿Cuál es su capital?')+avisoTimbre();
  },
  mando(s,b){ return '<div class="fila">'+b('resp','','👀 Mostrar capital','oro')+b('sig','','⏭ Siguiente país')+'</div>'+mandoTimbre(s,b); },
  cel(s){ return celTimbre(s); }
};

/* ================= Adivina la bandera ================= */
const CUANTAS=5, SEG_BANDERA=10;
const PARECIDAS=[['Mónaco','Indonesia'],['Países Bajos','Luxemburgo'],['Australia','Nueva Zelanda']];
let bd={lista:[],rondas:[],resp:{}};
J.banderas={t:'🚩 Adivina la bandera',
  nueva(){
    const l=[]; for(let i=0;i<40&&l.length<CUANTAS;i++){ const p=sacar('banderas'); if(!l.some(x=>x.p===p)) l.push({p,cat:S.real}); }
    const todos=Object.values(banco('banderas')).flat();
    for(const x of l){
      const sirve=q=>q!==x.p&&!PARECIDAS.some(y=>y.includes(q)&&y.includes(x.p));
      const cerca=mezclar(banco('banderas')[x.cat].filter(sirve)).slice(0,2);
      x.ops=mezclar([x.p,...cerca,...mezclar(todos.filter(q=>sirve(q)&&!cerca.includes(q))).slice(0,1)]);
      new Image().src=bandera(x.p);
    }
    bd={lista:l,rondas:[],resp:{}};
    Object.assign(S,{real:'',fase:'listo',paso:0,opciones:[],votaron:[],aciertosB:{}});
  },
  poner(i){
    S.paso=i; S.opciones=bd.lista[i].ops; S.votaron=[]; S.ronda=Math.max(Date.now(),S.ronda+1); bd.rondas[i]=S.ronda;
    reloj('corre',SEG_BANDERA); pitar(880,.12);
  },
  avanza(){ if(S.paso<bd.lista.length-1) this.poner(S.paso+1); else reloj('cierre',1.2); },   // un momento para los celulares lentos
  fin(){ if(S.fase==='corre') this.avanza(); else if(S.fase==='cierre') this.terminar(); },
  terminar(){
    const n={}; for(const [id,r] of Object.entries(bd.resp)) if(jugadores[id]){ n[id]=bd.lista.filter((x,i)=>r[i]&&x.ops[r[i].v]===x.p).length; if(n[id]) punto(id,'Banderas',n[id]); }
    S.aciertosB=n; S.fase='fin'; S.fin=0; sonar('bien');
  },
  clave:()=>S.fase==='corre'?bd.lista[S.paso]?.p||'':'',
  accion(a){
    if(a!=='empezar'||S.fase==='corre'||S.fase==='cierre') return false;
    if(!jugando().length){ avisoTele('Entren con su celular para jugar banderas.'); return false; }
    if(S.fase==='fin') this.nueva();
    this.poner(0);
  },
  recibir(d){
    const i=bd.rondas.indexOf(d.ronda);
    if(d.t!=='voto'||i<0||!jugadores[d.id]||!['0','1','2','3'].includes(d.v)||!['corre','cierre'].includes(S.fase)) return false;
    const r=bd.resp[d.id]=bd.resp[d.id]||{}; if(r[i]) return false;   // solo vale la primera
    r[i]={v:Number(d.v),ms:Math.max(0,Date.now()-d.ronda)};
    if(!S.en.includes(d.id)) S.en.push(d.id);
    if(S.fase==='corre'&&i===S.paso){ S.votaron.push(d.id); if(jugando().every(id=>S.votaron.includes(id))) this.avanza(); }
  },
  tele(){
    if(S.fase==='listo') return titulo(this.t)+grande('5 banderas · 4 opciones')+sub('Respondan rápido en el celular')+fichas(listaJ().map(j=>j.id),jugando());
    if(S.fase==='cierre') return grande('🥁 Y los aciertos son…');
    if(S.fase==='corre') return `<div class="turno" style="font-size:4vh">Bandera ${S.paso+1} de ${CUANTAS} · ⏱ <span data-seg>${resta()}</span></div><img class="bandera" decoding="sync" src="${bandera(bd.lista[S.paso].p)}" alt=""><div class="opciones">${S.opciones.map((o,i)=>`<div class="op${i}">${esc(o)}</div>`).join('')}</div>`;
    const seg=id=>Object.values(bd.resp[id]||{}).reduce((n,x)=>n+x.ms,0)/1000;
    const filas=Object.entries(S.aciertosB).sort((a,b)=>b[1]-a[1]||seg(a[0])-seg(b[0]));
    return `<div class="turno">🚩 Aciertos</div><div class="tabla">${filas.map(([id,n],i)=>`<div><span>${n&&i<3?['🥇','🥈','🥉'][i]:'▫️'} ${cara(id)}${esc(nombre(id))}</span><b>${n} / ${CUANTAS}</b></div>`).join('')||'<div>Nadie respondió</div>'}</div><div class="soluciones">${bd.lista.map((x,i)=>{const k=Object.values(bd.resp).filter(r=>r[i]&&x.ops[r[i].v]===x.p).length;return `<div><img decoding="sync" src="${bandera(x.p)}" alt=""><b>${esc(x.p)}</b><span>✅ ${k}</span></div>`;}).join('')}</div>`;
  },
  mando(s,b){ return '<div class="fila">'+(s.fase==='corre'||s.fase==='cierre'?`<span class="nota">Bandera ${s.paso+1} de ${CUANTAS} · respondieron ${s.votaron.length}</span>`:b('empezar','',s.fase==='fin'?'🚩 Otras 5 banderas':'▶ Empezar las 5 banderas','oro grande'))+'</div>'+(s.fase==='listo'?faltan(s):''); },
  cel(s){
    if(s.fase==='fin'){ const n=s.aciertosB?.[yo]; return caja(`<div class="preg">${n===undefined?'📺 ¡Miren la tele!':n+' de '+CUANTAS+(n===CUANTAS?' 🏆 ¡Perfecto!':n?' 👏':' 😅')}</div>`); }
    if(s.fase!=='corre') return caja(`<div class="preg">${s.fase==='listo'?'🚩 Prepárate: 5 banderas seguidas':'🥁 Contando aciertos…'}</div>`);
    const mia=miVoto.startsWith(s.ronda+'|')?miVoto.split('|')[1]:'', ya=mia||s.votaron.includes(yo);
    return caja(`<b>Bandera ${s.paso+1} de ${CUANTAS}</b><div class="opciones-cel">${s.opciones.map((o,i)=>`<button class="op${i} ${mia===String(i)?'elegida':''}" ${ya?'disabled':''} data-voto="${i}">${esc(o)}</button>`).join('')}</div><span class="nota">${ya?'✅ Enviada. Mira la siguiente en la tele':'¿De qué país es la bandera de la tele?'}</span>`);
  }
};

window.EXTRA=J;
})();
