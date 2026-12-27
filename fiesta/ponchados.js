/* Ponchados para Juegos en Familia.
   Cada celular mueve a su muñeco y decide si lo tocó la pelota que ve (así esquivar es justo aunque el internet tarde).
   La tele lleva las pelotas, los corazones y los robots, y muestra el partido con un cuarto de segundo de retraso para que todo cuadre. */
(function(){
const SOLO=!!window.SOLO, C=window.CANCHA, U=window.MUNDOP, {lim,giro}=C, {PERS,EQ}=U, LISTA=Object.keys(PERS);
window.PREGUNTAS.ponchados={'Partido':['-']};
const ROBOTS=['Rayo','Cometa','Chispa','Trueno','Tornado','Pixel','Turbo','Lola','Max','Kiwi','Coco','Nube','Tigre','Luna'];
const VIDAS=3, MAXG=30, ORO=60, PREP=9, RETRASO=U.RETRASO, MAXBOLA=12;
const RUEDA=1,GUARDIA=2,CARGA=4,FUERTE=8,INMUNE=16;
/* con mucha gente: partido más largo, menos mensajes por segundo y un poco más de espera para que todo cuadre */
const tantos=n=>n>16, limite=n=>tantos(n)?240:180, RET=n=>tantos(n)?.38:.28, CADA=n=>tantos(n)?145:95;
/* dónde se paran los que salieron y los que celebran */
const enBanca=(k,eq,M)=>{ const p=Math.floor((M.X-1)/.95); return {x:(eq?1:-1)*(1.4+k%p*.95),z:-(M.Z+1.15+Math.floor(k/p)*.65)}; }, enFila=(k,n)=>{ const f=n>8?2:1, c=Math.ceil(n/f), i=Math.floor(k/f); return {x:(i-(c-1)/2)*1.05+(k%f)*.5,z:-(k%f)*1.1}; };
const azar=l=>l[Math.floor(Math.random()*l.length)], mezcla=l=>{ l=l.slice(); for(let i=l.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; } return l; };
const mmss=t=>{ t=Math.max(0,Math.ceil(t)); return Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); };
const carita=(per,k='')=>`<i class="pj ${k}" style="background-position:${LISTA.indexOf(per)/(LISTA.length-1)*100}% 0"></i>`;

document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#coliseo{position:fixed;inset:0;z-index:1;background:#20194d}#coliseo>canvas{width:100%;height:100%;display:block}
.en-coliseo #medio,.en-coliseo #tira,.en-coliseo #barra,.en-coliseo #tele header{position:relative;z-index:2}.en-coliseo #barra{background:#150f3fe6}
.en-coliseo #escena{text-shadow:0 .4vh 1.6vh #000c}
.en-coliseo #escena .panel{background:#150f3fd8;border-radius:3vh;padding:3vh 3vw;display:flex;flex-direction:column;gap:2vh;align-items:center;max-width:100%}
#escena .panel.final{align-self:flex-end;margin-left:auto;width:42vw;padding:2.2vh 1.6vw;gap:1.2vh}
.final .lado{width:100%;display:flex;flex-direction:column;gap:.6vh;font-size:2.9vh;font-weight:700}.final.muchos .lado{font-size:2.2vh;gap:.3vh}
.final .lado>div{display:flex;align-items:center;gap:.7vw;background:#ffffff1c;border-radius:1vh;padding:.35vh .9vw;border-left:.8vh solid var(--c);text-align:left}.final .nom{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.final b{color:#ffd86b}
.pj{display:inline-block;flex:none;width:1.7em;height:1.7em;border-radius:50%;background:#ffffff22 url(ponchados/caras.jpg?v=1) 0 0/${LISTA.length*100}% 100%;vertical-align:middle}
#coliseo .marca{position:absolute;top:2vh;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;font-weight:800;border-radius:1.6vh;overflow:hidden;box-shadow:0 .6vh 2vh #0006}
#coliseo .marca small{font-size:.62em;opacity:.9}#coliseo .marca>div{padding:.5vh 1.8vw;font-size:3.6vh;display:flex;align-items:center;gap:.8vw}#coliseo .marca .r0{background:${EQ[0].c}}#coliseo .marca .r1{background:${EQ[1].c}}#coliseo .marca .rel{background:#120c38;color:#ffd86b;font-variant-numeric:tabular-nums;min-width:8vw;justify-content:center}
#coliseo .lista{position:absolute;top:2vh;display:flex;flex-direction:column;gap:.45vh;width:18vw;font-size:2.3vh;font-weight:700}#coliseo .lista.l0{left:1.2vw}#coliseo .lista.l1{right:1.2vw}
#coliseo .lista>div{display:flex;align-items:center;gap:.5vw;background:#120c38c9;border-radius:.9vh;padding:.25vh .6vw;border-left:.6vh solid var(--c)}#coliseo .lista .nom{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#coliseo .lista .no{opacity:.45;filter:grayscale(1)}#coliseo .lista small{font-size:.72em;letter-spacing:-.05em}
#coliseo .lista.muchas{font-size:1.75vh;gap:.25vh;width:15vw}#coliseo .lista.muchas>div{padding:.1vh .5vw}
#escena .panel.final.tantos{width:56vw;gap:.8vh}.final.tantos .lado{display:grid;grid-template-columns:1fr 1fr;font-size:1.9vh;gap:.3vh .5vw}#escena .panel.gentio .chapa{font-size:2.1vh;padding:.5vh .9vw}#escena .panel.gentio .fila{gap:.7vh .6vw}
#coliseo .lista .cara,#coliseo .lista .ini{flex:none;width:1.5em;height:1.5em;font-size:.85em;margin:0;border-width:1px}
#coliseo .rotulo,#guante .rotulo{position:absolute;left:50%;bottom:5vh;transform:translate(-50%,3vh);opacity:0;background:linear-gradient(90deg,#e63946,#c02a8c);border-radius:1.4vh;padding:1vh 2.4vw;font-size:4.4vh;font-weight:800;transition:all .25s;white-space:nowrap}
#coliseo .rotulo.ya{opacity:1;transform:translate(-50%,0)}
.cuenta{position:absolute;left:0;right:0;top:26%;text-align:center;font-weight:800;font-size:22vmin;line-height:1;color:#ffd86b;text-shadow:0 .5vmin 3vmin #000c;pointer-events:none}
#guante{position:fixed;inset:0;z-index:7;background:#20194d;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;overflow:hidden;font-weight:800}
#guante>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#guante .arriba{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));pointer-events:none;text-shadow:0 2px 6px #000a}
#guante .cora{font-size:25px;letter-spacing:-2px;background:#120c3899;border-radius:14px;padding:3px 12px;transition:transform .2s}#guante .cora.pum{transform:scale(1.35)}
#guante .cora s{text-decoration:none;opacity:.25;filter:grayscale(1)}
#guante .marca2{display:flex;border-radius:12px;overflow:hidden;font-size:19px;line-height:1.7}#guante .marca2 b{padding:0 12px}#guante .marca2 .r0{background:${EQ[0].c}}#guante .marca2 .r1{background:${EQ[1].c}}#guante .marca2 .rel{background:#120c38;color:#ffd86b;font-variant-numeric:tabular-nums}
#guante .salir{pointer-events:auto;background:#120c3899;padding:8px 13px}
#guante .aviso{position:absolute;left:0;right:0;top:max(54px,13%);text-align:center;font-size:clamp(18px,5.4vmin,30px);line-height:1.15;color:#fff;text-shadow:0 3px 10px #000c;pointer-events:none;padding:0 12px}
#guante .borde{position:absolute;inset:0;pointer-events:none;transition:box-shadow .15s}#guante .borde.ojo{box-shadow:inset 0 0 70px #ff9f1caa}#guante .borde.pum{box-shadow:inset 0 0 130px #ff2b3dee;transition:none}
#guante .zona{position:absolute;left:0;bottom:0;width:50%;height:78%;touch-action:none}
#guante .palanca{position:absolute;width:128px;height:128px;margin:-64px;border-radius:50%;background:#120c3866;border:2px solid #fff5;pointer-events:none}#guante .palanca i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;border-radius:50%;background:#ffffffd0}
#guante .bot{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;touch-action:none;border:3px solid #fff8;background:#120c3899;line-height:1.05;text-shadow:0 1px 4px #000a;padding:0}
#guante .bot span,#guante .bot small{pointer-events:none}#guante .bot small{font-size:13px}
#guante .lanza{width:124px;height:124px;right:calc(max(18px,env(safe-area-inset-right)));bottom:calc(max(20px,env(safe-area-inset-bottom)));font-size:46px;--p:0;background:conic-gradient(#ff4d2e calc(var(--p)*360deg),#0000 0),#1c7d49dd}
#guante .lanza.con{background:conic-gradient(#ff4d2e calc(var(--p)*360deg),#0000 0),#120c3870;border-color:#ffe27a88}#guante .lanza.con small{font-size:11px}#guante .lanza.con span{font-size:34px}
#guante .rueda{width:84px;height:84px;right:calc(max(18px,env(safe-area-inset-right)) + 134px);bottom:calc(max(20px,env(safe-area-inset-bottom)) + 4px);font-size:32px;--q:0;background:conic-gradient(#000a calc(var(--q)*360deg),#0000 0),#2458c9dd}
#guante .rueda.ya{border-color:#ffe27a;animation:late .25s infinite alternate}@keyframes late{to{transform:scale(1.13)}}
#guante .bot.usa{filter:brightness(1.35)}
#guante .anima{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);font-size:22px;background:#ffd86b;color:#2a1500}
#guante.afuera .bot,#guante.afuera .zona,#guante.afuera .palanca,#guante.quieto .bot,#guante.quieto .arriba,#guante.quieto .palanca,#guante.quieto .anima{display:none}
.colores{display:grid;grid-template-columns:1fr 1fr .8fr;gap:8px;width:100%}.colores button{background:var(--c);padding:8px 4px;line-height:1.15;border:3px solid #fff0;font-size:18px}.colores button.activo{border-color:#ffe27a}.colores button:disabled{opacity:.35}.colores small{display:block;font-size:12px;opacity:.9}
.escoge{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;width:100%}.escoge button{padding:3px 0 4px;font-size:12px;line-height:1.1;display:flex;flex-direction:column;align-items:center;gap:2px;border-radius:14px;min-width:0}.escoge .pj{width:min(46px,12vw);height:min(46px,12vw)}.escoge button.activo{background:#ffd86b;color:#2a1500}.escoge button:disabled{opacity:.3}
@media (orientation:portrait){#guante .lanza{bottom:calc(max(34px,env(safe-area-inset-bottom)))}#guante .rueda{right:calc(max(18px,env(safe-area-inset-right)) + 100px);bottom:calc(max(34px,env(safe-area-inset-bottom)) + 112px)}#guante .zona{height:60%}#guante .cora{font-size:20px}}
`}));

/* ================= sonidos ================= */
let ruidoB=null, vozIdx=null, hablaHasta=0, musicaP=null;
const suena=()=>typeof audio!=='undefined'&&audio?.state==='running';
function soplo(tipo,f0,f1,dur,vol,Q=.8){ if(!suena()) return; const A=audio, t=A.currentTime; if(!ruidoB){ ruidoB=A.createBuffer(1,A.sampleRate,A.sampleRate); const d=ruidoB.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } const n=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); n.buffer=ruidoB; n.loop=true; b.type=tipo; b.Q.value=Q; b.frequency.setValueAtTime(f0,t); b.frequency.exponentialRampToValueAtTime(f1,t+dur); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+Math.min(.02,dur*.2)); g.gain.exponentialRampToValueAtTime(.0008,t+dur); n.connect(b).connect(g).connect(A.destination); n.start(t,Math.random()*.5); n.stop(t+dur+.05); }
function tono(f0,f1,dur,vol,tipo='sine',en=0){ if(!suena()) return; const A=audio, t=A.currentTime+en, o=A.createOscillator(), g=A.createGain(); o.type=tipo; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+dur); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0008,t+dur); o.connect(g).connect(A.destination); o.start(t); o.stop(t+dur+.02); }
const son={
  tiro:f=>soplo('bandpass',500,f?2600:1700,.2,f?.3:.18,1.2),
  bote:f=>{ const v=lim(f/11,.05,.8); tono(190,85,.11,.28*v); soplo('lowpass',900,200,.06,.2*v); },
  golpe:f=>{ const v=lim(f/20,.4,1); tono(230,60,.2,.5*v); soplo('lowpass',2600,250,.13,.6*v); publicoGrita(.10+.08*v); },
  atrapa:()=>{ soplo('bandpass',1500,700,.07,.5,.7); tono(520,1050,.16,.14,'triangle',.05); publicoGrita(.16); },
  salva:()=>{ [523,659,880].forEach((f,i)=>tono(f,f*1.01,.16,.13,'triangle',i*.08)); publicoGrita(.14); },
  coge:()=>tono(330,520,.08,.1,'triangle'),
  pito:()=>{ for(const e of [0,.16]) for(const f of [2100,2230]) tono(f,f*1.01,e?.45:.12,.09,'square',e); }
};
function publicoGrita(v){ soplo('bandpass',520,900,1.1,v,.5); soplo('bandpass',1300,1000,.9,v*.45,.7); }
function hablar(tipo,forzar){ if(!vozIdx||!suena()) return; const t=Date.now(); if(t<hablaHasta&&!forzar) return; const v=azar(vozIdx[tipo]||[]); if(!v) return; hablaHasta=t+v[1]*1000+(forzar?400:2200); bufer('ponchados-voz2.mp3').then(b=>{ if(!b) return; const n=audio.createBufferSource(); n.buffer=b; n.connect(audio.destination); n.start(0,v[0],v[1]); }); }
async function musica(si){ if(!suena()) return; if(!musicaP){ if(!si) return; musicaP={}; const b=await bufer('carrera-musica.mp3'); if(!b){ musicaP=null; return; } const n=audio.createBufferSource(), g=audio.createGain(); g.gain.value=0; n.buffer=b; n.loop=true; n.playbackRate.value=.94; n.connect(g).connect(audio.destination); n.start(); musicaP={g}; } musicaP.g?.gain.setTargetAtTime(si&&S.musica?(Date.now()<hablaHasta?.045:.1):0,audio.currentTime,.3); }

/* ================= pelotas: solo se mandan los cambios y cada aparato calcula el vuelo exacto ================= */
const r2=x=>Math.round(x*1000)/1000;
const ficha=(seq,te,b)=>({seq,te:Math.round(te*1000)/1000,x:r2(b.x),y:r2(b.y),z:r2(b.z),vx:r2(b.vx||0),vy:r2(b.vy||0),vz:r2(b.vz||0),due:b.due??-1,viva:b.viva||0,de:b.de??-1});
const inicioDe=(k,ronda)=>-20-((k+ronda)%2)/1000;   // unas pelotas del centro ruedan hacia un lado y otras hacia el otro
const enPapel=(k,R)=>[k,R.seq,Math.round(R.te*1000),...['x','y','z','vx','vy','vz'].map(q=>Math.round(R[q]*1000)),R.due,R.viva,R.de];
const delPapel=n=>({seq:n[1],te:n[2]/1000,x:n[3]/1000,y:n[4]/1000,z:n[5]/1000,vx:n[6]/1000,vy:n[7]/1000,vz:n[8]/1000,due:n[9],viva:n[10],de:n[11]});
const nuevaVista=(R,np)=>({R,b:{...R,te:Math.round(R.te*1000)},t:R.te,bote:0,np});
function avanza(v,t,M,paso){ if(v.b.due>=0){ v.t=t; return; } let n=0; while(v.t+.01<=t&&n++<1500){ v.t+=.01; const f=C.volar(v.b,.01,M); if(f>v.bote) v.bote=f; if(paso&&paso(v.b,v.t)) return; } }
/* dibuja las pelotas a la hora tr */
function verBolas(mu,bs,tr,dt,muns,M,gente,paso,oye){
  bs.forEach((q,k)=>{
    let R=q.hist[0]; if(!R) return; for(const x of q.hist) if(x.te<=tr+.0005) R=x; if(q.hist.length>14) q.hist.splice(0,q.hist.length-10);
    const cambia=!q.vis||q.vis.R!==R; if(cambia) q.vis=nuevaVista(R); else if(q.vis.pred&&tr-q.vis.pred>.6) q.vis=nuevaVista(R,1);
    avanza(q.vis,tr,M,paso&&((b,t)=>paso(k,b,t,q))); const b=q.vis.b, m=R.due>=0?muns[R.due]:null, p=m?mu.manoDe(m):b;
    if(cambia){ mu.saltoBola(k,p); if(m&&oye) son.coge(); } if(q.vis.bote>1.2&&oye) son.bote(q.vis.bote); q.vis.bote=0;
    mu.ponBola(k,p,R.due<0&&b.viva>0,b.viva-1,dt);
  });
  for(let k=bs.length;k<mu.nb;k++) mu.quitaBola(k);
}
/* lo que se ve cuando pasa algo */
function mostrarSuceso(mu,muns,e,tr,oye){
  const m=muns[e.i]; if(!m) return;
  if(e.tp==='l'){ mu.suceso(m,'lanza',{fuerte:e.a}); if(m.listo) m.fase[m.clip]+=lim(tr-e.t,0,RETRASO)/RETRASO*(U.SUELTA[m.clip]-U.ARMA[m.clip]); if(oye) setTimeout(()=>son.tiro(e.a),Math.max(0,(e.t+RETRASO-tr)*1000)); }
  else if(e.tp==='h'){ mu.suceso(m,e.c?'cae':'golpe',{f:e.a,dir:e.b}); const p=m.g.position; mu.chispas({x:p.x-Math.cos(e.b)*.3,y:1.05,z:p.z-Math.sin(e.b)*.3},EQ[m.a.eq].c,e.c?30:16,e.c?5.5:3.8); mu.animar(e.c?1.1:.6); if(oye) son.golpe(e.a); if(e.c&&oye) setTimeout(()=>{ son.bote(9); },700); }
  else if(e.tp==='g'){ const p=m.g.position; mu.chispas({x:p.x+Math.cos(m.ang)*.4,y:1.2,z:p.z+Math.sin(m.ang)*.4},'#ffd23f',22,3); mu.animar(.9); if(oye) son.atrapa(); const d=muns[e.a]; if(d) mu.suceso(d,e.c?'cae':'golpe',{f:9,dir:C.cara(d.a.eq)+Math.PI}); }
  else if(e.tp==='b') { mu.suceso(m,'levanta'); mu.suceso(m,'triste',{t:3.6}); }
  else if(e.tp==='r'){ mu.suceso(m,'levanta'); const p=m.g.position; mu.chispas({x:p.x,y:.9,z:p.z},'#7dff9a',26,3.4); mu.animar(.9); if(oye) son.salva(); }
  else if(e.tp==='c'){ if(m.caido){ const p=m.g.position; mu.chispas({x:p.x,y:.7,z:p.z},'#ffd23f',10,2.6); } else mu.suceso(m,'celebra',{t:2.4}); }
}

/* ================= TELE ================= */
let caja=null, mundo=null, tv=null, activa=false, ult=0; const vivos={}, elegir=q=>caja.querySelector(q);
const conectados=()=>S.en.filter(id=>jugadores[id]&&Date.now()-(vivos[id]||0)<15000);
const hora=()=>(Date.now()-S.salida)/1000, nom=a=>(a.bot?'🤖 ':'')+esc(a.nombre);
function mostrarTv(){
  if(!caja){
    caja=Object.assign(document.createElement('div'),{id:'coliseo',innerHTML:'<canvas></canvas><div class="lista l0"></div><div class="lista l1"></div><div class="marca" hidden></div><div class="cuenta"></div><div class="rotulo"></div>'}); $('tele').prepend(caja);
    U.cargarBase().then(()=>{ mundo=U.crear(elegir('canvas'),true); mundo.armar(C.medidas(6)); LISTA.forEach(p=>U.leer(p).catch(()=>{})); }).catch(()=>avisoTele('No se pudo abrir la cancha en 3D. Revisa el internet y recarga.'));
    voces();
  }
  caja.hidden=false; document.body.classList.add('en-coliseo'); if(!activa){ activa=true; ult=performance.now(); requestAnimationFrame(cuadroTv); }
}
const voces=()=>fetch('audio/ponchados-voz2.json?v=1').then(r=>r.json()).then(j=>vozIdx=j).catch(()=>{});
function esconderTv(){ activa=false; if(caja) caja.hidden=true; document.body.classList.remove('en-coliseo'); musica(false); limpiarTv(); }
function limpiarTv(){ tv?.muns.forEach(m=>m?.quitar()); tv=null; }
function rotulo(t,ms=2400){ if(!caja) return; const r=elegir('.rotulo'); if(!r) return; r.innerHTML=t; r.classList.add('ya'); clearTimeout(r.t); r.t=setTimeout(()=>r.classList.remove('ya'),ms); }

/* reparte: equipos parejos (si son impares, la diferencia es de uno) y los mismos corazones en total para los dos lados */
function arrancar(ids,mismos){
  const antes=S.gente||[]; limpiarTv(); ids=ids.slice(0,MAXG); const bots=[]; if(S.robots) for(let i=0;ids.length+bots.length<(S.cuantos||6);i++) bots.push('bot'+i);
  let l; if(SOLO){ const n=ids.length+bots.length; l=[...ids,...mezcla(bots)].map((id,i)=>({id,eq:i<Math.ceil(n/2)?0:1})); }
  if(SOLO&&S.elige?.yo===1) l.forEach(a=>a.eq=1-a.eq); if(!SOLO){ const eqDe=id=>antes.find(a=>a.id===id)?.eq; l=C.reparte([...ids,...bots],S.elige||{}); if(mismos&&!Object.keys(S.elige||{}).length&&l.every(a=>eqDe(a.id)!==undefined)&&antes.length===l.length) l=l.map(a=>({...a,eq:eqDe(a.id)})); }
  const usados=new Set(), nb=mezcla(ROBOTS); S.pers=S.pers||{}; l.forEach(a=>{ const p=S.pers[a.id]; if(!a.id.startsWith('bot')&&PERS[p]){ a.per=p; usados.add(p); } }); let libres=mezcla(LISTA.filter(p=>!usados.has(p)));
  l.forEach((a,i)=>{ a.bot=a.id.startsWith('bot')?1:0; a.nombre=a.bot?nb[i%nb.length]:nombre(a.id); if(!a.per){ if(!libres.length) libres=mezcla(LISTA); a.per=libres.pop(); } a.vid=VIDAS; });
  const lado=q=>l.filter(a=>a.eq===q), [a,b]=[lado(0),lado(1)], menos=a.length<b.length?a:b.length<a.length?b:null; if(menos) for(let i=0,o=mezcla(menos);i<VIDAS*Math.abs(a.length-b.length);i++) o[i%o.length].vid++;
  const M=C.medidas(l.length); S.gente=[...lado(0),...lado(1)]; S.listos=[]; S.res=[]; S.auto=0; S.ronda=Math.max(Date.now(),S.ronda+1); S.salida=Date.now()+(SOLO?4500:PREP*1000); S.fase='salida'; S.gana=-1;
  const js=S.gente.map((a,i)=>{ const eq=lado(a.eq), j=C.nuevo(a.eq,eq.indexOf(a),eq.length,M,a.vid); return Object.assign(j,{a,i,h:[],rec:null,da:0,at:0,re:0,cer:{nivel:S.nivel||'normal',fase:Math.random()*6},ultG:-9}); });
  tv={M,js,muns:[],bs:C.pelotasInicio(C.pelotas(l.length),M).map((b,k)=>{ const R=ficha(1,inicioDe(k,S.ronda),b); return {seq:1,hist:[R],v:nuevaVista(R),cam:0}; }),ev:[],nev:0,visto:0,luz:9,fin:0,oro:0,plano:{t:'general',h:0},t:-9,sucio:1};
}
/* una pelota cambia: la lanzan, golpea, la cogen */
function cambiaBola(k,b,te){ const q=tv.bs[k], R=ficha(++q.seq,te,b); q.hist.push(R); q.v=nuevaVista(R); q.cam=tv.t; tv.sucio=1; }
function anotaEv(tp,t,i,a=0,b=0,c=0){ tv.ev.push({n:++tv.nev,tp,t,i,a,b,c}); if(tv.ev.length>40) tv.ev.shift(); tv.sucio=1; }
function soltar(j,te){ if(j.tiene<0) return; const k=j.tiene, o=C.mano(j), f=C.cara(j.eq); j.tiene=-1; cambiaBola(k,{...o,vx:Math.cos(f)*2.2,vy:1.2,vz:(Math.random()-.5)*2,due:-1,viva:0,de:j.i},te); }
function quitarVida(j,te){ j.vidas--; if(j.vidas>0) return 0; j.vidas=0; j.fuera=1; j.sale=j.caeT=te; j.salva=0; j.vx=j.vz=0; soltar(j,te); return 1; }
function comentar(j,d,out,como){
  const quedan=[0,1].map(q=>tv.js.filter(x=>x.eq===q&&!x.fuera).length);
  if(out){ rotulo(`💥 ${nom(d.a)} sacó a ${nom(j.a)}`); if(quedan[j.eq]===1&&!tv.dicho1){ tv.dicho1=1; hablar('ultimo',true); } else hablar(quedan[j.eq]?'fuera':'fin0'); }
  else if(como==='g'){ rotulo(`🙌 ¡${nom(d.a)} la atrapó!`); hablar('atrapa',true); } else if(Math.random()<.5) hablar('golpe');
}
function ponchar(j,k,te,b,f,dir){
  if(j.fuera||tv.t-j.ultG<1.1||tv.fin) return; const d=tv.js[b.de]; j.ultG=tv.t; j.inmune=1.5; if(d){ d.da++; } const out=quitarVida(j,te);
  cambiaBola(k,{...b,due:-1,viva:0},te); anotaEv('h',te,j.i,Math.round(f*10)/10,Math.round(dir*100)/100,out); if(d) comentar(j,d,out,'h'); revisarFin(te);
}
function atrapar(j,k,te,b){
  if(j.fuera||tv.fin) return; if(j.tiene>=0) soltar(j,tv.t); const d=tv.js[b.de]; j.at++; j.tiene=k; j.desde=tv.t; cambiaBola(k,{x:b.x,y:b.y,z:b.z,due:j.i,viva:0},te);
  let out=0; if(d&&!d.fuera){ d.ultG=tv.t; d.inmune=1; out=quitarVida(d,te); } anotaEv('g',te,j.i,b.de,0,out); if(d) comentar(d,j,out,'g'); revisarFin(te);
}
/* un compañero lo tocó: vuelve con un corazón y un par de segundos de protección */
function desponchar(j,o,t){
  C.revivir(j); j.ultG=t+.9; o.re++; if(!j.a.bot) j.rec={x:j.x,z:j.z,ang:j.ang,vx:0,vz:0,fl:INMUNE,t,h:t+1}; j.cer={...j.cer,apunta:0,cambia:0,sal:null}; tv.dicho1=0;
  anotaEv('r',t,j.i,o.i); rotulo(`🤝 ${nom(o.a)} desponchó a ${nom(j.a)}`); hablar('rescate');
}
function lanzarla(j,k,te,o,v,fuerte){ j.tiene=-1; j.cargando=0; cambiaBola(k,{...o,...v,due:-1,viva:j.eq+1,de:j.i},te); anotaEv('l',te-RETRASO,j.i,fuerte?1:0); }
function revisarFin(te){ const q=[0,1].map(e=>tv.js.some(j=>j.eq===e&&!j.fuera)); if(tv.oro&&!tv.fin&&lider()!==2) tv.fin=te+2.6; if(!q[0]||!q[1]) tv.fin=tv.fin||te+3; }
const enPie=()=>[0,1].map(e=>tv.js.filter(j=>j.eq===e&&!j.fuera).length);
/* va ganando quien tenga más jugadores en la cancha; si están iguales, quien tenga más corazones */
const lider=()=>{ const v=enPie(), c=corazones(); return v[0]!==v[1]?(v[0]>v[1]?0:1):c[0]!==c[1]?(c[0]>c[1]?0:1):2; };
const corazones=()=>[0,1].map(e=>tv.js.filter(j=>j.eq===e).reduce((n,j)=>n+j.vidas,0));
const dormido=j=>!j.a.bot&&(!j.rec||tv.t-j.rec.h>1.5);
function terminar(){
  if(!tv) return; S.gana=lider();
  const o=[...tv.js].sort((a,b)=>b.da+b.at*2+b.re-a.da-a.at*2-a.re), mvp=o[0].da+o[0].at+o[0].re?o[0]:null; S.mvp=mvp?mvp.a.id:'';
  S.res=o.map(j=>{ const pts=(S.gana===2?2:j.eq===S.gana?3:1)+(j===mvp?1:0); if(!j.a.bot&&jugadores[j.a.id]) punto(j.a.id,'Ponchados',pts); return {id:j.a.id,n:j.a.nombre,bot:j.a.bot,eq:j.eq,per:j.a.per,da:j.da,at:j.at,re:j.re,vi:j.vidas,pts}; });
  S.fase='fin'; S.listos=[]; if(!SOLO) S.elige={}; tv.finV=1; sonar('bien'); hablar(S.gana===2?'empate':S.gana?'azul':'rojo',true);
  /* foto final: ganadores en fila en el centro */
  const g=tv.js.filter(j=>S.gana===2||j.eq===S.gana); g.forEach((j,i)=>j.fila=enFila(i,g.length)); tv.js.filter(j=>!g.includes(j)).forEach((j,i)=>j.fila=enBanca(i,j.eq,tv.M)); tv.gan=g; elegir('.rotulo')?.classList.remove('ya'); cambio();
}
function pasoTv(dt){
  const t=tv.t=hora(), M=tv.M;
  if(S.fase==='salida'){ const n=Math.ceil(-t); if(n!==tv.luz&&n<=3){ tv.luz=n; const x=elegir('.cuenta'); if(x) x.textContent=n>0?n:'¡YA!'; if(n>0) pitar(520,.18); } if(t>=0){ S.fase='corre'; son.pito(); hablar('arranca',true); setTimeout(()=>{ if(caja){ const x=elegir('.cuenta'); if(x) x.textContent=''; } },900); cambio(); } else{ tv.js.forEach(j=>anotaPos(j,t)); return; } }
  if(S.fase!=='corre') return;
  const bs=tv.bs.map(q=>q.v.b);
  for(const j of mezcla(tv.js)){   // al azar: si un equipo se calculara siempre primero, sus robots quedarían en desventaja
    if(j.fuera){ if(j.sale&&t>j.sale+2.8){ j.sale=0; if(!C.salvable(j)){ const n=tv.js.filter(x=>x.eq===j.eq&&x.banca).length; j.banca=1; Object.assign(j,enBanca(n,j.eq,M)); j.ang=Math.PI/2; anotaEv('b',t,j.i); } } }
    else if(j.a.bot){
      const m=tv.fin?{x:0,z:0}:C.robot(j,j.cer,tv.js,bs,t,M); if(m.tiro&&j.tiene>=0){ const k=j.tiene, te=t+RETRASO, o=C.mano({x:j.x+j.vx*RETRASO*.6,z:j.z+j.vz*RETRASO*.6,ang:j.ang}); lanzarla(j,k,te,o,C.lanzar(o,m.tiro.d,m.tiro.v),m.tiro.v>17); } C.mover(j,m,dt,M,tv.js);
    }else{ j.inmune=Math.max(0,j.inmune-dt); const r=j.rec; if(r){ const e=lim(t-r.t,0,.3); j.x=r.x+r.vx*e; j.z=r.z+r.vz*e; j.vx=r.vx; j.vz=r.vz; j.ang=r.ang; j.rueda=r.fl&RUEDA?.2:0; j.guardia=r.fl&GUARDIA?.2:0; j.cargando=r.fl&CARGA?1:0; } }
    if(j.a.bot||j.fuera||dormido(j)) anotaPos(j,t);
    if(j.tiene>=0&&!j.fuera&&t-j.desde>MAXBOLA&&!tv.fin){ rotulo(`⏱️ ${nom(j.a)} se demoró en lanzar`); soltar(j,t); j.castigo=t+1; }
  }
  tv.bs.forEach((q,k)=>{ const de=q.v.b.de; avanza(q.v,t,M,(b,tt)=>{ if(!b.viva) return; for(const j of tv.js){ if(j.fuera||j.inmune||b.viva===j.eq+1||!j.a.bot&&!dormido(j)||!C.toca(b,j)) continue; if(j.guardia&&j.tiene<0&&!dormido(j)) atrapar(j,k,tt,{...b,de}); else{ const c={...b,de}, {f,dir}=C.rebota(c,j); if(f>16) j.aturde=.35; ponchar(j,k,tt,c,f,dir); } return true; } }); });
  if(!tv.fin) for(const [k,i] of C.recoger(tv.bs.map(q=>q.v.b),tv.js,j=>!(j.castigo>t))){ const j=tv.js[i], b=tv.bs[k].v.b; j.desde=t; cambiaBola(k,{x:b.x,y:b.y,z:b.z,due:i,viva:0},t); }
  if(!tv.fin&&!tv.oro) for(const [j,o] of C.rescates(tv.js,dt,t,x=>!dormido(x))) desponchar(j,o,t);
  if(t>limite(tv.js.length)&&!tv.fin&&!tv.oro){ if(lider()!==2){ tv.fin=t+1; rotulo('⏱️ ¡Tiempo! Gana quien tiene más jugadores en la cancha'); son.pito(); } else{ tv.oro=1; rotulo('🏆 ¡El próximo golpe gana!',4000); hablar('oro',true); } }
  if(tv.oro&&!tv.fin&&t>limite(tv.js.length)+ORO) tv.fin=t+.5;
  if(!tv.js.some(j=>!j.a.bot&&j.rec&&t-j.rec.h<20)&&t>20&&!SOLO) tv.fin=tv.fin||t;
  if(tv.fin&&t>tv.fin) return terminar();
  if(tv.sucio){ tv.sucio=0; difundirPartido(); }
}
const anotaPos=(j,t)=>{ j.h.push({t,x:j.x,z:j.z,ang:j.ang,vx:j.vx,vz:j.vz,fl:banderas(j)}); if(j.h.length>60) j.h.splice(0,30); };
const banderas=j=>(j.rueda?RUEDA:0)|(j.guardia?GUARDIA:0)|(j.cargando?CARGA:0)|(j.cargando&&j.carga>.55?FUERTE:0)|(j.inmune?INMUNE:0);
/* dónde estaba a la hora tr (la tele mira un poquito atrás para que nadie dé brincos) */
function donde(j,tr){ const h=j.h; if(!h.length) return {x:j.x,z:j.z,ang:j.ang,vx:0,vz:0,fl:0}; let i=h.length-1; while(i>0&&h[i].t>tr) i--; const a=h[i], b=h[i+1]; if(!b||tr<a.t){ const e=lim(tr-a.t,0,.25); return {...a,x:a.x+a.vx*e,z:a.z+a.vz*e}; } if(Math.hypot(a.x-b.x,a.z-b.z)>1.8) return a; const k=(tr-a.t)/Math.max(.001,b.t-a.t); return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,ang:a.ang+giro(b.ang-a.ang)*k,vx:a.vx+(b.vx-a.vx)*k,vz:a.vz+(b.vz-a.vz)*k,fl:a.fl}; }
function difundirPartido(todo){
  if(!tv||!red.connected) return; const t=tv.t;
  red.publish(RAIZ+'fiesta/pista',JSON.stringify({j:'p',r:S.ronda,t:Math.round(t*1000),p:tv.js.map(j=>[Math.round(j.x*100),Math.round(j.z*100),Math.round(j.ang*100),Math.round(j.vx*10),Math.round(j.vz*10),banderas(j),j.vidas,j.fuera?(C.salvable(j)?2+Math.round(8*Math.min(1,j.salva||0)):1):0]),b:tv.bs.map((q,k)=>todo||t-q.cam<.7?enPapel(k,q.hist[q.hist.length-1]):0).filter(Boolean),e:tv.ev.filter(e=>t-e.t<.8).map(e=>[e.n,e.tp,Math.round(e.t*1000),e.i,e.a,e.b,e.c]),o:tv.oro}),{qos:0});
}

/* ---------- cámaras de la tele ---------- */
const PLANOS={auto:'🎬 Automática',general:'🏟️ Toda la cancha',detras:'🎯 Detrás de quien lanza',aerea:'🚁 Desde arriba',baja:'🎥 A ras de piso'};
let ojo=null, meta=null;
function planear(t){
  const p=tv.plano; if(S.fase==='fin'){ p.t='fin'; return; } if(S.fase==='salida'){ p.t=t<-6?'eq0':t<-3?'eq1':'general'; return; }
  const cam=S.cam||'auto'; if(cam.startsWith('a:')){ const j=tv.js.find(x=>x.a.id===cam.slice(2)); if(j&&!j.fuera){ tv.plano={t:'detras',j,h:1e9}; return; } } else if(cam!=='auto'){ if(p.t!==cam||t>p.h||p.j?.fuera) tv.plano={t:cam,j:conBola(),h:t+4}; return; }
  const cae=tv.js.find(j=>j.fuera&&j.sale&&t-j.sale<.5); if(cae&&p.j!==cae&&t>(tv.corte||0)){ tv.corte=t+7; tv.plano={t:'cae',j:cae,h:t+1.9}; return; }
  if(t<p.h) return; if(p.t!=='general'){ tv.plano={t:'general',h:t+6+Math.random()*4}; return; } const j=conBola(1); if(j) tv.plano={t:Math.random()<.7?'detras':'baja',j,h:t+2.8}; else p.h=t+.4;
}
const conBola=c=>{ const l=tv.js.filter(j=>!j.fuera&&j.tiene>=0), k=l.filter(j=>j.cargando); return k.length?azar(k):c?null:azar(l.length?l:tv.js.filter(j=>!j.fuera)); };
function camaraTv(dt,t){
  const T=THREE, cam=mundo.cam; if(!ojo){ ojo=new T.Vector3(0,8,16); meta=new T.Vector3(); } const a=new T.Vector3(), m=new T.Vector3(); let fov=42, corte=0; const M=(tv||{M:C.medidas(6)}).M, asp=cam.aspect||1.8, ancho=v=>{ const h=2*Math.atan((M.X+1.7)/v); return lim(2*Math.atan(Math.tan(h/2)/asp)*57.3,24,75); };
  const p=tv?tv.plano:{t:'vueltas'}, s=p.j?donde(p.j,t):null, f=p.j?(p.j.eq?-1:1):1;
  if(p.t==='vueltas'){ const q=t*.08; a.set(Math.sin(q)*(M.X+3),5.2,Math.abs(Math.cos(q))*(M.Z+5)+2); m.set(0,.6,0); fov=48; }
  else if(p.t==='eq0'||p.t==='eq1'){ const e=p.t==='eq1'?1:-1, q=(t%3)/3; a.set(e*(M.X-6.2),1.7,-M.Z*.7+M.Z*1.4*((q%1)+1)%1); a.z=lim(a.z,-M.Z,M.Z); m.set(e*(M.X-.8),.95,a.z*.75); fov=52; }
  else if(p.t==='detras'&&s){ a.set(s.x-f*4.3,2.7,s.z+1.1); m.set(s.x+f*5.5,.9,s.z*.75); fov=50; }
  else if(p.t==='baja'&&s){ a.set(s.x*.4,1.15,M.Z+1.9); m.set(s.x*.55,.95,s.z*.4); fov=58; }
  else if(p.t==='cae'&&s){ const q=.9+(t-p.j.sale)*.35; a.set(s.x+f*Math.sin(q)*3.6,1.7,s.z+Math.cos(q)*3.6); m.set(s.x-f*.3,.65,s.z); fov=44; }
  else if(p.t==='aerea'){ a.set(0,15,7.5); m.set(0,0,.3); fov=ancho(16.5); }
  else if(p.t==='fin'){ const q=Math.sin(t*.35)*.35; const D=3.9+Math.min(8,tv.gan?.length||1)*.42; a.set(Math.sin(q)*D,1.6,Math.cos(q)*D+.4); m.set(0,.95,0); fov=50; }
  else{ let x=0,n=0; tv.js.forEach(j=>{ if(!j.fuera){ x+=j.x; n++; } }); tv.fx=(tv.fx||0)+((n?x/n:0)-(tv.fx||0))*Math.min(1,dt); a.set(tv.fx*.5,6.9,M.Z+10.4); m.set(tv.fx*.35,.1,-.9); fov=ancho(M.Z+11.6); }
  const id=p.t+(p.j?p.j.i:''); if(camaraTv.id!==id){ camaraTv.id=id; corte=1; } const k=corte?1:Math.min(1,(p.t==='detras'?5:3)*dt); ojo.lerp(a,k); meta.lerp(m,k); cam.position.copy(ojo); cam.fov+=(fov-cam.fov)*k; cam.lookAt(meta);
  if(p.t==='fin') cam.setViewOffset(100,100,22,0,100,100); else if(cam.view?.enabled) cam.clearViewOffset();
}
let hudT=0;
function hudTv(){
  const ya=performance.now(); if(ya-hudT<200) return; hudT=ya; const corre=!!tv&&['salida','corre'].includes(S.fase); for(const q of ['.l0','.l1','.marca']) elegir(q).hidden=!corre; if(!corre){ if(S.fase!=='salida') elegir('.cuenta').textContent=''; return; }
  const c=corazones(), v=enPie(), poner=(q,h)=>{ const x=elegir(q); if(x.h!==h){ x.h=h; x.innerHTML=h; } };
  poner('.marca',`<div class="r0">Rojos ${v[0]}<small>❤️${c[0]}</small></div><div class="rel">${tv.oro?'🏆':mmss(limite(tv.js.length)-Math.max(0,tv.t))}</div><div class="r1"><small>❤️${c[1]}</small>${v[1]} Azules</div>`);
  for(const e of [0,1]){ elegir('.l'+e).classList.toggle('muchas',tv.js.length>18); poner('.l'+e,tv.js.filter(j=>j.eq===e).map(j=>`<div class="${j.fuera?'no':''}" style="--c:${EQ[e].c}">${carita(j.a.per)}<span class="nom">${esc(j.a.nombre)}</span><small>${j.fuera?'💥':!j.a.bot&&S.fase==='corre'&&dormido(j)&&tv.t>4?'📵':j.vidas>4?'❤️×'+j.vidas:'❤️'.repeat(j.vidas)}</small></div>`).join('')); }
}
function avanzarTv(){
  const ahora=performance.now(), dt=Math.min(.25,(ahora-ult)/1000); ult=ahora; if(dt<=0) return 0;
  const corre=()=>{ if(tv){ const n=Math.ceil(dt/.02); for(let i=0;i<n&&tv&&S.fase!=='fin';i++) pasoTv(dt/n); } };
  if(S.juego!=='ponchados'||S.intro||S.tabla){ if(S.juego!=='ponchados') esconderTv(); else{ caja.hidden=true; document.body.classList.remove('en-coliseo'); musica(false); corre(); } return -1; }
  corre(); if((S.fase==='listo'||S.fase==='fin')&&S.auto&&Date.now()>=S.auto){ const l=conectados(); if(puede(l)&&l.every(id=>S.listos.includes(id))){ arrancar(l,S.mismos); cambio(); } else { S.auto=0; cambio(); } }
  musica(tv&&['corre','salida'].includes(S.fase)); return dt;
}
const puede=l=>l.length>=(S.robots?1:2);
function cuadroTv(){
  if(!activa) return; requestAnimationFrame(cuadroTv); const dt=avanzarTv(); if(dt<0||!mundo||SOLO) return; const t=performance.now()/1000;
  if(tv){
    mundo.armar(tv.M); const tr=hora()-RET(tv.js.length); tv.js.forEach((j,i)=>{ const m=tv.muns[i]=tv.muns[i]||mundo.muneco(j.a); let s=donde(j,tr);
      if(S.fase==='fin'){ const g=tv.gan.includes(j); s={...j.fila,ang:Math.PI/2,vx:0,vz:0,fl:0}; if(!m.fin2&&m.listo){ m.fin2=1; mundo.suceso(m,'levanta'); mundo.suceso(m,g?'celebra':'triste'); } }
      mundo.mueve(m,{...s,rueda:s.fl&RUEDA,guardia:s.fl&GUARDIA,carga:s.fl&FUERTE?2:s.fl&CARGA?1:0,inmune:s.fl&INMUNE,ayuda:S.fase==='corre'&&!tv.oro&&j.fuera&&C.salvable(j)},dt); });
    planear(tr); if(S.fase!=='fin'){ for(const e of tv.ev) if(e.n>tv.visto&&tr>=e.t){ tv.visto=e.n; mostrarSuceso(mundo,tv.muns,e,tr,true); } verBolas(mundo,tv.bs,tr,dt,tv.muns,tv.M,tv.js,null,true); } else for(let k=0;k<mundo.nb;k++) mundo.quitaBola(k);
    camaraTv(dt,S.fase==='fin'?t:tr); tv.js.forEach((j,i)=>mundo.etiqueta(tv.muns[i],j.vidasV=j.vidas,S.fase==='fin'?tv.gan.includes(j):!j.banca,mundo.cam.fov/50*(tantos(tv.js.length)?.72:1),j.fuera&&S.fase!=='fin'?(j.salva>.05?'🤝'+'●'.repeat(Math.ceil(Math.min(1,j.salva)*4)):'💥 Ponchado'):null)); mundo.confeti(S.fase==='fin',0,dt,t); if(S.fase==='fin') mundo.animar(dt);
  }else{ for(let k=0;k<mundo.nb;k++) mundo.quitaBola(k); mundo.confeti(false); camaraTv(dt,t); }
  mundo.dibujar(dt,t); hudTv();
}
const ES_TELEVISOR=()=>!/^#(cel|control)/.test(location.hash)&&(location.hash==='#tele'||innerWidth>=800);
if(SOLO||ES_TELEVISOR()){ let n=0, ultD=0; setInterval(()=>{ if(!activa) return; if(performance.now()-ult>180) avanzarTv(); const ya=performance.now(); if(tv&&['salida','corre'].includes(S.fase)&&ya-ultD>=CADA(tv.js.length)){ ultD=ya; difundirPartido(++n%8===0); } },25); }

/* ================= CELULAR ================= */
let lanzados=0, g=null, mio=null, mu=null, fallo=false, oculto=0, armando=false;
const horaTele=()=>Date.now()+(desfase!==null?desfase:est?est.hora-recibido:0);
const enJuego=()=>est&&yo&&est.juego==='ponchados'&&!est.intro&&Date.now()-recibido<25000&&(['salida','corre'].includes(est.fase)||SOLO&&est.fase==='fin'&&mio)&&(est.gente||[]).some(a=>a.id===yo)&&oculto!==est.ronda;
const PC=matchMedia('(hover:hover) and (pointer:fine)').matches;   // computador con mouse
const vibra=n=>{ try{navigator.vibrate?.(n);}catch{} }, manda=(d,qos=1)=>red.publish(RAIZ+'fiesta/auto',JSON.stringify({j:'p',id:yo,r:mio.ronda,...d}),{qos});
function abrirGuante(){
  if(!g){
    g=Object.assign(document.createElement('div'),{id:'guante',hidden:true,innerHTML:'<canvas></canvas><div class="borde"></div><div class="arriba"><div class="cora"></div><div class="marca2"></div><button class="salir" aria-label="Salir">✕</button></div><div class="cuenta"></div><div class="aviso"></div><div class="zona"></div><div class="palanca" hidden><i></i></div><button class="bot rueda"><span>🤸</span><small>ESQUIVA'+(PC?'<br>tecla X':'')+'</small></button><button class="bot lanza"><span>🙌</span><small>ATRAPA</small></button><button class="anima" hidden>📣 ¡Animar!</button>'});
    document.body.appendChild(g); const q=x=>g.querySelector(x); g.addEventListener('contextmenu',e=>e.preventDefault());
    /* palanca: aparece donde pones el pulgar */
    const zo=q('.zona'), pa=q('.palanca'); let d1=null,ox=0,oy=0; const mueve=e=>{ if(!mio) return; let x=e.clientX-ox, y=e.clientY-oy; const l=Math.hypot(x,y); if(l>84){ ox+=x*(1-84/l); oy+=y*(1-84/l); pa.style.left=ox+'px'; pa.style.top=oy+'px'; } const r=Math.min(1,l/46), a=Math.atan2(y,x); mio.palX=l<7?0:Math.cos(a)*r; mio.palY=l<7?0:Math.sin(a)*r; pa.firstElementChild.style.transform=`translate(${Math.cos(a)*Math.min(l,50)}px,${Math.sin(a)*Math.min(l,50)}px)`; };
    let d3=null, tq=0, mq=0, x3=0, y3=0; const irA=o=>{ if(!o?.sal||mio.j.fuera) return false; mio.va=o.sal; mio.vaT=mio.t+5; vibra(15); return true; };
    const apuntar=e=>{ if(!mio||d3!==null) return; mio.tecla=0; const o=objetivo(e.clientX,e.clientY); if(irA(o)||mio.j.tiene<0) return; d3=e.pointerId; try{e.target.setPointerCapture(d3);}catch{} x3=e.clientX; y3=e.clientY; aprieta(o); };
    /* mouse: clic lanza (o atrapa si no tengo pelota) y clic derecho esquiva; moverse es con el teclado */
    const raton=e=>{ if(e.pointerType!=='mouse') return false; if(!mio) return true; if(e.button===2) mio.m.rueda=1; else if(e.button===0){ if(mio.j.tiene>=0) apuntar(e); else if(!irA(objetivo(e.clientX,e.clientY))) aprieta(); } return true; };
    /* lanzar: se toca a la persona o el lugar; si el dedo se queda, carga fuerza, y si se desliza, cambia de objetivo */
    q('canvas').addEventListener('pointerdown',e=>{ e.preventDefault(); if(!raton(e)) apuntar(e); });
    g.addEventListener('pointermove',e=>{ if(e.pointerId===d3&&mio&&mio.j.cargando&&Math.hypot(e.clientX-x3,e.clientY-y3)>12){ x3=e.clientX; y3=e.clientY; const o=objetivo(x3,y3); if(o&&!o.sal) mio.obj=o; } });
    g.addEventListener('pointerup',e=>{ if(e.pointerId===d3){ d3=null; if(mio) suelta(); } }); g.addEventListener('pointercancel',e=>{ if(e.pointerId===d3){ d3=null; if(mio){ mio.j.cargando=0; mio.j.carga=0; } } });
    zo.addEventListener('pointerdown',e=>{ e.preventDefault(); if(raton(e)) return; if(mio&&mio.j.tiene>=0&&d3===null&&(d1!==null||objetivo(e.clientX,e.clientY)?.r)){ apuntar(e); return; } if(d1!==null){ if(mio) irA(objetivo(e.clientX,e.clientY)); return; } tq=performance.now(); mq=0; d1=e.pointerId; try{zo.setPointerCapture(d1);}catch{} ox=e.clientX; oy=e.clientY; pa.style.left=ox+'px'; pa.style.top=oy+'px'; pa.hidden=false; mueve(e); }); zo.addEventListener('pointermove',e=>{ if(e.pointerId===d1){ mq=Math.max(mq,Math.hypot(e.clientX-ox,e.clientY-oy)); mueve(e); } });
    for(const t of ['pointerup','pointercancel','lostpointercapture']) zo.addEventListener(t,e=>{ if(e.pointerId===d1){ d1=null; pa.hidden=true; if(!mio) return; mio.palX=mio.palY=0;
      /* toque corto: en un compañero ponchado va a salvarlo; en el lado rival lanza */
      if(t==='pointerup'&&mq<12&&performance.now()-tq<230){ const o=objetivo(e.clientX,e.clientY); if(!irA(o)&&mio.j.tiene>=0&&o&&o.x*(mio.j.eq?1:-1)<0){ aprieta(o); suelta(); } } } });
    /* botón grande: atrapar (con la pelota en la mano se lanza tocando la pantalla) */
    const la=q('.lanza'); let d2=null; la.addEventListener('pointerdown',e=>{ e.preventDefault(); if(!mio||d2!==null) return; d2=e.pointerId; try{la.setPointerCapture(d2);}catch{} la.classList.add('usa'); if(mio.j.tiene<0) aprieta(); }); for(const t of ['pointerup','pointercancel']) la.addEventListener(t,e=>{ if(e.pointerId===d2){ d2=null; la.classList.remove('usa'); } });
    q('.rueda').addEventListener('pointerdown',e=>{ e.preventDefault(); if(mio) mio.m.rueda=1; }); q('.salir').addEventListener('click',e=>{ e.stopPropagation(); oculto=est.ronda; ultimoInfo=''; pintarCel(); }); q('.anima').addEventListener('click',()=>{ if(mio&&Date.now()-(mio.anim||0)>2500){ mio.anim=Date.now(); manda({x:'a'}); vibra(30); } });
    /* teclado, para jugar en un computador */
    const T={arrowleft:['x',-1],a:['x',-1],arrowright:['x',1],d:['x',1],arrowup:['y',-1],w:['y',-1],arrowdown:['y',1],s:['y',1]}, ap={}, ESQ=['x','z','c','enter','shift']; const pal=()=>{ if(!mio) return; mio.palX=mio.palY=0; for(const k in ap) if(ap[k]) mio[T[k][0]==='x'?'palX':'palY']+=T[k][1]; };
    addEventListener('keydown',e=>{ if(g.hidden||!mio) return; const k=e.key.toLowerCase(); if(e.ctrlKey||e.altKey||e.metaKey) return; if(T[k]){ mio.tecla=1; ap[k]=1; pal(); } else if(k===' '){ mio.tecla=1; if(!e.repeat) aprieta(); } else if(ESQ.includes(k)){ if(!e.repeat) mio.m.rueda=1; } else return; e.preventDefault(); }); addEventListener('blur',()=>{ for(const k in ap) ap[k]=0; pal(); }); addEventListener('keyup',e=>{ if(!mio) return; const k=e.key.toLowerCase(); if(T[k]){ ap[k]=0; pal(); } else if(k===' '&&!g.hidden) suelta(); });
  }
  if(!mu&&!fallo&&!armando){ armando=true; U.cargarBase().then(()=>{ mu=U.crear(g.querySelector('canvas'),false); mu.armar(C.medidas(6)); }).catch(()=>{ fallo=true; setTimeout(()=>fallo=false,4000); }).finally(()=>armando=false); }
}
/* qué hay donde tocó el dedo: un rival (con margen generoso), un compañero ponchado (sal) o un punto de la cancha */
function objetivo(px,py){
  if(!mu||!mio) return null; const T=THREE, c=mu.cam, R=g.getBoundingClientRect(), W=R.width, H=R.height, v=new T.Vector3(), j=mio.j, f=j.eq?-1:1, X=px-R.left, Y=py-R.top; c.updateMatrixWorld(); let r=null, m=1;
  const pant=(x,y,z)=>{ v.set(x,y,z).project(c); return [(v.x+1)/2*W,(1-v.y)/2*H,v.z]; };
  for(const o of mio.todos){ if(o.eq===j.eq||o.fuera) continue; const p=pant(o.x,0,o.z), k=pant(o.x,1.65,o.z); if(p[2]>1) continue; const h=Math.abs(p[1]-k[1]), d=Math.hypot(X-p[0],Y-lim(Y,k[1],p[1]))/Math.max(30,h*.55); if(d<m){ m=d; r=o; } }
  let s=null; if(!mio.oro) for(const o of mio.todos){ if(o===j||o.eq!==j.eq||!o.fuera||!o.sos) continue; const p=pant(o.x,.25,o.z), k=pant(o.x,1.65,o.z); if(p[2]>1) continue; const d=Math.hypot(X-p[0],Y-p[1])/Math.max(36,Math.abs(p[1]-k[1])*.5); if(d<m){ m=d; s=o; } }
  if(s) return {sal:s,x:s.x,z:s.z}; if(r) return {r,x:r.x,z:r.z};
  v.set(X/W*2-1,1-Y/H*2,.5).unproject(c).sub(c.position).normalize(); const l=v.y<-.02?-c.position.y/v.y:40, tope=f*(mio.M.X+2.4); let x=c.position.x+v.x*l, z=c.position.z+v.z*l;
  if((x-tope)*f>0){ const q=(tope-c.position.x)/(x-c.position.x); x=tope; z=c.position.z+(z-c.position.z)*q; } return Math.hypot(x-j.x,z-j.z)<.6?{x:j.x+f*8,z:j.z}:{x,z};
}
function aprieta(obj){ const j=mio.j; if(j.fuera||est.fase!=='corre') return; if(j.tiene>=0){ j.cargando=1; j.carga=.3; mio.obj=obj||null; mio.desvia=0; mio.auto=mio.tecla?alFrente():C.blanco(j,j.ang,mio.todos,3); } else{ mio.m.guardia=1; } }
function suelta(){ const j=mio.j; if(!j.cargando||j.tiene<0){ j.cargando=0; return; } const p=j.carga, q=punteria(); j.cargando=0; j.carga=0; mio.obj=null; if(j.fuera||est.fase!=='corre') return; mio.marca={a:q.a,d:q.d,si:q.si,p,x:j.x,z:j.z,t:mio.t+.45}; tirar(p,q); }
/* con teclado: le apunta al rival que tengo al frente (moviéndose arriba o abajo se cambia de rival) */
function alFrente(){ const j=mio.j; let b=null, m=1e9; for(const o of mio.todos){ if(o.eq===j.eq||o.fuera) continue; const d=Math.abs(o.z-j.z)+Math.abs(o.x-j.x)*.12-(o===mio.auto?.35:0); if(d<m){ m=d; b=o; } } return b; }
/* hacia dónde va: al rival más cercano; deslizando el dedo se corrige la puntería */
function punteria(){
  const j=mio.j, ob=j.cargando&&mio.obj; if(ob){ const p=ob.r&&!ob.r.fuera?ob.r:ob, c=C.cara(j.eq); return {a:c+lim(giro(Math.atan2(p.z-j.z,p.x-j.x)-c),-1.5,1.5),d:Math.max(2.5,Math.hypot(p.x-j.x,p.z-j.z)),y:.95,si:p===ob.r,r:p===ob.r?p:null}; }
  let o=mio.auto; if(!o||o.fuera||!j.cargando){ if(!j.cargando||!o||o.fuera) o=mio.auto=mio.tecla?alFrente():C.blanco(j,j.ang,mio.todos,3); } let a=o?Math.atan2(o.z-j.z,o.x-j.x):C.cara(j.eq), d=o?Math.hypot(o.x-j.x,o.z-j.z):8, y=.95, si=!!o;
  if(j.cargando&&Math.abs(mio.desvia)>.03){ a+=(j.eq?-1:1)*0+mio.desvia; const c=C.cara(j.eq); a=c+lim(giro(a-c),-1.45,1.45); si=false; let m=.13; for(const x of mio.todos){ if(x.eq===j.eq||x.fuera) continue; const e=Math.abs(giro(Math.atan2(x.z-j.z,x.x-j.x)-a)); if(e<m){ m=e; d=Math.hypot(x.x-j.x,x.z-j.z); si=true; } } }
  return {a,d,y,si,r:si&&Math.abs(mio.desvia)<=.03?o:null};
}
function tirar(p,q){
  const j=mio.j, k=j.tiene, v=C.rapidez(p), te=mio.t+RETRASO; let a=q.a, d=q.d; const o=C.mano({x:j.x+j.vx*RETRASO*.5,z:j.z+j.vz*RETRASO*.5,ang:a});
  let X=j.x+Math.cos(a)*d, Z=j.z+Math.sin(a)*d; if(q.r){ const f=d/v*.35; X+=(q.r.vx||0)*f; Z+=(q.r.vz||0)*f; }
  const w=C.lanzar(o,{x:X,y:q.y,z:Z},v), fu=p>.55; j.tiene=-1; j.ang=a; ponLocal(k,{...o,...w,due:-1,viva:j.eq+1,de:mio.i},te); mu?.suceso(mio.muns[mio.i],'lanza',{fuerte:fu}); if(SOLO) setTimeout(()=>son.tiro(fu),RETRASO*1000); vibra(fu?40:20); lanzados++;
  manda({x:'t',k,te:Math.round(te*1000),o:[o.x,o.y,o.z].map(r2),v:[w.vx,w.vy,w.vz].map(r2),f:fu?1:0,a:r2(a)});
}
function ponLocal(k,b,te){ const q=mio.bs[k]; q.seq=Math.floor(q.seq)+.5; q.loc=mio.t; q.hist.push(ficha(q.seq,te,b)); }
function empezarMio(){
  mio?.muns.forEach(m=>m?.quitar()); const i=est.gente.findIndex(a=>a.id===yo), M=C.medidas(est.gente.length), lado=e=>est.gente.filter(a=>a.eq===e);
  const todos=est.gente.map((a,k)=>Object.assign(C.nuevo(a.eq,lado(a.eq).indexOf(a),lado(a.eq).length,M,a.vid),{a,k,rec:null,fl:0}));
  mio={ronda:est.ronda,i,M,todos,j:todos[i],m:{x:0,z:0,rueda:0,guardia:0},palX:0,palY:0,desvia:0,muns:[],bs:C.pelotasInicio(C.pelotas(est.gente.length),M).map((b,k)=>({seq:1,hist:[ficha(1,inicioDe(k,est.ronda),b)]})),evs:[],visto:-1,t:-9,ult:performance.now(),mando:0,aviso:'',avH:0,sac:0,luz:9,vidas:est.gente[i].vid,ojo:null,tot:est.gente[i].vid}; if(mu) mu.armar(M); ojoCel=null;
}
const decir=(t,ms=1500)=>{ mio.aviso=t; mio.avH=performance.now()+ms; };
/* la pelota pasa junto a mí: la atrapo, me pega o sigue */
function revisaBola(k,b,t,q){
  if(!b.viva||q.vis.R.due>=0) return; const j=mio.j, de=q.vis.R.de;
  if(b.viva!==j.eq+1&&!j.fuera&&!j.inmune&&est.fase==='corre'&&C.toca(b,j)){
    if(j.guardia&&j.tiene<0&&Math.cos(Math.atan2(-b.vz,-b.vx)-j.ang)>.1){ const c={x:b.x,y:b.y,z:b.z,due:mio.i,viva:0,de}; j.tiene=k; j.guardia=.25; decir('🙌 ¡La atrapaste!'); vibra([40,30,40]); manda({x:'g',k,s:Math.floor(q.vis.R.seq),te:Math.round(t*1000),b:[b.x,b.y,b.z].map(r2),de}); ponLocal(k,c,t); if(!SOLO) mu.suceso(mio.muns[mio.i],'levanta'); return true; }
    const c={...b,de}, s=Math.floor(q.vis.R.seq), {f,dir}=C.rebota(c,j); j.inmune=1.5; j.cargando=0; if(f>16) j.aturde=.35; mio.sac=lim(f/16,.5,1.4); g.querySelector('.borde').classList.add('pum'); setTimeout(()=>g.querySelector('.borde').classList.remove('pum'),160); vibra(f>16?[160,40,80]:110);
    manda({x:'h',k,s,te:Math.round(t*1000),b:[c.x,c.y,c.z,c.vx,c.vy,c.vz].map(r2),f:r2(f),dir:r2(dir),de}); ponLocal(k,{...c,due:-1,viva:0},t); mio.miGolpe=mio.t; if(j.vidas>1){ mu.suceso(mio.muns[mio.i],'golpe',{f,dir}); if(!SOLO){ const p=j; mu.chispas({x:p.x,y:1.05,z:p.z},EQ[j.eq].c,16,3.8); } } return true;
  }
  if(!SOLO&&!q.vis.np) for(const r of mio.todos) if(r!==j&&!r.fuera&&b.viva&&b.viva!==r.eq+1&&!(r.fl&(INMUNE|GUARDIA))&&C.toca(b,r)){ C.rebota(b,{...r}); q.vis.pred=t; return; }
}
let ojoCel=null, miraCel=null;
function camaraCel(dt){
  const T=THREE, cam=mu.cam, j=mio.j, f=j.eq?-1:1, alto=cam.aspect<1; if(!ojoCel){ ojoCel=new T.Vector3(j.x-f*9,6,j.z); miraCel=new T.Vector3(j.x+f*3,1,j.z); } const a=new T.Vector3(), m=new T.Vector3(); let fov=alto?66:50;
  if(est.fase==='fin'){ const q=Math.sin(mio.t*.35)*.5; const D=(alto?4.6:4)+Math.min(8,est.gente.filter(x=>est.gana===2||x.eq===est.gana).length)*(alto?.8:.42); a.set(Math.sin(q)*D,1.6,Math.cos(q)*D); m.set(0,alto?.1:.55,0); fov=alto?70:48; }
  else if(j.fuera&&mio.t>(mio.caiT||0)+2.6){ a.set(0,6.4,mio.M.Z+(alto?14:8.6)); m.set(0,0,-.4); fov=alto?64:56; }
  else{ const c=j.cargando?j.carga*.7:0; a.set(j.x-f*((alto?6:4.7)-c),(alto?3.9:2.85)-c*.3+(tantos(mio.todos.length)?.9:0),j.z*.93); m.set(j.x+f*(alto?3.6:4.6),alto?.5:.75,j.z*.8); if(j.fuera){ a.set(j.x-f*4.6,2.3,j.z+1.5); m.set(j.x,.6,j.z); } fov-=c*5; }
  const k=Math.min(1,7*dt); ojoCel.lerp(a,k); miraCel.lerp(m,k); mio.sac*=Math.exp(-6*dt); const s=mio.sac*.13; cam.position.set(ojoCel.x+(Math.random()-.5)*s,ojoCel.y+(Math.random()-.5)*s,ojoCel.z+(Math.random()-.5)*s); cam.fov+=(fov-cam.fov)*Math.min(1,8*dt); cam.lookAt(miraCel);
}
function cicloCel(){
  if(!g||g.hidden||!mio||!est) return; const ahora=performance.now(), dt=Math.min(.12,(ahora-mio.ult)/1000); mio.ult=ahora; if(dt<=0) return;
  const t=mio.t=(horaTele()-est.salida)/1000, j=mio.j, fin=est.fase==='fin', f=j.eq?-1:1, juega=est.fase==='corre'&&!j.fuera&&t>=0;
  /* compañeros y rivales */
  for(const r of mio.todos){ if(r===j&&!j.fuera&&!fin) continue; const o=SOLO&&tv?tv.js[r.k]:null, q=r.rec; if(o){ r.x=o.x; r.z=o.z; r.vx=o.vx; r.vz=o.vz; r.ang=o.ang; r.fl=banderas(o); } else if(q){ const e=lim(t-q.t,0,.35), X=q.x+q.vx*e, Z=q.z+q.vz*e; if(Math.hypot(X-r.x,Z-r.z)>2.5){ r.x=X; r.z=Z; } r.vx=q.vx; r.vz=q.vz; r.x+=q.vx*dt+(X-r.x-q.vx*dt)*Math.min(1,9*dt); r.z+=q.vz*dt+(Z-r.z-q.vz*dt)*Math.min(1,9*dt); r.ang+=giro(q.ang-r.ang)*Math.min(1,10*dt); r.fl=q.fl; } r.rueda=r.fl&RUEDA?.2:0; r.guardia=r.fl&GUARDIA?.2:0; }
  /* yo */
  if(!fin&&!j.fuera){
    mio.m.x=juega?-mio.palY*f:0; mio.m.z=juega?mio.palX*f:0; if(!juega) mio.m.rueda=mio.m.guardia=0;
    /* va solito hasta el compañero que tocó; mover la palanca lo cancela */
    if(mio.va){ const o=mio.va, dx=o.x-j.x, dz=o.z-j.z, d=Math.hypot(dx,dz); if(!juega||!o.fuera||!o.sos||mio.oro||t>mio.vaT||Math.hypot(mio.palX,mio.palY)>.2) mio.va=null; else if(d>.6){ mio.m.x=dx/d; mio.m.z=dz/d; mio.vaT=Math.max(mio.vaT,t+1); } }
    const antes=j.rueda; const n=Math.max(1,Math.ceil(dt/.02)); for(let i=0;i<n;i++) C.mover(j,mio.m,dt/n,mio.M,mio.todos); if(j.rueda&&!antes) vibra(25);
    if(j.tiene>=0){ const R=mio.bs[j.tiene].hist.at(-1); if(R.due!==mio.i) { j.tiene=-1; j.cargando=0; } } if(j.tiene<0){ const k=mio.bs.findIndex(q=>q.hist.at(-1).due===mio.i); if(k>=0){ j.tiene=k; mio.tieneT=t; vibra(18); } }
    if(j.cargando) j.carga=Math.min(1,j.carga+dt/1.1); const p=punteria(); j.ang+=giro(p.a-j.ang)*Math.min(1,(j.cargando?22:9)*dt); mio.pun=p;
  }
  /* imagen */
  if(mu){
    mu.armar(mio.M); mio.todos.forEach((r,i)=>{ const m=mio.muns[i]=mio.muns[i]||mu.muneco(r.a), y=r===j&&!j.fuera, fl=y?banderas(j):r.fl; let s={x:r.x,z:r.z,ang:r.ang,vx:r.vx,vz:r.vz};
      if(fin){ const gan=est.gente.filter(a=>est.gana===2||a.eq===est.gana), n=gan.indexOf(r.a), k=gan.findIndex(a=>a.id===r.a.id); s={...(k>=0?enFila(k,gan.length):enBanca(est.gente.filter(a=>a.eq===r.eq).indexOf(r.a),r.eq,mio.M)),ang:Math.PI/2,vx:0,vz:0}; if(!m.fin2&&m.listo){ m.fin2=1; mu.suceso(m,'levanta'); mu.suceso(m,k>=0?'celebra':'triste'); } }
      mu.mueve(m,{...s,rueda:!fin&&fl&RUEDA,guardia:!fin&&fl&GUARDIA,carga:fin?0:fl&FUERTE?2:fl&CARGA?1:0,inmune:!fin&&fl&INMUNE,mio:r===j,ayuda:!fin&&!mio.oro&&r.fuera&&r.sos&&r.eq===j.eq&&r!==j},dt); });
    if(!fin){ for(const e of mio.evs) if(e.n>mio.visto&&t>=e.t){ mio.visto=e.n; if(e.i===mio.i&&(e.tp==='l'||e.tp==='h'&&!e.c&&t-(mio.miGolpe??-9)<2)){ if(SOLO&&e.tp==='h'){ son.golpe(e.a); mu.chispas({x:j.x,y:1.05,z:j.z},EQ[j.eq].c,16,3.8); } continue; } if(t-e.t<1.5) mostrarSuceso(mu,mio.muns,e,t,SOLO); } verBolas(mu,mio.bs,t,dt,mio.muns,mio.M,mio.todos,revisaBola,SOLO); } else for(let k=0;k<mu.nb;k++) mu.quitaBola(k);
    camaraCel(dt); mio.todos.forEach((r,i)=>mu.etiqueta(mio.muns[i],r.vidas,fin?est.gana===2||r.eq===est.gana:r!==j&&(!r.fuera||r.sos||mio.muns[i].caido>0),mu.cam.fov/52*(mu.cam.aspect<1?.85:1)*(tantos(mio.todos.length)?.62:1),r.fuera&&!fin?(r.salva>.05?'🤝'+'●'.repeat(Math.ceil(r.salva*4)):r.eq===j.eq&&r.sos&&!mio.oro?'🤝 ¡Sálvame!':'💥'):null));
    const v=juega&&mio.pun, mk=!fin&&mio.marca&&t<mio.marca.t?mio.marca:null; if(v&&j.cargando) mu.apunta(j,v.a,v.d,Math.max(.05,(j.carga-.3)/.7),v.si); else if(v&&!mk&&mio.tecla&&j.tiene>=0) mu.apunta(j,v.a,v.d,0,v.si); else mu.apunta(mk,mk?mk.a:0,mk?mk.d:0,mk?Math.max(.05,(mk.p-.3)/.7):0,mk?mk.si:0); mu.yoAro.visible=!fin&&!j.fuera; mu.yoAro.position.x=j.x; mu.yoAro.position.z=j.z; mu.confeti(fin,0,dt,ahora/1000); if(fin) mu.animar(dt); mu.dibujar(dt,ahora/1000);
  }
  if(!j.fuera&&!fin&&ahora-mio.mando>CADA(mio.todos.length)-8){ mio.mando=ahora; manda({t:Math.round(t*1000),d:[Math.round(j.x*100),Math.round(j.z*100),Math.round(j.ang*100),Math.round(j.vx*10),Math.round(j.vz*10),banderas(j)]},0); }
  hudCel(t,ahora,juega);
}
function hudCel(t,ahora,juega){
  const q=x=>g.querySelector(x), j=mio.j, po=(x,h)=>{ const e=q(x); if(e.h!==h){ e.h=h; e.innerHTML=h; } };
  g.classList.toggle('quieto',est.fase==='fin'); g.classList.toggle('afuera',!!j.fuera); q('.anima').hidden=!(j.fuera&&t>(mio.caiT||0)+2.6); po('.anima',j.sos&&!mio.oro?'🙋 ¡Sálvenme!':'📣 ¡Animar!');
  po('.cora',j.vidas>5?'❤️×'+j.vidas:'❤️'.repeat(j.vidas)+(mio.tot>j.vidas?`<s>${'❤️'.repeat(Math.min(5,mio.tot)-j.vidas)}</s>`:'')); const v=[0,1].map(e=>mio.todos.filter(r=>r.eq===e&&!r.fuera).length); po('.marca2',`<b class="r0">${v[0]}</b><b class="rel">${mio.oro?'🏆':mmss(limite(mio.todos.length)-Math.max(0,t))}</b><b class="r1">${v[1]}</b>`);
  const n=Math.ceil(-t); po('.cuenta',est.fase==='salida'&&n<=3&&n>0?String(n):t>=0&&t<.8?'¡YA!':'');
  const con=j.tiene>=0; po('.lanza',con?PC?'<span>🏐</span><small>LANZA<br>espacio</small>':'<span>👆</span><small>TOCA AL RIVAL</small>':`<span>🙌</span><small>ATRAPA${PC?'<br>espacio':''}</small>`); q('.lanza').classList.toggle('con',con); q('.lanza').style.setProperty('--p',j.cargando?(j.carga-.3)/.7:0); q('.rueda').style.setProperty('--q',j.desc/C.ESPERA_RUEDA);
  const pe=juega&&!j.inmune&&C.peligro(j,mio.bs.map(b=>b.vis?.b).filter(Boolean),.8); q('.borde').classList.toggle('ojo',!!pe); q('.rueda').classList.toggle('ya',!!pe&&!j.desc);
  let a=ahora<mio.avH?mio.aviso:''; if(!a){ if(est.fase==='salida') a=t<-3?`Eres de los <span style="color:${j.eq?'#8db8ff':'#ff8c98'}">${EQ[j.eq].n}</span> ${EQ[j.eq].i}`:''; else if(juega&&mio.va) a='🤝 ¡A salvar a '+esc(mio.va.a.nombre)+'!'; else if(juega&&!con&&t<7) a='¡Corre por una pelota! 🏐'; else if(juega&&con&&t-(mio.tieneT||0)>7) a='⏱️ ¡Lánzala ya!'; else if(juega&&con&&!j.cargando&&lanzados<3) a=PC?'⎵ Espacio lanza al del círculo amarillo':'👆 Toca a quien le quieres lanzar'; else if(juega&&!mio.oro&&(mio.todos.find(r=>r.eq===j.eq&&r.sos&&r.fuera))&&t%12<5) a=PC?'🤝 Acércate a tu compañero ponchado para salvarlo':'🤝 Toca a tu compañero ponchado para salvarlo'; else if(j.fuera&&t>(mio.caiT||0)+2.6) a=j.sos&&!mio.oro?(j.salva>.05?'🤝 ¡Te están desponchando!':'💥 Espera: si un compañero te toca, vuelves'):'Te poncharon 💥 ¡Anima a tu equipo!'; } if(!mu&&!a) a='Cargando la cancha…'; po('.aviso',a);
}
if(SOLO||!ES_TELEVISOR()){
  const cuadro=()=>{ requestAnimationFrame(cuadro); cicloCel(); }; requestAnimationFrame(cuadro);
  setInterval(()=>{ const ya=enJuego(); if(est?.juego==='ponchados'&&yo) abrirGuante(); if(!g) return; if(ya&&(!mio||mio.ronda!==est.ronda)) empezarMio(); if(g.hidden===!!ya) g.hidden=!ya; if(ya&&performance.now()-mio.ult>150) cicloCel(); },60);
  document.addEventListener('click',e=>{ if(e.target.closest('[data-volverp]')) oculto=0; });
}

/* ================= ficha del juego ================= */
/* muñecos ya ocupados: con más de 12 personas se pueden repetir */
const repetidos=(pers,en,mio)=>{ const c={}; for(const id of en) if(id!==mio&&pers[id]) c[pers[id]]=(c[pers[id]]||0)+1; const tope=Math.max(1,Math.ceil(en.length/LISTA.length)); return Object.keys(c).filter(p=>c[p]>=tope); };
/* puestos: cada equipo recibe hasta la mitad de la gente (11 personas: 6 y 5; 12: 6 y 6) */
const presentes=()=>{ const l=conectados(); return l.length?l:S.en.filter(id=>jugadores[id]); };
const cuentaCupos=()=>{ const l=presentes(), e=S.elige||{}, c=[0,0]; l.forEach(id=>{ if(e[id]===0||e[id]===1) c[e[id]]++; }); return {n:l.length,max:Math.max(1,Math.ceil(l.length/2)),c}; };
const huecos=q=>{ return [0,1].map(e=>{ const otro=q.c[1-e], tope=q.n%2&&otro>=q.max?q.max-1:q.max; return Math.max(tope,q.c[e]); }); };
if(!SOLO&&ES_TELEVISOR()) setInterval(()=>{ if(S.juego==='ponchados'&&!S.intro&&['listo','fin'].includes(S.fase)&&JSON.stringify(cuentaCupos())!==JSON.stringify(S.cupos)) cambio(); },1500);
const cajita=h=>`<div class="caja">${h}</div>`;
const colores=s=>{ const q=s.cupos||{n:1,max:1,c:[0,0]}, m=(s.elige||{})[yo], h=huecos(q); return `<div class="colores">${[0,1].map(e=>`<button data-voto="e:${e}" style="--c:${EQ[e].c}" class="${m===e?'activo':''}" ${m!==e&&q.c[e]-0>=huecos({...q,c:q.c.map((x,i)=>x-(m===i?1:0))})[e]?'disabled':''}>${m===e?'✅ ':''}${EQ[e].n}<small>${q.c[e]>=h[e]?'Lleno · ':''}${q.c[e]} de ${h[e]}</small></button>`).join('')}<button data-voto="e:x" style="--c:#5b4bb0" class="${m===undefined?'activo':''}">🎲<small>Donde falte</small></button></div>`; };
const escoge=(sel,otros,dato)=>`<div class="escoge">${LISTA.map(p=>`<button ${dato}="p:${p}" class="${sel===p?'activo':''}" ${otros.includes(p)?'disabled':''}>${carita(p)}${PERS[p]}</button>`).join('')}</div>`;
const num=(n,a,b)=>Number.isFinite(n)?lim(n,a,b):0;
window.EXTRA.ponchados={t:'🏐 Ponchados',
  nueva(){ limpiarTv(); Object.assign(S,{real:'',fase:'listo',texto:'',gente:[],listos:[],res:[],auto:0,salida:0,robots:SOLO||S.robots===true,nivel:S.nivel||'normal',cuantos:S.cuantos||6,mismos:false,elige:SOLO?S.elige||{}:{},cam:'auto',pers:S.pers||{},gana:-1,mvp:''}); },
  fin(){}, vivo(id){ if(jugadores[id]) vivos[id]=Date.now(); },
  accion(a,x){
    const quieta=S.fase==='listo'||S.fase==='fin';
    if(a==='empezar'&&quieta){ const l=conectados(); if(!puede(l)){ avisoTele('Se necesitan al menos 2 celulares para jugar ponchados.'); return false; } arrancar(l,S.mismos); }
    else if(a==='robots'&&quieta) S.robots=!S.robots; else if(a==='nivel'&&C.NIVEL[x]&&quieta) S.nivel=x; else if(a==='cuantos'&&['2','4','6','10','20','30'].includes(String(x))&&quieta) S.cuantos=Number(x);
    else if(a==='mismos'&&quieta) S.mismos=!S.mismos;
    else if(a==='cam'&&(PLANOS[x]||String(x).startsWith('a:'))){ S.cam=x; if(tv) tv.plano.h=0; }
    else if(a==='terminar'&&S.fase==='corre'){ terminar(); return false; } else return false;
  },
  recibir(d){
    if(d.t!=='voto'||!jugadores[d.id]||!['listo','fin'].includes(S.fase)) return false; vivos[d.id]=Date.now(); if(!S.en.includes(d.id)) S.en.push(d.id);
    if(typeof d.v==='string'&&d.v.startsWith('p:')){ const p=d.v.slice(2); if(!PERS[p]||repetidos(S.pers,S.en,d.id).includes(p)) return false; S.pers={...S.pers,[d.id]:p}; return; }
    if(d.v==='e:0'||d.v==='e:1'||d.v==='e:x'){ const e={...(S.elige||{})}; delete e[d.id]; if(d.v!=='e:x'){ const q=Number(d.v[2]); S.elige=e; const k=cuentaCupos(); if(k.c[q]>=huecos(k)[q]){ return; } e[d.id]=q; } S.elige=e; return; }
    if(d.v!=='listo') return false; if(!S.listos.includes(d.id)){ S.listos.push(d.id); pitar(660,.12); } const l=conectados(); if(puede(l)&&l.every(id=>S.listos.includes(id))) S.auto=Date.now()+4000;
  },
  deCelular(d){
    if(d.j!=='p'||!tv||d.r!==S.ronda||!['salida','corre'].includes(S.fase)) return; const j=tv.js.find(q=>q.a.id===d.id&&!q.a.bot); if(!j) return; vivos[d.id]=Date.now(); const t=tv.t=hora();
    if(d.x==='a'){ if(j.fuera&&t-(j.animo||0)>2){ j.animo=t; anotaEv('c',t,j.i); mundo?.animar(.5); if(!SOLO) publicoGrita(.07); } return; }
    if(j.rec) j.rec.h=t; const q=tv.bs[d.k], bien=l=>Array.isArray(l)&&l.every(Number.isFinite);
    if(d.x==='t'){ if(!q||j.fuera||S.fase!=='corre'||tv.fin||!bien(d.o)||!bien(d.v)||j.tiene!==d.k||Math.hypot(...d.v)>24) return; const te=lim(d.te/1000,t-.5,t+RETRASO+.1); j.ang=num(d.a,-9,9); lanzarla(j,d.k,te,{x:d.o[0],y:d.o[1],z:d.o[2]},{vx:d.v[0],vy:d.v[1],vz:d.v[2]},d.f); }
    else if(d.x==='h'||d.x==='g'){ const R=q&&q.hist[q.hist.length-1]; if(!R||R.seq!==d.s||!R.viva||R.viva===j.eq+1||!bien(d.b)){ (tv.rech=tv.rech||[]).push([d.x,d.k,d.s,R?.seq,R?.viva,R?.due,Math.round(t*100)/100,d.te/1000]); return; } const te=lim(d.te/1000,Math.max(R.te,t-1),t), b={x:d.b[0],y:d.b[1],z:d.b[2],vx:d.b[3]||0,vy:d.b[4]||0,vz:d.b[5]||0,de:R.de}; if(d.x==='h') ponchar(j,d.k,te,b,num(d.f,0,25),num(d.dir,-9,9)); else atrapar(j,d.k,te,b); }
    else if(bien(d.d)&&d.d.length>5){ const n=d.d, s=j.eq?1:-1; if(j.fuera) return; const te=Math.abs(t-d.t/1000)<2?Math.min(d.t/1000,t+.05):t-.06; if(j.rec&&te<=j.rec.t) return; j.rec={x:s*lim(n[0]/100*s,.3,tv.M.X+.8),z:lim(n[1]/100,-tv.M.Z-.6,tv.M.Z+.6),ang:num(n[2]/100,-99,99),vx:lim(n[3]/10,-10,10),vz:lim(n[4]/10,-10,10),fl:n[5]&31,t:te,h:t}; j.h.push({...j.rec}); if(j.h.length>60) j.h.splice(0,30); j.carga=n[5]&FUERTE?1:0; }
    if(d.x&&tv?.sucio){ tv.sucio=0; difundirPartido(); }
  },
  deTele(d){
    if(d.j!=='p'||!mio||d.r!==mio.ronda||!Array.isArray(d.p)) return; const t=(horaTele()-est.salida)/1000, te=Math.abs(t-d.t/1000)<2?d.t/1000:t-.1, prim=mio.visto<0; mio.oro=d.o;
    d.p.forEach((n,i)=>{ const r=mio.todos[i]; if(!r) return; if(i===mio.i){ if(prim&&!SOLO&&t>1&&!r.fuera){ r.x=n[0]/100; r.z=n[1]/100; } if(n[6]<r.vidas){ const c=g?.querySelector('.cora'); if(c){ c.classList.add('pum'); setTimeout(()=>c.classList.remove('pum'),260); } if(t-(mio.miGolpe??-9)>2) decir('🙌 ¡Te la atraparon!'); } if(n[7]&&!r.fuera){ mio.caiT=t; r.tiene=-1; r.cargando=0; vibra([200,60,200]); decir('💥 ¡Te poncharon!',2200); } } if(i===mio.i&&!n[7]&&r.fuera){ Object.assign(r,{x:n[0]/100,z:n[1]/100,vx:0,vz:0,inmune:2,aturde:0,rueda:0,desc:0,guardia:0,gdesc:0,tiene:-1,cargando:0,carga:0}); mio.va=null; mio.m.rueda=mio.m.guardia=0; decir('🤝 ¡Te desponcharon! ¡A jugar!',2200); vibra([60,40,60]); } r.vidas=n[6]; r.fuera=n[7]?1:0; r.sos=n[7]>1; r.salva=n[7]>1?(n[7]-2)/8:0; r.rec={x:n[0]/100,z:n[1]/100,ang:n[2]/100,vx:n[3]/10,vz:n[4]/10,fl:n[5],t:te}; });
    for(const n of d.b||[]){ const q=mio.bs[n[0]]; if(!q) continue; if(n[1]>q.seq||n[1]<q.seq&&q.seq%1&&t-q.loc>1.1){ q.seq=n[1]; const R=delPapel(n); if(q.hist.at(-1).seq%1) q.hist.pop(); q.hist.push(R); } }
    for(const n of d.e||[]) if(n[0]>mio.visto&&!mio.evs.some(e=>e.n===n[0])){ mio.evs.push({n:n[0],tp:n[1],t:n[2]/1000,i:n[3],a:n[4],b:n[5],c:n[6]}); if(mio.evs.length>50) mio.evs.shift(); } if(prim) mio.visto=Math.max(0,...(t>1.5&&!SOLO?(d.e||[]).map(n=>n[0]):[0]));
  },
  tele(){
    mostrarTv(); const l=S.en.filter(id=>jugadores[id]); S.cupos=cuentaCupos(); const hu=huecos(S.cupos), tot=[0,1].map(e=>`<span class="chapa" style="background:${EQ[e].c}">${EQ[e].n} ${S.cupos.c[e]} de ${hu[e]}</span>`).join('');
    if(S.fase==='listo') return `<div class="panel ${l.length>14?'gentio':''}"><div class="preg" style="font-size:min(8vh,5vw)">🏐 Ponchados</div><div class="turno" style="font-size:3.6vh">Escojan color y muñeco, y toquen ¡Listo! · Los equipos siempre quedan parejos</div>${l.length>1?`<div class="fila">${tot}</div>`:''}<div class="fila">${l.map(id=>`<span class="chapa ${S.listos.includes(id)?'ya':''}" ${(S.elige||{})[id]>=0?`style="border:.5vh solid ${EQ[S.elige[id]].c}"`:''}>${S.listos.includes(id)?'✔ ':''}${S.pers[id]?carita(S.pers[id]):cara(id)} ${esc(nombre(id))}</span>`).join('')||'<span class="chapa">Escaneen el código para entrar</span>'}</div>${S.auto?'<div class="turno">🏐 ¡Armando los equipos!</div>':''}</div>`;
    if(S.fase!=='fin') return ''; const fila=r=>`<div style="--c:${EQ[r.eq].c}">${carita(r.per)}<span class="nom">${r.id===S.mvp?'⭐ ':''}${r.bot?'🤖 ':''}${esc(r.n)}</span><span>💥${r.da}${r.at?' 🙌'+r.at:''}${r.re?' 🤝'+r.re:''}</span>${r.bot?'':`<b>+${r.pts}</b>`}</div>`;
    return `<div class="panel final ${S.res.length>16?'tantos':S.res.length>8?'muchos':''}"><div class="preg" style="font-size:5.4vh">${S.gana===2?'🤝 ¡Empate!':`${EQ[S.gana].i} ¡Ganaron los ${EQ[S.gana].n}!`}</div>${(S.gana===2?[0,1]:[S.gana,1-S.gana]).map(e=>`<div class="lado">${S.res.filter(r=>r.eq===e).map(fila).join('')}</div>`).join('')}<div class="turno" style="font-size:2.4vh">💥 golpes · 🙌 atrapadas · 🤝 salvados · ⭐ la figura</div>${S.auto?'<div class="turno">🏐 ¡Otro partido!</div>':''}</div>`;
  },
  mando(s,b){
    if(s.fase==='salida') return '<p class="nota">🏐 Presentando los equipos…</p>';
    if(s.fase==='corre') return '<h3>¿Qué mostramos en la tele?</h3><div class="fila">'+Object.entries(PLANOS).map(([k,t])=>b('cam',k,t,s.cam===k?'activo':'')).join('')+'</div><h3>Seguir a</h3><div class="fila">'+(s.gente||[]).filter(a=>!a.bot).map(a=>b('cam','a:'+a.id,EQ[a.eq].i+' '+esc(a.nombre),s.cam==='a:'+a.id?'activo':'')).join('')+'</div><div class="fila">'+b('terminar','','🏁 Terminar ya','rojo')+'</div>';
    const si=(s.listos||[]).length; return '<div class="fila">'+b('empezar','',s.fase==='fin'?'🏐 Otro partido':'🏐 Armar equipos y jugar','oro grande')+'</div><p class="nota">'+(si?`Listos: ${si}. `:'')+'Arranca solo cuando todos tocan ¡Listo!</p><div class="fila">'+(s.fase==='fin'?b('mismos','',s.mismos?'🔁 Mismos equipos':'🔀 Equipos nuevos',s.mismos?'activo':''):'')+b('robots','',s.robots?'🤖 Con robots':'🤖 Sin robots',s.robots?'activo':'')+'</div>'+(s.robots?'<div class="fila">'+[['facil','🙂 Fácil'],['normal','😎 Normal'],['pro','🔥 Pro']].map(([k,x])=>b('nivel',k,x,s.nivel===k?'activo':'')).join('')+'</div>':'');
  },
  cel(s){
    const a=(s.gente||[]).find(x=>x.id===yo); if(s.fase==='salida'||s.fase==='corre') return a?(oculto===s.ronda?cajita('<button class="grande oro" data-volverp="1">🏐 Volver al partido</button>'):cajita('🏐 ¡A jugar!')):cajita('<div class="preg">📺 Mira el partido en la tele</div>Entras en el próximo.');
    const listo=(s.listos||[]).includes(yo), r=(s.res||[]).find(x=>x.id===yo), p=(s.pers||{})[yo]||'', otros=repetidos(s.pers||{},s.en||[],yo);
    return cajita((s.fase==='fin'&&r?`<div class="preg">${s.gana===2?'🤝 ¡Empate!':r.eq===s.gana?'🏆 ¡Ganó tu equipo!':'💪 ¡Casi! La próxima es tuya'}</div><span>💥 ${r.da} golpes · 🙌 ${r.at} atrapadas · <b>+${r.pts}</b></span>`:'<div class="preg">🏐 Ponchados</div>')+(listo?'<b>✅ Listo. Esperando a los demás…</b>':`<button class="grande verde" data-voto="listo">${s.fase==='fin'?'🔁 ¡Otro partido!':'✅ ¡Listo!'}</button>`))+cajita('<b>Escoge tu equipo</b>'+colores(s))+cajita('<b>Escoge tu muñeco</b>'+escoge(p,otros,'data-voto')+'<span class="nota">Izquierda: moverse. Para lanzar, toca a la persona o el lugar; si dejas el dedo un momento, sale más duro. Sin pelota, 🙌 atrapa. 🤸 esquiva. 🤝 Toca a un compañero ponchado para salvarlo: vuelve una vez, con un corazón.'+(PC?'<br>⌨️ En computador: flechas para moverte, ESPACIO lanza y atrapa, X esquiva. Para salvar, acércate al compañero.':'')+'</span>');
  },
  _solo(){ caja=Object.assign(document.createElement('div'),{innerHTML:'<div class="cuenta"></div><div class="rotulo"></div>'}); voces(); activa=true; ult=performance.now(); requestAnimationFrame(cuadroTv); abrirGuante(); },
  _kit:{son,soplo,tono,musica,grita:publicoGrita,conectados,vive:id=>vivos[id]=Date.now(),cuentaCupos,huecos,colores,escoge,repetidos,carita,mezcla,mmss,ROBOTS},
  _escoge:sel=>escoge(sel,[],'data-per'), _tv:()=>tv, _mio:()=>mio, _mu:()=>mu||mundo, _aprieta:o=>aprieta(o), _objetivo:(x,y)=>objetivo(x,y), _suelta:()=>suelta(), PERS, EQ, LISTA, PC
};
})();
