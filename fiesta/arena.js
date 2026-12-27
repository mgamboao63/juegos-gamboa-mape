/* Competencias: obstáculos, rey de la plataforma, pisos que se caen, guerra de colores, captura la bandera y fútbol con carros.
   Un solo motor para los seis. Cada celular o computador mueve lo suyo; la tele junta a todos, lleva lo que es común y los robots. */
(function(){
const SOLO=!!window.SOLO, A=window.ARENA, {JUEGOS,lim,giro}=A, IDS=Object.keys(JUEGOS), U=window.MUNDOP, {PERS,EQ}=U, LISTA=Object.keys(PERS), K=window.EXTRA.ponchados._kit, {son,tono,soplo,carita,mezcla,mmss}=K;
const MAXG=30, PREP=7.5, ORO=60, AIRE=1,ACC=2,INMUNE=4,ATURDE=8,LLEVA=16,FUERA=32,LLEGO=64;
const tantos=n=>n>16, RET=n=>tantos(n)?.36:.26, CADA=n=>tantos(n)?140:95, PC=matchMedia('(hover:hover) and (pointer:fine)').matches;
const COLOR=i=>`#${new THREEmini(i).hex}`; function THREEmini(i){ const h=(i*137.5+8)%360/60, s=.78, l=i%3===2?.42:i%3?.62:.52, c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs(h%2-1)), m=l-c/2, q=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x]; this.hex=q.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join(''); }
const COL=Array.from({length:MAXG},(_,i)=>COLOR(i)), es=()=>JUEGOS[S.juego]?S.juego:null, enSerio=n=>Number.isFinite(n), num=(n,a,b)=>enSerio(n)?lim(n,a,b):0, R=Math.round;
for(const id of IDS) window.PREGUNTAS[id]={'Competencia':['-']};

document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#arena{position:fixed;inset:0;z-index:1;background:#8fd0ff}#arena>canvas{width:100%;height:100%;display:block}
.en-arena #medio,.en-arena #tira,.en-arena #barra,.en-arena #tele header{position:relative;z-index:2}.en-arena #barra{background:#150f3fe6}.en-arena #escena{text-shadow:0 .4vh 1.6vh #000c}
.en-arena #escena .panel{background:#150f3fd8;border-radius:3vh;padding:3vh 3vw;display:flex;flex-direction:column;gap:2vh;align-items:center;max-width:100%}
#arena .marca{position:absolute;top:2vh;left:50%;transform:translateX(-50%);display:flex;font-weight:800;border-radius:1.6vh;overflow:hidden;box-shadow:0 .6vh 2vh #0006}#arena .marca>div{padding:.5vh 1.8vw;font-size:3.8vh;display:flex;align-items:center}
.r0{background:${EQ[0].c}}.r1{background:${EQ[1].c}}#arena .rel,#pad .rel{background:#120c38;color:#ffd86b;font-variant-numeric:tabular-nums}
#arena .lista{position:absolute;top:2vh;display:flex;flex-direction:column;gap:.4vh;width:17vw;font-size:2.2vh;font-weight:700}#arena .l0{left:1.2vw}#arena .l1{right:1.2vw}#arena .lista>div{display:flex;align-items:center;gap:.5vw;background:#120c38c9;border-radius:.9vh;padding:.2vh .6vw;border-left:.6vh solid var(--c)}#arena .nom{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#arena .no{opacity:.45;filter:grayscale(1)}#arena .muchas{font-size:1.7vh;gap:.22vh;width:14.5vw}
#arena .rotulo{position:absolute;left:50%;bottom:5vh;transform:translate(-50%,3vh);opacity:0;background:linear-gradient(90deg,#e63946,#c02a8c);border-radius:1.4vh;padding:1vh 2.4vw;font-size:4.2vh;font-weight:800;transition:all .25s;white-space:nowrap}#arena .rotulo.ya{opacity:1;transform:translate(-50%,0)}
#pad{position:fixed;inset:0;z-index:7;background:#8fd0ff;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;overflow:hidden;font-weight:800}#pad>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#pad .arriba{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));pointer-events:none}
#pad .yo{font-size:19px;background:#120c38b0;border-radius:14px;padding:3px 13px;min-width:84px;text-align:center}#pad .marca2{display:flex;border-radius:12px;overflow:hidden;font-size:20px;line-height:1.7}#pad .marca2 b{padding:0 12px}#pad .salir{pointer-events:auto;background:#120c3899;padding:8px 13px}
#pad .aviso{position:absolute;left:0;right:0;top:max(54px,13%);text-align:center;font-size:clamp(18px,5.6vmin,32px);line-height:1.15;text-shadow:0 3px 10px #000c,0 0 3px #000a;pointer-events:none;padding:0 12px}
#pad .zona{position:absolute;left:0;bottom:0;width:58%;height:82%;touch-action:none}#pad .palanca{position:absolute;width:128px;height:128px;margin:-64px;border-radius:50%;background:#120c3866;border:2px solid #fff8;pointer-events:none}#pad .palanca i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;border-radius:50%;background:#ffffffd8}
#pad .accion{position:absolute;width:132px;height:132px;right:max(20px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;touch-action:none;border:3px solid #fffb;line-height:1.05;text-shadow:0 1px 4px #000a;padding:0;font-size:44px;--q:0;background:conic-gradient(#000a calc(var(--q)*360deg),#0000 0),#1c7d49e6}#pad .accion *{pointer-events:none}#pad .accion small{font-size:14px}#pad .accion.usa{filter:brightness(1.3);transform:scale(.95)}
#pad .barra{position:absolute;left:50%;transform:translateX(-50%);top:46px;width:min(46vw,420px);height:9px;border-radius:6px;background:#120c3890}#pad .barra i{position:absolute;top:-4px;width:9px;height:17px;border-radius:5px;background:#fff;margin-left:-4px;opacity:.75}#pad .barra i.mi{background:#ffd23f;opacity:1;width:14px;height:21px;top:-6px;margin-left:-7px;z-index:1}
#pad.afuera .accion,#pad.afuera .zona,#pad.quieto .accion,#pad.quieto .arriba,#pad.quieto .palanca,#pad.quieto .barra{display:none}
@media (orientation:portrait){#pad .zona{height:62%}#pad .accion{bottom:max(44px,env(safe-area-inset-bottom))}}
`}));

/* ================= narrador y sonidos ================= */
let voz=null, hablaH=0;
const suena=()=>typeof audio!=='undefined'&&audio?.state==='running';
function hablar(t,ya){ if(!voz||!suena()) return; const h=Date.now(); if(h<hablaH&&!ya) return; const l=voz[t]; if(!l?.length) return; const v=l[Math.floor(Math.random()*l.length)]; hablaH=h+v[1]*1000+(ya?500:2600); bufer('arena-voz.mp3').then(b=>{ if(!b) return; const n=audio.createBufferSource(); n.buffer=b; n.connect(audio.destination); n.start(0,v[0],v[1]); }); }
const cargaVoz=()=>{ if(!voz) fetch('audio/arena-voz.json?v=1').then(r=>r.json()).then(j=>voz=j).catch(()=>{}); };
const ruido={salto:()=>tono(260,560,.13,.1,'triangle'),accion:id=>id==='futbol'?soplo('bandpass',300,1500,.45,.22,.7):soplo('bandpass',600,1700,.16,.2,1),e:()=>son.golpe(9),x:()=>{ tono(620,90,.7,.16,'sine'); K.grita(.1); },m:()=>{ [523,659,784,1047].forEach((f,i)=>tono(f,f,.18,.12,'triangle',i*.09)); K.grita(.2); },k:()=>{ soplo('lowpass',1800,200,.35,.5); tono(420,900,.18,.12,'triangle'); },p:()=>{ [659,880,1175].forEach((f,i)=>tono(f,f,.18,.13,'triangle',i*.09)); K.grita(.2); },r:()=>tono(440,880,.2,.13,'triangle'),t:()=>{ tono(500,180,.22,.16,'square'); },q:f=>son.bote(lim(f,2,11)),g:()=>{ son.pito(); K.grita(.32); },s:()=>son.pito()};

/* ================= TELE ================= */
let caja=null, mundo=null, tv=null, activa=false, ult=0; const elegir=q=>caja.querySelector(q), hora=()=>(Date.now()-S.salida)/1000, nom=j=>esc(j.a.nombre);
function mostrarTv(){
  if(!caja){ caja=Object.assign(document.createElement('div'),{id:'arena',innerHTML:'<canvas></canvas><div class="lista l0"></div><div class="lista l1"></div><div class="marca" hidden></div><div class="cuenta"></div><div class="rotulo"></div>'}); $('tele').prepend(caja);
    U.cargarBase().then(()=>{ mundo=MUNDOA.crear(elegir('canvas'),true); LISTA.forEach(p=>U.leer(p).catch(()=>{})); }).catch(()=>avisoTele('No se pudo abrir el juego en 3D. Revisa el internet y recarga.')); cargaVoz(); }
  caja.hidden=false; document.body.classList.add('en-arena'); if(!activa){ activa=true; ult=performance.now(); requestAnimationFrame(cuadroTv); }
}
function esconderTv(){ activa=false; if(caja) caja.hidden=true; document.body.classList.remove('en-arena'); K.musica(false); limpiarTv(); }
function limpiarTv(){ tv?.muns.forEach(m=>m?.quitar()); mundo?.sinCarros(); mundo?.guiar(null); tv=null; }
function rotulo(t,ms=2400){ const r=caja&&elegir('.rotulo'); if(!r) return; r.innerHTML=t; r.classList.add('ya'); clearTimeout(r.t); r.t=setTimeout(()=>r.classList.remove('ya'),ms); }

/* arma la partida: la misma receta la siguen la tele y cada celular, así todos ven el mismo mundo */
function armar(D,gente,sem){
  const n=gente.length, lado=e=>gente.filter(a=>a.eq===e).length, w=D.crear(n,sem); w.tam=[lado(0),lado(1)]; A.arcos(w); const c=[0,0];
  const js=gente.map((a,i)=>{ const eq=D.equipos?a.eq:0, k=c[eq]++, p=D.equipos?D.salida(w,k,w.tam[eq],eq):D.salida(w,k,n); return Object.assign(A.nuevo(eq,p),{a,i,k,ini:p,rec:null,fl:0,ven:A.ventaja(D,w,eq)}); }); return {w,js};
}
function arrancar(ids,mismos){
  const D=JUEGOS[S.juego], antes=S.gente||[]; limpiarTv(); ids=mezcla(ids.slice(0,MAXG)); const bots=[]; if(S.robots) for(let i=0;ids.length+bots.length<(S.cuantos||6);i++) bots.push('bot'+i);
  let l=[...ids,...bots].map(id=>({id,eq:0})); if(D.equipos){ l=CANCHA.reparte(l.map(a=>a.id),S.elige||{}); const de=id=>antes.find(a=>a.id===id)?.eq; if(mismos&&!Object.keys(S.elige||{}).length&&antes.length===l.length&&l.every(a=>de(a.id)!==undefined)) l=l.map(a=>({...a,eq:de(a.id)})); l=[...l.filter(a=>!a.eq),...l.filter(a=>a.eq)]; } else l=mezcla(l);
  S.pers=S.pers||{}; const us=new Set(), nb=mezcla(K.ROBOTS); l.forEach(a=>{ const p=S.pers[a.id]; if(PERS[p]&&!a.id.startsWith('bot')){ a.per=p; us.add(p); } }); let li=mezcla(LISTA.filter(p=>!us.has(p))); l.forEach((a,i)=>{ a.bot=a.id.startsWith('bot')?1:0; a.nombre=a.bot?nb[i%nb.length]:nombre(a.id); if(!a.per){ if(!li.length) li=mezcla(LISTA); a.per=li.pop(); } if(!D.equipos) a.color=COL[i]; });
  Object.assign(S,{gente:l,sem:Math.floor(Math.random()*1e9),listos:[],res:[],auto:0,ronda:Math.max(Date.now(),S.ronda+1),salida:Date.now()+(SOLO?4200:PREP*1000),fase:'salida',gana:-1,mvp:''});
  const {w,js}=armar(D,l,S.sem); js.forEach(j=>{ j.h=[]; j.hum=!j.a.bot; j.cer={nivel:S.nivel||'normal'}; j.nv=j.a.bot?A.NIVEL[j.cer.nivel].v:1; });
  tv={D,w,js,muns:[],ev:[],nev:0,visto:0,luz:9,fin:0,oro:0,t:-9,hb:[],ctx:null,cam:{h:0}};
  tv.ctx={ev:anotaEv,rotulo,hablar,nom,mio:j=>j.a.bot||dormido(j),saca(j){ if(j.fuera) return; j.fuera=Math.max(.01,tv.t); anotaEv('x',j.i); rotulo(`💥 ¡Se cayó ${nom(j)}!`,1500); hablar('fuera'); },lleva(j,p){ A.poner(j,{y:0,...p}); j.ep++; j.rec=null; j.h.length=0; tv.sucio=1; }};
}
const dormido=j=>!j.a.bot&&(!j.rec||tv.t-j.rec.h>2.2)&&!(j.epT>tv.t-1.5);
function anotaEv(tp,i,a=0,b=0){ tv.ev.push({n:++tv.nev,tp,t:Math.max(0,tv.t),i,a,b}); if(tv.ev.length>40) tv.ev.shift(); tv.sucio=1; }
function empujones(j){ const {D,w,js}=tv; for(const [o,a,f] of D.empuja(w,j,js)){ if(o.inmune) continue; anotaEv('e',o.i,R(a*100)/100,f); j.pu=(j.pu||0)+1; if(o.a.bot||dormido(o)) D.recibe(o,a,f); else o.inmune=.7; } }
const banderas=j=>(j.aire>.06?AIRE:0)|(j.acc?ACC:0)|(j.inmune?INMUNE:0)|(j.aturde?ATURDE:0)|(j.lleva?LLEVA:0)|(j.fuera?FUERA:0)|(j.llego?LLEGO:0);
const foto=(j,t)=>({t,x:j.x,y:j.y,z:j.z,ang:j.ang,vx:j.vx,vy:j.vy,vz:j.vz,fl:banderas(j)}), guarda=(j,q)=>{ j.h.push(q); if(j.h.length>70) j.h.splice(0,30); };
function donde(j,tr){ const h=j.h; if(!h.length) return foto(j,tr); let i=h.length-1; while(i>0&&h[i].t>tr) i--; const a=h[i], b=h[i+1]; if(!b||tr<a.t){ const e=lim(tr-a.t,0,.25); return {...a,x:a.x+a.vx*e,z:a.z+a.vz*e,y:a.fl&AIRE?a.y+a.vy*e-11*e*e:a.y}; } if(Math.hypot(a.x-b.x,a.z-b.z)>3.4||Math.abs(a.y-b.y)>5) return a; const k=(tr-a.t)/Math.max(.001,b.t-a.t), m=q=>a[q]+(b[q]-a[q])*k; return {x:m('x'),y:m('y'),z:m('z'),vx:m('vx'),vy:m('vy'),vz:m('vz'),ang:a.ang+giro(b.ang-a.ang)*k,fl:a.fl}; }
const lider=()=>{ const g=tv.D.goles(tv.w); return g[0]>g[1]?0:g[1]>g[0]?1:2; };
function pasoTv(dt){
  const {D,w,js}=tv, t=tv.t=hora();
  if(S.fase==='salida'){ const n=Math.ceil(-t); if(n!==tv.luz&&n<=3){ tv.luz=n; const x=elegir('.cuenta'); if(x) x.textContent=n>0?n:'¡YA!'; if(n>0) pitar(520,.18); } if(t<0){ js.forEach(j=>guarda(j,foto(j,t))); return; } S.fase='corre'; son.pito(); hablar('arranca',true); setTimeout(()=>{ const x=caja&&elegir('.cuenta'); if(x) x.textContent=''; },900); cambio(); }
  if(S.fase!=='corre') return;
  for(const j of mezcla(js)){
    if(j.fuera) continue; const r=j.rec;
    if(j.a.bot||dormido(j)||!r){ const m=j.a.bot&&!tv.fin?D.robot(w,j,t,js,j.cer):{x:0,z:0}, ll=j.llego; A.mover(D,w,j,m,dt,t,js); if(j.hizo&&D.empuja) empujones(j); if(j.hum&&!ll) j.llego=0; guarda(j,foto(j,t)); }
    else{ const e=lim(t-r.t,0,.3), x=r.x+r.vx*e, z=r.z+r.vz*e; for(const k of ['inmune','desc']) if(j[k]>0) j[k]=Math.max(0,j[k]-dt); j.x=x; j.z=z; j.y=r.fl&AIRE?r.y+r.vy*e-11*e*e:r.y; j.vx=r.vx; j.vz=r.vz; j.vy=r.vy; j.ang=r.ang; j.acc=r.fl&ACC?.1:0; j.aturde=r.fl&ATURDE?.1:0; j.aire=r.fl&AIRE?.2:0; if(!j.llego){ const q=j.llego; D.luego?.(w,j,t); j.llego=q; } }
  }
  const q=D.paso(w,js,t,dt,tv.ctx); if(q&&!tv.fin) tv.fin=q;
  if(D.id==='futbol'){ tv.hb.push([t,w.b.x,w.b.y,w.b.z]); if(tv.hb.length>60) tv.hb.shift(); }
  const L=D.lim(js.length); if(t>L-10&&!tv.diez&&L>60){ tv.diez=1; if(!tv.fin) hablar('diez',true); }
  if(t>L&&!tv.fin){ if(D.tope&&lider()===2&&t<L+ORO){ if(!tv.oro){ tv.oro=1; rotulo('🏆 ¡El próximo punto gana!',3500); hablar('oro',true); } } else{ tv.fin=t+.6; rotulo('⏱️ ¡Tiempo!'); son.pito(); } } if(tv.oro&&!tv.fin&&lider()!==2) tv.fin=t+1.8;
  if(!SOLO&&t>25&&!js.some(j=>j.hum&&j.rec&&t-j.rec.h<20)) tv.fin=tv.fin||t;
  if(tv.fin&&t>=tv.fin) return terminar(); if(tv.sucio){ tv.sucio=0; difundirArena(); }
}
function terminar(){
  if(!tv) return; const {D,w,js}=tv; let o;
  if(D.equipos){ S.gana=lider(); o=[...js].sort((a,b)=>D.figura(b)-D.figura(a)); const m=D.figura(o[0])>0?o[0]:null; S.mvp=m?m.a.id:''; S.goles=D.muestra?D.muestra(w,D.goles(w)):D.goles(w); S.res=o.map(j=>({id:j.a.id,n:j.a.nombre,bot:j.a.bot,eq:j.eq,per:j.a.per,d:D.dato(j),pts:(S.gana===2?2:j.eq===S.gana?3:1)+(j===m?1:0)})); hablar(S.gana===2?'empate':S.gana?'azul':'rojo',true); }
  else{ o=D.orden(w,js); S.gana=-1; S.mvp=o[0].a.id; S.goles=null; S.res=o.map((j,i)=>({id:j.a.id,n:j.a.nombre,bot:j.a.bot,eq:0,per:j.a.per,color:j.a.color,d:D.nota(w,j),pts:[5,3,2][i]||1})); hablar('gana',true); }
  S.res.forEach(r=>{ if(!r.bot&&jugadores[r.id]) punto(r.id,D.t.replace(/^\S+ /,''),r.pts); }); S.fase='fin'; S.listos=[]; if(!SOLO) S.elige={}; sonar('bien'); caja&&elegir('.rotulo')?.classList.remove('ya'); cambio();
}
function difundirArena(todo){
  if(!tv||!red.connected) return; const {D,w,js,t}=tv;
  red.publish(RAIZ+'fiesta/pista',JSON.stringify({j:'a',r:S.ronda,t:R(t*1000),p:js.map(j=>[R(j.x*100),R(j.y*100),R(j.z*100),R(j.ang*100),R(j.vx*10),R(j.vy*10),R(j.vz*10),banderas(j),j.ep,j.preso>t?R(j.preso*10):0]),e:tv.ev.filter(e=>t-e.t<.9).map(e=>[e.n,e.tp,R(e.t*1000),e.i,e.a,e.b]),w:D.paq?.(w,t,todo),o:tv.oro}),{qos:0});
}

/* ---------- lo que se ve (igual en la tele y en el celular) ---------- */
function suceso(mu,muns,js,e,oye){
  const m=muns[e.i], p=js[e.i], ch=(c,n,f,y=1)=>p&&mu.chispas({x:p.x,y:(p.y||0)+y,z:p.z},c,n,f); if(oye) ruido[e.tp]?.(e.tp==='q'?e.a*.6:0);
  if(e.tp==='e'){ if(m) mu.suceso(m,'golpe',{f:14,dir:e.a}); ch('#ffd23f',16,4); } else if(e.tp==='x'){ ch('#ff5d5d',20,4.5,.4); mu.animar(.7); } else if(e.tp==='m'){ ch('#ffd23f',34,5.5,1.6); mu.animar(1.2); } else if(e.tp==='k'){ ch(EQ[p.eq].c,36,6,.4); mu.animar(.6); }
  else if(e.tp==='p'){ ch(EQ[p.eq].c,34,5.5,1.4); mu.animar(1.3); if(m) mu.suceso(m,'celebra',{t:1.2}); } else if(e.tp==='r'){ ch('#ffd23f',18,3.6,1.3); mu.animar(.8); } else if(e.tp==='t'){ const o=js[e.a]; if(o) mu.chispas({x:o.x,y:1,z:o.z},'#ffffff',18,3.6); } else if(e.tp==='q'&&e.a>8) ch('#ffffff',10,3.4,.8); else if(e.tp==='g'){ mu.animar(1.4); if(p) ch(EQ[e.a].c,36,6,1.2); }
}
/* pone a todos los muñecos; de = dónde está cada uno */
function gente(mu,D,w,js,muns,de,dt,t,yoI){
  js.forEach((j,i)=>{ const m=muns[i]=muns[i]||mu.muneco(j.a), s=de(j); j.v=s; if(j.fuera&&s.y<-30||j.fuera&&t-j.fuera>2.5){ m.g.visible=false; return; } m.g.visible=true;
    const su=D.carro?0:D.suelo(w,s.x,s.z,s.y+.3,t), al=s.fl&AIRE&&s.y>su+.12||su<-50; const q={...s,aire:al,cae:al&&(su<-50||s.vy<-13),piso:su,sinSuelo:su<-50||s.y-su>9,inmune:s.fl&INMUNE&&D.id==='obstaculos',mio:i===yoI,rueda:0,acc:s.fl&ACC};
    if(D.carro) mu.manejar(m,q,dt); else{ if(s.fl&ACC&&!m.dio&&D.boton.k==='empuje') mu.suceso(m,'lanza',{fuerte:0}); m.dio=s.fl&ACC; if(s.fl&LLEGO&&!m.feliz&&m.listo){ m.feliz=1; mu.suceso(m,'celebra',{t:60}); } mu.mueve(m,q,dt); } });
}
/* foto final: ganadores en fila o podio de tres */
function posar(mu,js,muns,dt){
  mu.poner('podio',posar.w=posar.r===S.ronda&&posar.w||{}); posar.r=S.ronda; const E=est&&!SOLO&&!tv?est:S, eqs=E.gana>=0, orden=(E.res||[]).map(r=>js.find(j=>j.a.id===r.id)).filter(Boolean), g=eqs?orden.filter(j=>E.gana===2||j.eq===E.gana):orden.slice(0,3), o=orden.filter(j=>!g.includes(j)); posar.n=g.length; posar.eq=eqs; mundoPodio(mu,!eqs);
  js.forEach((j,i)=>{ const m=muns[i]=muns[i]||mu.muneco(j.a), k=g.indexOf(j); let s; if(k>=0) s=eqs?(()=>{ const f=g.length>8?2:1, c=Math.ceil(g.length/f), q=Math.floor(k/f); return {x:(q-(c-1)/2)*1.05+(k%f)*.5,y:0,z:-(k%f)*1.1}; })():{x:[0,-1.75,1.75][k],y:[1.1,.7,.45][k],z:0}; else{ const q=o.indexOf(j), c=9; s={x:(q%c-(Math.min(c,o.length)-1)/2)*1.1,y:0,z:-2.6-Math.floor(q/c)*1}; }
    m.g.visible=true; if(m.ca) m.ca.visible=false; if(!m.fin2&&m.listo){ m.fin2=1; mu.suceso(m,'levanta'); if(k>=0) mu.suceso(m,'celebra'); } mu.mueve(m,{...s,ang:Math.PI/2,vx:0,vz:0,piso:s.y,mio:k>=0},dt); });
  return g;
}
function mundoPodio(mu,si){ posar.b=posar.b||new WeakMap(); mu.e.traverse(o=>{ if(o.geometry?.type==='BoxGeometry'&&Array.isArray(o.material)) o.visible=si; }); }

/* ---------- cámaras de la tele ---------- */
const PLANOS={auto:'🎬 Automática',general:'🏟️ Ver todo',aerea:'🚁 Desde arriba'}, CAM={obstaculos:{d:6.6,h:4.1,ad:5.5},rey:{d:7.6,h:6.6,ad:2.4},pisos:{d:6.8,h:4.7,ad:3},colores:{d:7.4,h:7,ad:3},bandera:{d:7.6,h:6.4,ad:3.6},futbol:{d:9.6,h:6.2,ad:6}};
let ojo=null, meta=null, planoV='';
function camaraTv(dt,t){
  const T=THREE, cam=mundo.cam; if(!ojo){ ojo=new T.Vector3(0,9,18); meta=new T.Vector3(); } const a=new T.Vector3(), m=new T.Vector3(), asp=cam.aspect||1.8; let fov=45, id='', ra=15; const ancho=(X,d)=>lim(2*Math.atan(X/d/asp)*57.3,24,72);
  if(S.fase==='fin'){ const q=Math.sin(performance.now()/1000*.35)*.35, D=posar.eq?3.9+Math.min(8,posar.n)*.42:5.6; a.set(Math.sin(q)*D,2,Math.cos(q)*D+.4); m.set(0,.95,0); fov=50; id='fin'; }
  else{ const {D,w,js}=tv, viv=js.filter(j=>!j.fuera&&j.v), sig=S.cam?.startsWith('a:')?js.find(j=>j.a.id===S.cam.slice(2)&&!j.fuera&&j.v):null;
    if(sig){ const s=sig.v, f=D.equipos&&sig.eq?-1:1, c=CAM[D.id]; a.set(s.x-f*c.d*1.15,Math.max(-14,s.y)+c.h*1.05,s.z*.85); m.set(s.x+f*c.ad,Math.max(-14,s.y)+.6,s.z*.8); fov=52; id='a'+sig.i; }
    else if(D.id==='obstaculos'){ const l=viv.filter(j=>!j.llego).sort((p,q)=>q.v.x-p.v.x); if(t>tv.cam.h){ tv.cam.h=t+7; tv.cam.k=tv.cam.k===0?1:0; tv.cam.j=l[tv.cam.k?Math.floor(l.length*.5):0]; } let j=tv.cam.j; if(!j||j.llego||j.v.y<-2&&t-(tv.cam.c||0)>2){ tv.cam.c=t; j=tv.cam.j=l[0]||viv[0]; } const x=t<0?2:j?j.v.x:w.L; tv.cx=tv.cx===undefined||Math.abs(tv.cx-x)>22?x:tv.cx+(x-tv.cx)*Math.min(1,3*dt); const al=S.cam==='aerea'; a.set(tv.cx-(al?1:7.5),al?17:7.6,al?9:10.5); m.set(tv.cx+2.2,0,-.6); fov=al?52:50; id='o'+(al?1:0)+(Math.abs(tv.cx-x)>20?R(x):''); ra=17; }
    else if(D.id==='rey'){ const r=Math.max(4.5,D.radio(w,t)), q=t*.07+.6; a.set(Math.cos(q)*r*1.7,r*(S.cam==='aerea'?2.3:1.15)+1.5,Math.sin(q)*r*1.7); m.set(0,-.4,0); fov=48; id='r'; }
    else if(D.id==='pisos'){ const y=viv.length?Math.max(...viv.map(j=>j.v.y)):0, r=w.R*A.HEX*1.6; tv.cy=(tv.cy??0)+(lim(y,-13,0)-(tv.cy??0))*Math.min(1,1.6*dt); const q=t*.06; a.set(Math.cos(q)*r*1.45,tv.cy+r*(S.cam==='aerea'?1.7:.92),Math.sin(q)*r*1.45); m.set(0,tv.cy-1.6,0); fov=50; id='p'; }
    else{ const {X,Z}=w.M, b=D.id==='futbol'?w.b:null, fx=b?b.x:viv.reduce((s,j)=>s+j.v.x,0)/(viv.length||1); tv.fx=(tv.fx||0)+(fx-(tv.fx||0))*Math.min(1,1.4*dt); tv.fz=(tv.fz||0)+((b?b.z*.55:0)-(tv.fz||0))*Math.min(1,1.4*dt); const al=S.cam==='aerea', cerca=S.cam==='auto'&&b&&X>17?.72:1; a.set(tv.fx*(cerca<1?.75:.25),al?X*1.45:Z*1.05+5.2,(al?Z*.55:Z+X*.62+2)+(cerca<1?tv.fz:0)); m.set(tv.fx*(cerca<1?.8:.25),0,-Z*.1+(cerca<1?tv.fz:0)); fov=ancho((X+1.5)*cerca,a.length()); id='f'+al; ra=X*.9+3; }
  }
  const corte=id!==planoV; planoV=id; const k=corte?1:Math.min(1,4*dt); ojo.lerp(a,k); meta.lerp(m,k); cam.position.copy(ojo); cam.fov+=(fov-cam.fov)*k; cam.lookAt(meta); mundo.alumbra(meta.x,meta.z,ra);
  if(S.fase==='fin') cam.setViewOffset(100,100,22,0,100,100); else if(cam.view?.enabled) cam.clearViewOffset();
}
let hudT=0;
function hudTv(){
  const ya=performance.now(); if(ya-hudT<220) return; hudT=ya; const corre=!!tv&&['salida','corre'].includes(S.fase); for(const q of ['.l0','.l1','.marca']) elegir(q).hidden=!corre; if(!corre){ if(S.fase!=='salida') elegir('.cuenta').textContent=''; return; }
  const {D,w,js,t}=tv, po=(q,h)=>{ const x=elegir(q); if(x.h!==h){ x.h=h; x.innerHTML=h; } }, re=tv.oro?'🏆':mmss(D.lim(js.length)-Math.max(0,t)), mu=js.length>18;
  const f=(j,n,q)=>`<div class="${j.fuera?'no':''}" style="--c:${j.a.color||EQ[j.eq].c}">${q||''}${carita(j.a.per)}<span class="nom">${nom(j)}</span><small>${n}</small></div>`; for(const q of ['.l0','.l1']) elegir(q).classList.toggle('muchas',mu);
  if(D.equipos){ const g=D.goles(w), m=D.muestra?D.muestra(w,g):g; po('.marca',`<div class="r0">Rojos ${m[0]}</div><div class="rel">${re}</div><div class="r1">${m[1]} Azules</div>`); for(const e of [0,1]) po('.l'+e,js.filter(j=>j.eq===e).map(j=>f(j,!j.a.bot&&S.fase==='corre'&&dormido(j)&&t>5?'📵':D.dato(j))).join('')); }
  else{ const o=D.orden(w,js), v=js.filter(j=>!j.fuera).length; po('.marca',`<div class="rel">${D.id==='obstaculos'?'🏁 '+js.filter(j=>j.llego).length+' de '+js.length:'Quedan '+v}</div>`+(D.id==='obstaculos'?`<div class="rel">${re}</div>`:'')); const li=o.map((j,i)=>f(j,!j.a.bot&&S.fase==='corre'&&dormido(j)&&!j.fuera&&!j.llego&&t>5?'📵':D.nota(w,j),`<b>${i+1}</b>`)), mi=li.length>16?Math.ceil(li.length/2):99; po('.l0',li.slice(0,mi).join('')); po('.l1',li.slice(mi).join('')); }
}
const puede=l=>l.length>=(S.robots||S.juego==='obstaculos'?1:2);
function avanzarTv(){
  const ya=performance.now(), dt=Math.min(.25,(ya-ult)/1000); ult=ya; if(dt<=0) return 0; const corre=()=>{ if(tv){ const n=Math.ceil(dt/.02); for(let i=0;i<n&&tv&&S.fase!=='fin';i++) pasoTv(dt/n); } };
  if(!es()||S.intro||S.tabla||tv&&tv.D.id!==S.juego){ if(!es()||tv&&tv.D.id!==S.juego) esconderTv(); else{ caja.hidden=true; document.body.classList.remove('en-arena'); K.musica(false); corre(); } return -1; }
  corre(); if((S.fase==='listo'||S.fase==='fin')&&S.auto&&Date.now()>=S.auto){ const l=K.conectados(); if(puede(l)&&l.every(id=>S.listos.includes(id))) arrancar(l,S.mismos); else S.auto=0; cambio(); }
  K.musica(!!tv&&['corre','salida'].includes(S.fase)); return dt;
}
let muestra=null;
function cuadroTv(){
  if(!activa) return; requestAnimationFrame(cuadroTv); const dt=avanzarTv(); if(dt<0||!mundo||SOLO) return; const t=performance.now()/1000;
  if(tv){ const {D,w,js}=tv, tr=hora()-RET(js.length);
    if(S.fase==='fin'){ const g=posar(mundo,js,tv.muns,dt); js.forEach((j,i)=>mundo.etiqueta(tv.muns[i],0,g.includes(j),mundo.cam.fov/50)); mundo.confeti(true,0,dt,t); mundo.animar(dt); }
    else{ mundo.poner(D.id,w); gente(mundo,D,w,js,tv.muns,j=>donde(j,tr),dt,tr); for(const e of tv.ev) if(e.n>tv.visto&&tr>=e.t){ tv.visto=e.n; suceso(mundo,tv.muns,js.map(j=>({...j.v,eq:j.eq})),e,true); }
      let b=null; if(D.id==='futbol'&&tv.hb.length){ let i=tv.hb.length-1; while(i>0&&tv.hb[i][0]>tr) i--; const p=tv.hb[i], q=tv.hb[i+1]||p, k=lim((tr-p[0])/Math.max(.001,q[0]-p[0]),0,1); b={x:p[1]+(q[1]-p[1])*k,y:p[2]+(q[2]-p[2])*k,z:p[3]+(q[3]-p[3])*k}; } mundo.cuadro(tr,dt,js.map(j=>j.v),{balon:b}); mundo.confeti(false);
      js.forEach((j,i)=>mundo.etiqueta(tv.muns[i],0,!j.fuera&&tv.muns[i].g.visible,mundo.cam.fov/50*(tantos(js.length)?.75:1))); }
    camaraTv(dt,tr);
  }else{ if(!muestra||muestra.id!==S.juego){ const D=JUEGOS[S.juego]; muestra={id:S.juego,w:D.crear(8,7)}; muestra.w.tam=[4,4]; A.arcos(muestra.w); } mundo.poner(S.juego,muestra.w); mundo.cuadro(3+t%8,dt,[]); mundo.confeti(false); const q=t*.09, id=S.juego, r=id==='obstaculos'?13:id==='pisos'||id==='rey'?15:muestra.w.M.X*1.5+4, cx=id==='obstaculos'?14+(t*3)%(muestra.w.L-20):0; mundo.cam.clearViewOffset?.(); mundo.cam.fov=50; mundo.cam.position.set(cx+Math.sin(q)*r*(id==='obstaculos'?.4:1),r*.55,Math.cos(q)*r*(id==='obstaculos'?.4:1)+(id==='obstaculos'?9:0)); mundo.cam.lookAt(cx,0,0); mundo.alumbra(cx,0,18); planoV=''; }
  mundo.dibujar(dt,t); hudTv();
}
const ES_TELEVISOR=()=>!/^#(cel|control)/.test(location.hash)&&(location.hash==='#tele'||innerWidth>=800);
if(SOLO||ES_TELEVISOR()){ let n=0, uD=0; setInterval(()=>{ if(!activa) return; if(performance.now()-ult>180) avanzarTv(); const ya=performance.now(); if(tv&&['salida','corre'].includes(S.fase)&&ya-uD>=CADA(tv.js.length)){ uD=ya; difundirArena(++n%8===0); } },25); }

/* ================= CELULAR O COMPUTADOR DE CADA JUGADOR ================= */
let g=null, mio=null, mu=null, fallo=false, armando=false, oculto=0;
const horaTele=()=>Date.now()+(desfase!==null?desfase:est?est.hora-recibido:0), vibra=n=>{ try{navigator.vibrate?.(n);}catch{} };
const enJuego=()=>est&&yo&&JUEGOS[est.juego]&&!est.intro&&Date.now()-recibido<25000&&(['salida','corre'].includes(est.fase)||SOLO&&est.fase==='fin'&&mio)&&(est.gente||[]).some(a=>a.id===yo)&&oculto!==est.ronda;
const manda=(d,qos=1)=>red.publish(RAIZ+'fiesta/auto',JSON.stringify({j:'a',id:yo,r:mio.ronda,...d}),{qos});
function abrirPad(){
  if(!g){
    g=Object.assign(document.createElement('div'),{id:'pad',hidden:true,innerHTML:'<canvas></canvas><div class="arriba"><div class="yo"></div><div class="marca2"></div><button class="salir" aria-label="Salir">✕</button></div><div class="barra" hidden></div><div class="cuenta"></div><div class="aviso"></div><div class="zona"></div><div class="palanca" hidden><i></i></div><button class="accion"></button>'}); document.body.appendChild(g); const q=x=>g.querySelector(x); g.addEventListener('contextmenu',e=>e.preventDefault());
    const zo=q('.zona'), pa=q('.palanca'); let d1=null, ox=0, oy=0; const mueve=e=>{ if(!mio) return; let x=e.clientX-ox, y=e.clientY-oy; const l=Math.hypot(x,y); if(l>84){ ox+=x*(1-84/l); oy+=y*(1-84/l); pa.style.left=ox+'px'; pa.style.top=oy+'px'; } const r=Math.min(1,l/42), a=Math.atan2(y,x); mio.palX=l<7?0:Math.cos(a)*r; mio.palY=l<7?0:Math.sin(a)*r; pa.firstElementChild.style.transform=`translate(${Math.cos(a)*Math.min(l,50)}px,${Math.sin(a)*Math.min(l,50)}px)`; };
    zo.addEventListener('pointerdown',e=>{ e.preventDefault(); if(d1!==null) return; d1=e.pointerId; try{zo.setPointerCapture(d1);}catch{} ox=e.clientX; oy=e.clientY; pa.style.left=ox+'px'; pa.style.top=oy+'px'; pa.hidden=false; mueve(e); }); zo.addEventListener('pointermove',e=>{ if(e.pointerId===d1) mueve(e); }); for(const t of ['pointerup','pointercancel','lostpointercapture']) zo.addEventListener(t,e=>{ if(e.pointerId===d1){ d1=null; pa.hidden=true; if(mio) mio.palX=mio.palY=0; } });
    const ac=q('.accion'), usa=()=>{ if(mio) mio.boton=1; ac.classList.add('usa'); setTimeout(()=>ac.classList.remove('usa'),110); }; ac.addEventListener('pointerdown',e=>{ e.preventDefault(); usa(); }); q('canvas').addEventListener('pointerdown',e=>{ e.preventDefault(); if(e.pointerType!=='mouse') usa(); });
    q('.salir').addEventListener('click',e=>{ e.stopPropagation(); oculto=est.ronda; ultimoInfo=''; pintarCel(); });
    /* teclado: flechas y espacio, nada más */
    const T={arrowleft:['x',-1],a:['x',-1],arrowright:['x',1],d:['x',1],arrowup:['y',-1],w:['y',-1],arrowdown:['y',1],s:['y',1]}, ap={}, pal=()=>{ if(!mio) return; mio.palX=mio.palY=0; for(const k in ap) if(ap[k]) mio[T[k][0]==='x'?'palX':'palY']+=T[k][1]; };
    addEventListener('keydown',e=>{ if(g.hidden||!mio||e.ctrlKey||e.altKey||e.metaKey) return; const k=e.key.toLowerCase(); if(T[k]){ ap[k]=1; pal(); } else if([' ','enter','x','z'].includes(k)){ if(!e.repeat) usa(); } else return; e.preventDefault(); }); addEventListener('keyup',e=>{ const k=e.key.toLowerCase(); if(T[k]){ ap[k]=0; pal(); } }); addEventListener('blur',()=>{ for(const k in ap) ap[k]=0; pal(); });
  }
  if(!mu&&!fallo&&!armando){ armando=true; U.cargarBase().then(()=>{ mu=MUNDOA.crear(g.querySelector('canvas'),false); }).catch(()=>{ fallo=true; setTimeout(()=>fallo=false,4000); }).finally(()=>armando=false); }
}
function empezarMio(){
  mio?.muns.forEach(m=>m?.quitar()); mu?.sinCarros(); const D=JUEGOS[est.juego], {w,js}=SOLO&&tv?{w:tv.w,js:armar(D,est.gente,est.sem).js}:armar(D,est.gente,est.sem), i=est.gente.findIndex(a=>a.id===yo);
  mio={D,w,todos:js,i,j:js[i],ronda:est.ronda,m:{x:0,z:0},palX:0,palY:0,boton:0,muns:[],evs:[],visto:-1,t:-9,ult:performance.now(),mando:0,aviso:'',avH:0,sac:0,hondo:0,n:0,off:{x:0,y:0,z:0},ulB:-9,usos:0}; js[i].nv=1; if(D.luego&&!SOLO) js.forEach(j=>{ if(j!==js[i]) j.lejos=1; }); ojoC=null;
}
const decir=(t,ms=1500)=>{ mio.aviso=t; mio.avH=performance.now()+ms; };
let ojoC=null, miraC=null;
function camaraCel(dt){
  const T=THREE, cam=mu.cam, {D,j,w}=mio, f=D.equipos&&j.eq?-1:1, c=CAM[D.id], alto=cam.aspect<1, a=new T.Vector3(), m=new T.Vector3(); let fov=alto?66:52; const q=mio.t;
  if(est.fase==='fin'){ const s=Math.sin(performance.now()/1000*.35)*.4, d=(posar.eq?4+Math.min(8,posar.n)*(alto?.8:.42):alto?8.5:5.6); a.set(Math.sin(s)*d,1.9,Math.cos(s)*d); m.set(0,alto?.2:.55,0); fov=alto?66:48; }
  else if(j.fuera&&q-j.fuera>1.2){ const M=w.M, r=M?M.X*1.5:D.id==='rey'?Math.max(4.5,D.radio(w,q))*1.9:w.R*2.4, y=D.id==='pisos'?Math.max(-13,...mio.todos.filter(o=>!o.fuera).map(o=>o.y)):0; a.set(Math.cos(q*.12)*r,y+r*.7,Math.sin(q*.12)*r); m.set(0,y-.5,0); }
  else if(j.llego&&q-j.llego>1.8){ const x=Math.max(w.L-24,Math.min(w.L-4,...mio.todos.filter(o=>!o.llego).map(o=>o.x))); a.set(w.L+8,6.4,7.5); m.set((x+w.L)/2,0,0); fov=alto?64:48; }
  else{ const y=D.carro?0:j.y; mio.cy=mio.cy===undefined?y:mio.cy+(y-mio.cy)*Math.min(1,(j.aire>.05&&y>mio.cy-1.5?2:9)*dt); const yy=j.fuera?Math.max(mio.cy,-16):mio.cy, k=alto?1.32:1; let at=0; if(D.carro){ const b=mio.b||w.b; at=lim((j.x-b.x)*f,0,9)*.5; } else if(D.id==='bandera'&&j.lleva) at=6; a.set(j.x-f*(c.d*k+at),yy+c.h*k+at*.3,j.z*(D.id==='obstaculos'?.8:.94)); m.set(j.x+f*(c.ad-at*.6)*(alto?.7:1),yy+(alto?.2:.8),j.z*(D.id==='obstaculos'?.75:.9)); if(j.acc) fov+=5; if(w.M){ const X=w.M.X+(D.carro?2.2:1.1), s=Math.abs(a.x)-X; if(s>0){ a.x=X*Math.sign(a.x); a.y+=s*.55; } } }
  if(!ojoC){ ojoC=a.clone(); miraC=m.clone(); if(mio.t<-1&&est.fase!=='fin'){ ojoC.x-=f*9; ojoC.y+=7; } } const k=Math.min(1,(est.fase==='salida'?2.6:8.5)*dt); if(ojoC.distanceTo(a)>16){ ojoC.copy(a); miraC.copy(m); } ojoC.lerp(a,k); miraC.lerp(m,k); mio.sac*=Math.exp(-7*dt); const s=mio.sac*.16; cam.position.set(ojoC.x+(Math.random()-.5)*s,ojoC.y+(Math.random()-.5)*s,ojoC.z+(Math.random()-.5)*s); cam.fov+=(fov-cam.fov)*Math.min(1,7*dt); cam.lookAt(miraC);
}
function cicloCel(){
  if(!g||g.hidden||!mio||!est) return; const ya=performance.now(), dt=Math.min(.12,(ya-mio.ult)/1000); mio.ult=ya; if(dt<=0) return;
  const {D,w,j,todos}=mio, t=mio.t=(horaTele()-est.salida)/1000, fin=est.fase==='fin', f=D.equipos&&j.eq?-1:1, juega=est.fase==='corre'&&!j.fuera&&t>=0;
  if(!fin) for(const r of todos){ if(r===j) continue; const o=SOLO&&tv?tv.js[r.i]:null, q=r.rec; if(o){ for(const k of ['x','y','z','vx','vy','vz','ang','fuera','llego','lleva','preso']) r[k]=o[k]; r.fl=banderas(o); } else if(q){ const e=lim(t-q.t,0,.32), X=q.x+q.vx*e, Z=q.z+q.vz*e, Y2=q.fl&AIRE?q.y+q.vy*e-11*e*e:q.y, k=Math.min(1,10*dt); if(Math.hypot(X-r.x,Z-r.z)>3||Math.abs(Y2-r.y)>4){ r.x=X; r.z=Z; r.y=Y2; } r.vx=q.vx; r.vz=q.vz; r.vy=q.vy; r.x+=q.vx*dt+(X-r.x-q.vx*dt)*k; r.z+=q.vz*dt+(Z-r.z-q.vz*dt)*k; r.y+=(Y2-r.y)*Math.min(1,18*dt); r.ang+=giro(q.ang-r.ang)*k; r.fl=q.fl; } }
  if(!fin&&(juega||j.fuera||est.fase==='salida')){
    const c0=j.caidas, p0=j.pega||0, l0=j.llego; let hizo=0; if(juega){ mio.m.x=-mio.palY*f; mio.m.z=mio.palX*f; if(mio.boton){ mio.m.accion=1; mio.usos++; } } else mio.m={x:0,z:0}; mio.boton=0;
    if(juega){ const n=Math.max(1,Math.ceil(dt/.02)); for(let i=0;i<n;i++){ A.mover(D,w,j,mio.m,dt/n,t-dt+dt*(i+1)/n,todos); hizo|=j.hizo; } if(j.y<-45) j.y=-45; }
    else if(j.fuera&&D.suelo&&j.y>-45){ j.vy-=22*dt; j.y+=j.vy*dt; }
    if(hizo){ vibra(18); if(SOLO||!D.carro) (D.boton.k==='salto'?ruido.salto:()=>ruido.accion(D.id))(); if(D.empuja) manda({x:'e',a:R(Math.atan2(j.az,j.ax)*100)/100,p:[j.x,j.z].map(v=>R(v*100)/100)}); }
    if(j.caidas>c0){ decir('🚩 Otra vez, ¡tú puedes!'); vibra(120); mio.cy=undefined; } if((j.pega||0)>p0){ mio.sac=1; vibra([90,40,60]); if(mu) mu.suceso(mio.muns[mio.i],'golpe',{f:18,dir:Math.atan2(j.vz,j.vx)}); if(SOLO||suena()) son.golpe(12); }
    if(j.llego&&!l0){ manda({x:'m',te:R(j.llego*1000)}); decir('🏁 ¡Llegaste!',4000); vibra([80,60,80,60,160]); }
    if(D.carro) balonCel(dt,t,juega);
    if(D.id==='colores'&&!SOLO&&est.fase==='corre'&&t>0) for(const r of todos){ D.raya(w,r.pv,r.x,r.z,r.eq,r===j?j.acc>0:r.fl&ACC); r.pv=[r.x,r.z]; }
  }
  if(mu){
    if(fin){ const gn=posar(mu,todos,mio.muns,dt); todos.forEach((r,i)=>mu.etiqueta(mio.muns[i],0,gn.includes(r),mu.cam.fov/52)); mu.confeti(true,0,dt,ya/1000); mu.animar(dt); mu.guiar(null); mu.yoAro.visible=false; }
    else{ mu.poner(D.id,w); gente(mu,D,w,todos,mio.muns,r=>r===j?{x:j.x,y:j.y,z:j.z,vx:j.vx,vy:j.vy,vz:j.vz,ang:j.ang,fl:banderas(j)}:{x:r.x,y:r.y,z:r.z,vx:r.vx,vy:r.vy,vz:r.vz,ang:r.ang,fl:r.fl},dt,t,mio.i);
      for(const e of mio.evs) if(e.n>mio.visto&&t>=e.t){ mio.visto=e.n; if(t-e.t<1.5&&!(e.tp==='q'&&e.i===mio.i&&!SOLO)) suceso(mu,mio.muns,todos,e,SOLO||suena()); } mu.cuadro(t,dt,todos,{balon:D.carro?mio.bv:null}); mu.confeti(false);
      const obj=D.id==='futbol'?mio.bv:D.id==='bandera'&&juega?(j.lleva?{x:j.eq?4:-4,z:j.z}:w.ba[1-j.eq].q<0?D.casa(w,1-j.eq):w.ba[j.eq].q>=0?todos[w.ba[j.eq].q]:null):null; mu.guiar(obj&&juega?j:null,obj?.x,obj?.z);
      todos.forEach((r,i)=>mu.etiqueta(mio.muns[i],0,r!==j&&!r.fuera&&mio.muns[i].g.visible,mu.cam.fov/52*(tantos(todos.length)?.62:.8)));
      const s=D.carro?0:D.suelo(w,j.x,j.z,j.y+.3,t); mu.yoAro.visible=!j.fuera&&s>-50; mu.yoAro.position.set(j.x,s+.03,j.z); mu.yoAro.scale.setScalar(D.carro?2.5:1); }
    camaraCel(dt); mu.dibujar(dt,ya/1000);
  }
  if(!fin&&ya-mio.mando>CADA(todos.length)-8&&!(j.fuera&&j.y<=-45)){ mio.mando=ya; manda({t:R(t*1000),d:[R(j.x*100),R(j.y*100),R(j.z*100),R(j.ang*100),R(j.vx*10),R(j.vy*10),R(j.vz*10),banderas(j),j.ep]},0); }
  hudCel(t,ya,juega);
}
/* el balón se calcula aquí mismo para que el choque se sienta de una; la tele tiene la última palabra */
function balonCel(dt,t,juega){
  const {D,w,j}=mio; if(SOLO&&tv){ if(juega&&!w.pausa){ const r=A.patear(w.b,j); if(r){ D.tocó(w,tv.js[mio.i]); if(r>3){ mio.sac=Math.min(1,r/16); vibra(r>9?45:20); ruido.q(r*.6); } } } mio.bv=w.b; return; }
  const b=mio.b=mio.b||{...w.b}; if(est.fase==='corre') A.volarBalon(b,w.M,dt); if(juega&&!mio.pausa){ const r=A.patear(b,j); if(r){ mio.n++; mio.ulB=t; manda({x:'b',n:mio.n,te:R(t*1000),b:['x','y','z','vx','vy','vz'].map(k=>R(b[k]*100)/100)},t-(mio.ulQ||0)>.12||r>4?1:0); mio.ulQ=t; if(r>3){ mio.sac=Math.min(1,r/16); vibra(r>9?45:20); if(suena()) ruido.q(r*.6); } } }
  const o=mio.off, k=Math.exp(-9*dt); o.x*=k; o.y*=k; o.z*=k; mio.bv={x:b.x+o.x,y:Math.max(A.BALON,b.y+o.y),z:b.z+o.z};
}
const puesto=n=>n+'º';
function hudCel(t,ya,juega){
  const q=x=>g.querySelector(x), {D,w,j,todos}=mio, po=(x,h)=>{ const e=q(x); if(e.h!==h){ e.h=h; e.innerHTML=h; } }, fin=est.fase==='fin'; g.classList.toggle('quieto',fin); g.classList.toggle('afuera',!!j.fuera||!!j.llego); if(fin){ po('.aviso',''); po('.cuenta',''); return; }
  const re=mio.oro?'🏆':mmss(D.lim(todos.length)-Math.max(0,t));
  if(D.equipos){ if(ya-(mio.hg||0)>250){ mio.hg=ya; mio.go=D.muestra?D.muestra(w,D.goles(w)):D.goles(w); } const m=mio.go||[0,0]; po('.marca2',`<b class="r0">${m[0]}</b><b class="rel">${re}</b><b class="r1">${m[1]}</b>`); po('.yo',EQ[j.eq].i+' '+EQ[j.eq].n); }
  else if(D.id==='obstaculos'){ const n=1+todos.filter(r=>r!==j&&(j.llego?r.llego&&r.llego<j.llego:r.llego||r.x>j.x)).length; po('.yo',puesto(n)+` <small>de ${todos.length}</small>`); po('.marca2',`<b class="rel">${re}</b>`); q('.barra').hidden=false; if(ya-(mio.hb||0)>140){ mio.hb=ya; po('.barra',todos.map(r=>`<i class="${r===j?'mi':''}" style="left:${lim(r.x/w.L,0,1)*100}%${r===j?'':';background:'+r.a.color}"></i>`).join('')); } }
  else{ po('.yo','👥 Quedan '+todos.filter(r=>!r.fuera).length); po('.marca2',''); } if(D.id!=='obstaculos') q('.barra').hidden=true;
  const n=Math.ceil(-t); po('.cuenta',est.fase==='salida'&&n<=3&&n>0?String(n):t>=0&&t<.8?'¡YA!':''); po('.accion',`${D.boton.i}<small>${D.boton.t}${PC?'<br>espacio':''}</small>`); q('.accion').style.setProperty('--q',D.boton.espera?lim(j.desc/D.boton.espera,0,1):0);
  let a=ya<mio.avH?mio.aviso:''; if(!a){ if(est.fase==='salida') a=t<-3?D.pista:''; else if(j.fuera&&t-j.fuera>1.2) a='💥 Te caíste. ¡Mira quién gana!'; else if(j.llego&&t-j.llego>4) a='🏁 Espera a los demás'; else if(juega&&j.preso>t) a='🖐️ ¡Te tocaron! Vuelves en '+Math.ceil(j.preso-t); else if(juega&&t<7&&!mio.usos) a=PC?`Flechas para moverte · ESPACIO ${D.boton.t.toLowerCase()}`:`Pulgar izquierdo: moverte · ${D.boton.i} ${D.boton.t.toLowerCase()}`; else if(juega&&D.id==='bandera') a=j.lleva?'🚩 ¡Llévala a tu lado!':w.ba[j.eq].q>=0?'⚠️ ¡Se llevan tu bandera!':t<14?'Corre por la bandera del otro lado':''; else if(juega&&D.id==='rey'){ const s=D.sigue(w,t); if(s&&s.t-t<3&&Math.hypot(j.x,j.z)>s.r-.3) a='⚠️ ¡Se cae ese borde! Al centro'; } else if(juega&&D.id==='pisos'&&j.aire<.1&&Math.hypot(j.vx,j.vz)<.6&&t>1.5) a='🏃 ¡Muévete, que se cae!'; } if(!mu&&!a) a='Cargando el juego…'; po('.aviso',a);
}
if(SOLO||!ES_TELEVISOR()){
  const cuadro=()=>{ requestAnimationFrame(cuadro); cicloCel(); }; requestAnimationFrame(cuadro);
  setInterval(()=>{ const si=enJuego(); if(JUEGOS[est?.juego]&&yo){ abrirPad(); } if(!g) return; if(si&&(!mio||mio.ronda!==est.ronda)) empezarMio(); if(g.hidden===!!si) g.hidden=!si; if(si&&performance.now()-mio.ult>150) cicloCel(); },60);
  document.addEventListener('click',e=>{ if(e.target.closest('[data-volvera]')) oculto=0; });
}

/* ================= fichas de los seis juegos ================= */
if(!SOLO&&ES_TELEVISOR()) setInterval(()=>{ if(es()&&JUEGOS[S.juego].equipos&&!S.intro&&['listo','fin'].includes(S.fase)&&JSON.stringify(K.cuentaCupos())!==JSON.stringify(S.cupos)) cambio(); },1500);
const cajita=h=>`<div class="caja">${h}</div>`, bien=(l,n)=>Array.isArray(l)&&l.length>=n&&l.every(enSerio);
for(const id of IDS){ const D=JUEGOS[id]; window.EXTRA[id]={t:D.t,
  nueva(){ limpiarTv(); Object.assign(S,{real:'',fase:'listo',texto:'',gente:[],listos:[],res:[],auto:0,salida:0,robots:SOLO||S.robots===true,nivel:S.nivel||'normal',cuantos:S.cuantos||6,mismos:false,elige:SOLO?S.elige||{}:{},cam:'auto',pers:S.pers||{},gana:-1,mvp:'',goles:null}); },
  fin(){}, vivo:x=>window.EXTRA.ponchados.vivo(x),
  accion(a,x){ const q=S.fase==='listo'||S.fase==='fin';
    if(a==='empezar'&&q){ const l=K.conectados(); if(!puede(l)){ avisoTele('Se necesitan al menos 2 jugadores conectados.'); return false; } arrancar(l,S.mismos); } else if(a==='robots'&&q) S.robots=!S.robots; else if(a==='nivel'&&A.NIVEL[x]&&q) S.nivel=x; else if(a==='cuantos'&&q&&[2,4,6,10,20,30].includes(+x)) S.cuantos=+x; else if(a==='mismos'&&q) S.mismos=!S.mismos; else if(a==='cam'&&(PLANOS[x]||String(x).startsWith('a:'))) S.cam=x; else if(a==='terminar'&&S.fase==='corre'){ terminar(); return false; } else return false; },
  recibir(d){ if(d.t!=='voto'||!jugadores[d.id]||!['listo','fin'].includes(S.fase)) return false; if(d.v!=='listo'){ if(!D.equipos&&String(d.v).startsWith('e:')) return false; return window.EXTRA.ponchados.recibir(d); }
    K.vive(d.id); if(!S.en.includes(d.id)) S.en.push(d.id); if(!S.listos.includes(d.id)){ S.listos.push(d.id); pitar(660,.12); } const l=K.conectados(); if(puede(l)&&l.every(i=>S.listos.includes(i))) S.auto=Date.now()+4000; },
  deCelular(d){
    if(d.j!=='a'||!tv||d.r!==S.ronda||!['salida','corre'].includes(S.fase)) return; const j=tv.js.find(q=>q.a.id===d.id&&q.hum); if(!j) return; K.vive(d.id); const t=tv.t=hora(), w=tv.w; if(j.rec) j.rec.h=t;
    if(d.x==='e'){ if(!D.empuja||j.fuera||t-(j.ulE||-9)<D.boton.espera*.8||!bien(d.p,2)) return; j.ulE=t; const a=num(d.a,-9,9); if(Math.hypot(d.p[0]-j.x,d.p[1]-j.z)<2.5){ j.x=d.p[0]; j.z=d.p[1]; } j.ax=Math.cos(a); j.az=Math.sin(a); empujones(j); }
    else if(d.x==='m'){ if(id==='obstaculos'&&!j.llego&&j.x>w.L-6&&enSerio(d.te)) j.llego=lim(d.te/1000,Math.max(15,t-1.5),t); }
    else if(d.x==='b'){ if(id!=='futbol'||w.pausa||!bien(d.b,6)) return; w.ack[j.i]=d.n; const b=d.b; if(Math.hypot(b[0]-w.b.x,b[2]-w.b.z)>5) return; const v=Math.hypot(b[3],b[5]), k=v>28?28/v:1; Object.assign(w.b,{x:lim(b[0],-w.M.X-1,w.M.X+1),y:lim(b[1],A.BALON,7),z:lim(b[2],-w.M.Z+1,w.M.Z-1),vx:b[3]*k,vy:lim(b[4],-20,12),vz:b[5]*k}); A.volarBalon(w.b,w.M,lim(t-d.te/1000,0,.3)); w.seq++; D.tocó(w,j); const f=Math.hypot(b[3],b[5]); if(f>6&&t-(j.ulQ||0)>.35){ j.ulQ=t; anotaEv('q',j.i,R(f*.6)); } }
    else if(bien(d.d,9)){ const n=d.d; if(n[8]!==j.ep||j.fuera) return; const te=Math.abs(t-d.t/1000)<2?Math.min(d.t/1000,t+.05):t-.06; if(j.rec&&te<=j.rec.t) return; j.rec={x:lim(n[0]/100,-60,250),y:lim(n[1]/100,-50,12),z:lim(n[2]/100,-60,60),ang:num(n[3]/100,-99,99),vx:lim(n[4]/10,-28,28),vy:lim(n[5]/10,-60,20),vz:lim(n[6]/10,-28,28),fl:n[7]&15|(j.lleva?LLEVA:0)|(j.llego?LLEGO:0),t:te,h:t}; guarda(j,{...j.rec}); }
  },
  deTele(d){
    if(d.j!=='a'||!mio||d.r!==mio.ronda||!Array.isArray(d.p)||mio.D!==D) return; const t=(horaTele()-est.salida)/1000, te=Math.abs(t-d.t/1000)<2?d.t/1000:t-.1, prim=mio.visto<0, {w,todos}=mio; mio.oro=d.o;
    d.p.forEach((n,i)=>{ const r=todos[i]; if(!r) return; const fu=n[7]&FUERA; r.lleva=n[7]&LLEVA?1:0; r.preso=n[9]/10; if(i===mio.i){ if(n[8]!==r.ep||prim&&!SOLO&&t>2){ A.poner(r,{x:n[0]/100,y:n[1]/100,z:n[2]/100,ang:n[3]/100}); if(prim&&D.luego) D.luego(w,r,t); r.ep=n[8]; mio.cy=undefined; } if(fu&&!r.fuera){ r.fuera=t; vibra([200,60,200]); decir('💥 ¡Te caíste!',1600); } if(n[7]&LLEGO&&!r.llego) r.llego=t; return; } if(fu&&!r.fuera) r.fuera=t; if(n[7]&LLEGO&&!r.llego) r.llego=te; r.rec={x:n[0]/100,y:n[1]/100,z:n[2]/100,ang:n[3]/100,vx:n[4]/10,vy:n[5]/10,vz:n[6]/10,fl:n[7],t:te}; });
    if(!SOLO&&d.w!==undefined){ if(id==='futbol'){ w.go=d.w.g; mio.pausa=d.w.p; const mia=(d.w.a?.[mio.i]||0)>=mio.n||t-mio.ulB>.9; if(mia){ const b={}; ['x','y','z','vx','vy','vz'].forEach((k,i)=>b[k]=d.w.b[i]/100); A.volarBalon(b,w.M,lim(t-te,0,.4)); const v=mio.bv||b, o=mio.off; o.x=v.x-b.x; o.y=v.y-b.y; o.z=v.z-b.z; if(Math.hypot(o.x,o.z)>6) o.x=o.y=o.z=0; mio.b=b; } } else D.rec?.(w,d.w,t); }
    for(const n of d.e||[]) if(n[0]>mio.visto&&!mio.evs.some(e=>e.n===n[0])){ const e={n:n[0],tp:n[1],t:n[2]/1000,i:n[3],a:n[4],b:n[5]}; mio.evs.push(e); if(mio.evs.length>50) mio.evs.shift(); if(!prim&&e.i===mio.i){ if(e.tp==='e'&&D.recibe){ D.recibe(mio.j,e.a,e.b); mio.sac=1; vibra([120,40,60]); } if(e.tp==='t') vibra([160,60,80]); if(e.tp==='p') decir('🚩 ¡Punto para tu equipo!',2000); if(e.tp==='k') decir('🪣 ¡Mancha gigante!',1400); } if(!prim&&e.tp==='g') decir(e.a===mio.j.eq?'⚽ ¡Gol de tu equipo!':'⚽ Gol del otro equipo',2400); if(!prim&&e.tp==='t'&&e.a===mio.i) decir('🖐️ ¡Lo atrapaste!',1500); }
    if(prim) mio.visto=Math.max(0,...(t>1.5&&!SOLO?(d.e||[]).map(n=>n[0]):[0]));
  },
  tele(){
    mostrarTv(); const l=S.en.filter(i=>jugadores[i]); let tot=''; if(D.equipos){ S.cupos=K.cuentaCupos(); const hu=K.huecos(S.cupos); tot=l.length>1?`<div class="fila">${[0,1].map(e=>`<span class="chapa" style="background:${EQ[e].c}">${EQ[e].n} ${S.cupos.c[e]} de ${hu[e]}</span>`).join('')}</div>`:''; }
    if(S.fase==='listo') return `<div class="panel ${l.length>14?'gentio':''}"><div class="preg" style="font-size:min(8vh,5vw)">${D.t}</div><div class="turno" style="font-size:3.6vh">${D.pista}</div>${tot}<div class="fila">${l.map(i=>`<span class="chapa ${S.listos.includes(i)?'ya':''}" ${D.equipos&&(S.elige||{})[i]>=0?`style="border:.5vh solid ${EQ[S.elige[i]].c}"`:''}>${S.listos.includes(i)?'✔ ':''}${S.pers[i]?carita(S.pers[i]):cara(i)} ${esc(nombre(i))}</span>`).join('')||'<span class="chapa">Escaneen el código para entrar</span>'}</div>${S.auto?'<div class="turno">¡Ya casi empieza!</div>':''}</div>`;
    if(S.fase!=='fin') return ''; const med=['🥇','🥈','🥉'], fila=(r,i)=>`<div style="--c:${r.color||EQ[r.eq].c}">${D.equipos?'':`<b>${med[i]||puesto(i+1)}</b>`}${carita(r.per)}<span class="nom">${D.equipos&&r.id===S.mvp?'⭐ ':''}${r.bot?'🤖 ':''}${esc(r.n)}</span><span>${r.d}</span>${r.bot?'':`<b>+${r.pts}</b>`}</div>`;
    return `<div class="panel final ${S.res.length>16?'tantos':S.res.length>8?'muchos':''}"><div class="preg" style="font-size:5vh">${D.equipos?(S.gana===2?'🤝 ¡Empate!':`${EQ[S.gana].i} ¡Ganaron los ${EQ[S.gana].n}!`)+` <span style="color:#ffd86b">${S.goles.join(' a ')}</span>`:`🏆 ¡Ganó ${esc(S.res[0]?.n||'')}!`}</div>${D.equipos?(S.gana===2?[0,1]:[S.gana,1-S.gana]).map(e=>`<div class="lado">${S.res.filter(r=>r.eq===e).map(fila).join('')}</div>`).join(''):`<div class="lado">${S.res.map(fila).join('')}</div>`}${S.auto?'<div class="turno">🔁 ¡Otra vez!</div>':''}</div>`;
  },
  mando(s,b){
    if(s.fase==='salida') return '<p class="nota">Ya casi empieza…</p>';
    if(s.fase==='corre') return '<h3>¿Qué mostramos?</h3><div class="fila">'+Object.entries(PLANOS).map(([k,t])=>b('cam',k,t,s.cam===k?'activo':'')).join('')+'</div><h3>Seguir a</h3><div class="fila">'+(s.gente||[]).filter(a=>!a.bot).map(a=>b('cam','a:'+a.id,(D.equipos?EQ[a.eq].i+' ':'')+esc(a.nombre),s.cam==='a:'+a.id?'activo':'')).join('')+'</div><div class="fila">'+b('terminar','','🏁 Terminar ya','rojo')+'</div>';
    const si=(s.listos||[]).length; return '<div class="fila">'+b('empezar','',s.fase==='fin'?D.i+' Otra vez':D.i+' ¡Empezar!','oro grande')+'</div><p class="nota">'+(si?`Listos: ${si}. `:'')+'Arranca solo cuando todos marcan ¡Listo!</p><div class="fila">'+(s.fase==='fin'&&D.equipos?b('mismos','',s.mismos?'🔁 Mismos equipos':'🔀 Equipos nuevos',s.mismos?'activo':''):'')+b('robots','',s.robots?'🤖 Con robots':'🤖 Sin robots',s.robots?'activo':'')+'</div>'+(s.robots?'<div class="fila">'+[['facil','🙂 Fácil'],['normal','😎 Normal'],['pro','🔥 Pro']].map(([k,x])=>b('nivel',k,x,s.nivel===k?'activo':'')).join('')+'</div>':'');
  },
  cel(s){
    const a=(s.gente||[]).find(x=>x.id===yo); if(s.fase==='salida'||s.fase==='corre') return a?(oculto===s.ronda?cajita('<button class="grande oro" data-volvera="1">'+D.i+' Volver al juego</button>'):cajita(D.i+' ¡A jugar!')):cajita('<div class="preg">📺 Mira el juego en la tele</div>Entras en el próximo.');
    const listo=(s.listos||[]).includes(yo), i=(s.res||[]).findIndex(x=>x.id===yo), r=s.res?.[i], p=(s.pers||{})[yo]||'', otros=K.repetidos(s.pers||{},s.en||[],yo);
    return cajita((s.fase==='fin'&&r?`<div class="preg">${D.equipos?(s.gana===2?'🤝 ¡Empate!':r.eq===s.gana?'🏆 ¡Ganó tu equipo!':'💪 ¡Casi! La próxima es tuya'):`${['🥇','🥈','🥉'][i]||'🎉'} Quedaste de ${puesto(i+1)}`}</div><span>${r.d} · <b>+${r.pts}</b></span>`:`<div class="preg">${D.t}</div>`)+(listo?'<b>✅ Listo. Esperando a los demás…</b>':`<button class="grande verde" data-voto="listo">${s.fase==='fin'?'🔁 ¡Otra vez!':'✅ ¡Listo!'}</button>`)+`<span class="nota">${D.pista}.<br>${PC?`⌨️ Flechas para moverte · ESPACIO ${D.boton.t.toLowerCase()}`:`👈 Pulgar izquierdo: moverte · ${D.boton.i} botón grande: ${D.boton.t.toLowerCase()}`}</span>`)+(D.equipos?cajita('<b>Escoge tu equipo</b>'+K.colores(s)):'')+cajita('<b>Escoge tu muñeco</b>'+K.escoge(p,otros,'data-voto'));
  },
  _solo(){ if(!caja){ caja=Object.assign(document.createElement('div'),{innerHTML:'<div class="cuenta"></div><div class="rotulo"></div>'}); cargaVoz(); } if(!activa){ activa=true; ult=performance.now(); requestAnimationFrame(cuadroTv); } abrirPad(); },
  _tv:()=>tv, _mio:()=>mio, _mu:()=>mu||mundo, _parar(){ activa=false; }
}; }
window.ARENA_IDS=IDS;
})();
