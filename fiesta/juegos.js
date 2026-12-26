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
const cuenta=()=>`<div class="reloj" style="font-size:18vh">${resta()}</div>`;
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

const J={};

/* ================= El impostor ================= */
J.impostor={t:'🕵️ El impostor',
  nueva(){ S.fase='listo'; },
  repartir(){
    const l=jugando(); if(l.length<3) return false;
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
    if(S.fase==='listo') return h+grande('Entren con su celular')+sub(`Impostores: ${S.num||1} · mínimo 3 jugadores`)+fichas(jugando(),jugando());
    if(S.fase==='cartas') return h+grande('🤫 Miren su celular en secreto')+sub('Por turnos, digan una palabra relacionada')+`<div class="fila">${S.orden.map((id,i)=>`<span class="chapa">${i+1}. ${esc(nombre(id))}</span>`).join('')}</div>`;
    if(S.fase==='debate') return h+grande('¿Quién es el impostor?')+cuenta()+sub('¡A debatir! Cada uno dice una palabra');
    if(S.fase==='voto') return h+grande('🗳 Voten en el celular')+fichas(Object.keys(S.cartas),S.votaron);
    const r=S.resultado;
    return h+grande(r.atrapado?'🎯 ¡Lo atraparon!':'😈 ¡El impostor se salvó!')+sub('Era: '+r.impostores.map(id=>esc(nombre(id))).join(' y ')+' · La palabra: '+esc(r.palabra))+
      barras(Object.entries(r.votos).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([id,n])=>[esc(nombre(id)),n]));
  },
  mando(s,b){
    let h='<div class="fila">'+b('num',1,'1 impostor',(s.num||1)===1?'activo':'')+b('num',2,'2 impostores',s.num===2?'activo':'')+b('num',3,'3 impostores',s.num===3?'activo':'')+b('pista','','💡 Pista al impostor',s.conPista?'activo':'')+b('repartir','',s.fase==='listo'?'🃏 Repartir palabras':'🃏 Nueva palabra','oro')+'</div><div class="fila">';
    if(s.fase==='cartas') h+=b('debate','','⏱ Empezar debate (3 min)');
    if(s.fase==='cartas'||s.fase==='debate') h+=b('votar','','🗳 Votar ya','verde');
    if(s.fase==='voto') h+=b('revelar','','👀 Revelar','oro');
    return h+'</div>'+(jugando().length<3&&s.en.length<3?'<p class="nota">Faltan jugadores conectados (mínimo 3).</p>':'');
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
    if(S.fase==='voto') return h+sub('🗳 Voten en el celular')+fichas(jugando(),S.votaron);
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
    if(S.fase==='voto') return h+sub('🗳 Debatan y voten')+fichas(jugando(),S.votaron);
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
J.mimica={t:'🎭 Mímica o dibujo',
  nueva(){
    turnoValido(); S.fase='listo'; S.dibujo=''; const reto=sacar('mimica'), real=S.real, dib=real.includes('Dibujo');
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
    if(d.t!=='dibujo'||!S.dib||S.fase!=='corre'||d.id!==S.turno||d.ronda!==S.ronda||!imagenValida(d.img)) return false;
    S.dibujo=d.img; pintarTele(); return false;   // el dibujo no viaja de vuelta a los celulares
  },
  tele(){
    let h=titulo(this.t,catActual('mimica'))+sub('Turno de '+cara(S.turno)+esc(nombre(S.turno)));
    if(S.fase==='listo') return h+grande('El reto sale en tu celular 🤫');
    if(S.dib&&S.dibujo) h+=`<img class="foto lienzo-tv" src="${S.dibujo}" alt="">`;
    if(S.fase==='corre') return h+(S.dib&&S.dibujo?sub('⏱ '+resta()):cuenta());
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
    return caja(`<div class="preg">${esc(c)}</div><span class="nota">${s.dib?(s.fase==='corre'?'Dibuja abajo: se ve en la tele':'Espera a que empiece el tiempo'):'Actúa sin hablar'}</span>`);
  },
  pizarra(s){ return !!(s.dib&&s.fase==='corre'&&s.cartas[yo]); }
};

/* ================= La bomba ================= */
let proximoTic=0;
const REGLAS=['En cualquier parte','Al principio','Al final'];
J.bomba={t:'💣 La bomba',
  nueva(){ turnoValido(); S.fase='listo'; S.texto=sacar('bomba'); },
  accion(a,v){
    if(a==='turno'&&jugadores[v]) S.turno=v;
    else if(a==='empezar'&&S.fase!=='corre'){ if(S.fase==='fin') this.nueva(); reloj('corre',12+Math.random()*23); proximoTic=0; }
    else if(a==='regla'&&S.fase!=='corre') S.regla=(Number(v)||0)%3;
    else if(a==='pasa'&&S.fase==='corre') turnoSiguiente();
    else if(a==='castigo'&&S.fase==='fin'&&!S.castigado&&jugadores[S.turno]){ S.castigado=true; punto(S.turno,'La bomba',-1); }
    else return false;
  },
  tic(){
    const falta=S.fin-Date.now();
    if(Date.now()>=proximoTic){ pitar(1500,.04); proximoTic=Date.now()+Math.max(140,Math.min(800,falta/15)); }
  },
  fin(){ S.fase='fin'; S.castigado=!!jugadores[S.turno]; if(S.castigado) punto(S.turno,'La bomba',-1); sonar('boom'); },
  sig(){},
  tele(){
    let h=titulo(this.t);
    if(S.fase==='listo') return h+grande('💣 Digan una palabra con la sílaba…')+sub(REGLAS[S.regla||0]+' · pasen antes de que explote')+(S.turno?sub('Empieza '+esc(nombre(S.turno))):'');
    if(S.fase==='corre') return h+`<div class="silaba">${esc(S.texto)}</div>`+sub(REGLAS[S.regla||0])+grande('💣 '+cara(S.turno)+esc(nombre(S.turno)));
    return h+'<div class="reloj">💥</div>'+grande(cara(S.turno)+'¡Le explotó a '+esc(nombre(S.turno))+'!')+(S.castigado?'<div class="castigo">−1 punto</div>':'');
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
    if(S.fase==='voto') return h+grande('🗳 ¿Cuál es la mentira? 1, 2 o 3')+fichas(jugando().filter(id=>id!==S.turno),S.votaron);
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
  accion(){ return false; },
  tele(){
    return titulo(this.t,S.real)+grande(esc(S.texto))+sub(S.fase==='resp'?'🏛 '+esc(S.secreto):'¿Cuál es su capital?')+avisoTimbre();
  },
  mando(s,b){ return '<div class="fila">'+b('resp','','👀 Mostrar capital','oro')+b('sig','','⏭ Siguiente país')+'</div>'+mandoTimbre(s,b); },
  cel(s){ return celTimbre(s); }
};

window.EXTRA=J;
})();
