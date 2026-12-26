/* Circuito de velocidad para Juegos en Familia.
   Cada celular mueve su propio carro (responde al instante) y le cuenta a la tele dónde va, 10 veces por segundo.
   La tele junta a todos, mueve los robots y los disparos, y muestra la carrera como en una transmisión. */
(function(){
const SOLO=!!window.SOLO, Q=window.PISTA, {L,en,VMAX}=Q;
window.PREGUNTAS.carrera={'Gran Premio':['-']};
const COLOR=['#e63946','#2f80ed','#27ae60','#f2c94c','#9b51e0','#f2994a','#22c1c3','#eb5fa7','#9ccc2f','#f5f5f5','#8d5a3b','#5b6bd6','#ff8fa3','#3a3f4b','#00a884'];
const ROBOTS=['Rayo','Cometa','Tornado','Chispa','Trueno'];
const ICONO={turbo:'🚀',tiro:'🎯',escudo:'🛡️'};
const TURBO=1,ESCUDO=2,GIRA=4,LLEGO=8,REBUFO=16;
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)), azar=l=>l[Math.floor(Math.random()*l.length)];
const seg=t=>t>=60?Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0'):t.toFixed(1)+' s';

/* ================= estilos ================= */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
#pista{position:fixed;inset:0;z-index:1;background:#7cc4ee}
#pista>canvas.c3{width:100%;height:100%;display:block}
.en-pista #medio,.en-pista #tira,.en-pista #barra,.en-pista #tele header{position:relative;z-index:2}
.en-pista #barra{background:#150f3fe6}
.en-pista #escena{text-shadow:0 .4vh 1.6vh #000c}
.en-pista #escena .panel{background:#150f3fd0;border-radius:3vh;padding:3vh 3vw;display:flex;flex-direction:column;gap:2vh;align-items:center;max-width:100%}
#escena .panel.podio{align-self:flex-end;margin-left:auto;width:44vw;padding:2.4vh 1.6vw}
.podio .puestos{display:flex;flex-direction:column;gap:.8vh;width:100%;font-size:3.4vh;font-weight:700}.podio.muchos .puestos{font-size:2.5vh;gap:.4vh}
.podio .puestos>div{display:flex;align-items:center;gap:.8vw;background:#ffffff1c;border-radius:1vh;padding:.5vh 1vw;text-align:left}.podio .puestos .nom{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.podio .puestos b{color:#ffd86b;font-variant-numeric:tabular-nums}
.podio .cara,.podio .ini{flex:none;width:1.4em;height:1.4em;font-size:.85em;margin:0}
#pista .torre{position:absolute;left:1.4vw;top:2.4vh;display:flex;flex-direction:column;gap:.5vh;font-size:2.7vh;font-weight:700;width:23vw}
#pista .torre.muchas{font-size:2.1vh;gap:.3vh}
#pista .torre>div{display:flex;align-items:center;gap:.5vw;background:#120c38d9;border-radius:.9vh;padding:.35vh .7vw;border-left:.7vh solid var(--c)}
#pista .torre i{font-style:normal;width:1.6em;text-align:center;color:#ffd86b;font-weight:800}
#pista .torre .nom{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#pista .torre b{font-size:.82em;opacity:.85;font-variant-numeric:tabular-nums}
#pista .torre .foco{background:#ffd86be6;color:#2a1500}#pista .torre .foco i{color:#2a1500}
#pista .torre .cara,#pista .torre .ini{flex:none;width:1.5em;height:1.5em;font-size:.85em;margin:0;border-width:1px}
#pista .vuelta{position:absolute;top:2.4vh;left:50%;transform:translateX(-50%);background:#120c38d9;border-radius:99px;padding:.6vh 2.2vw;font-size:3.6vh;font-weight:800;color:#ffd86b}
#pista .mini{position:absolute;right:1.4vw;bottom:2.4vh;width:21vw;background:#120c38a8;border-radius:2vh}
#pista .cam{position:absolute;left:50%;bottom:2.6vh;transform:translateX(-50%);background:#120c38c0;border-radius:99px;padding:.5vh 1.6vw;font-size:2.4vh;font-weight:700}
#pista .rotulo{position:absolute;left:50%;bottom:11vh;transform:translate(-50%,3vh);opacity:0;background:linear-gradient(90deg,#e63946,#c02a8c);border-radius:1.4vh;padding:1vh 2.4vw;font-size:4.4vh;font-weight:800;transition:all .3s;white-space:nowrap}
#pista .rotulo.ya{opacity:1;transform:translate(-50%,0)}
.luces{position:absolute;left:50%;top:17%;transform:translateX(-50%);display:flex;gap:1.2em;background:#0b0820e6;border-radius:99px;padding:.7em 1.3em;font-size:2.6vh}
.luces i{width:2.2em;height:2.2em;border-radius:50%;background:#33304d}
.luces i.r{background:#ff2b3d;box-shadow:0 0 1.2em #ff2b3d}.luces.v i{background:#2bff77;box-shadow:0 0 1.4em #2bff77}
#volante{position:fixed;inset:0;z-index:7;background:#7cc4ee;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;overflow:hidden;font-weight:800}
#volante>canvas.c3{position:absolute;inset:0;width:100%;height:100%;display:block}
#volante .arriba{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));pointer-events:none;text-shadow:0 2px 6px #000a}
#volante .lugar{font-size:46px;line-height:1;color:#ffd86b}#volante .lugar small{font-size:18px;color:#fff}
#volante .datos{font-size:17px;text-align:center;background:#120c3899;border-radius:14px;padding:5px 16px;line-height:1.25}
#volante .salir{pointer-events:auto;background:#120c3899;padding:8px 13px}
#volante .aviso{position:absolute;left:0;right:0;top:32%;text-align:center;font-size:38px;color:#fff;text-shadow:0 3px 10px #000c;pointer-events:none}
#volante .abajo{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;padding:0 max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}
#volante .timon{width:min(46vw,300px);height:min(30vh,130px);min-height:96px;display:flex;gap:8px;touch-action:none}
#volante .timon b{flex:1;display:flex;align-items:center;justify-content:center;font-size:44px;background:#120c3888;border:2px solid #fff6;border-radius:22px;pointer-events:none}
#volante .timon b.usa{background:#ffd86bdd;color:#2a1500}
#volante .der{display:flex;align-items:flex-end;gap:12px}
#volante .der button{touch-action:none;border:2px solid #fff6;font-weight:800}
#volante .freno{width:84px;height:84px;border-radius:50%;background:#c02a4cbb;font-size:15px;padding:0}
#volante .freno.usa{background:#ff3b5c}
#volante .item{width:104px;height:104px;border-radius:50%;font-size:46px;padding:0;background:#120c3888;line-height:1}
#volante .item small{display:block;font-size:13px}
#volante .item.hay{background:#ffd86b;color:#2a1500;animation:latido .7s infinite alternate}@keyframes latido{to{transform:scale(1.08)}}
#volante .velo2{position:absolute;inset:0;pointer-events:none;transition:box-shadow .2s}
#volante .velo2.t{box-shadow:inset 0 0 90px #35d0ffcc}#volante .velo2.g{box-shadow:inset 0 0 120px #ff2b3dcc}#volante .velo2.w{box-shadow:inset 0 0 50px #ffffff88}
@media (orientation:portrait){#volante .timon{width:50vw}#volante .item{width:88px;height:88px;font-size:38px}#volante .der{flex-direction:column;align-items:center}#volante .aviso{font-size:30px}}
`}));

/* ================= el mundo en 3D (igual en la tele y en el celular; el celular lleva menos adornos) ================= */
let carga3D=null;
const cargar3D=()=>carga3D=carga3D||new Promise((ok,mal)=>{ if(window.THREE) return ok(); const s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; s.onload=ok; s.onerror=()=>{ carga3D=null; s.remove(); mal(new Error('sin 3D')); }; document.head.appendChild(s); });

function lienzoTex(w,h,pinta,repite){
  const c=document.createElement('canvas'); c.width=w; c.height=h; pinta(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); if(repite) t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t;
}
/* junta muchas piezas en una sola, para que el celular no sufra */
function unir(piezas){
  const pos=[],nor=[],col=[];
  for(const [g,x,y,z,c,giro] of piezas){
    const n=g.index?g.toNonIndexed():g.clone(); if(giro) n.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...giro))); n.translate(x,y,z);
    const k=new THREE.Color(c); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
    for(let i=0;i<n.attributes.position.count;i++) col.push(k.r,k.g,k.b);
  }
  const b=new THREE.BufferGeometry();
  b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); b.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); b.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  return b;
}
function crearMundo(lienzo,lujo){
  const T3=THREE, r=new T3.WebGLRenderer({canvas:lienzo,antialias:lujo,powerPreference:'high-performance'});
  let finura=Math.min(devicePixelRatio||1,lujo?1.5:1.6);
  const e=new T3.Scene(), cam=new T3.PerspectiveCamera(60,1,.5,2200);
  e.background=lienzoTex(4,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f7fd6');g.addColorStop(.55,'#9fd8f7');g.addColorStop(1,'#ffe9c4');c.fillStyle=g;c.fillRect(0,0,w,h);});
  e.fog=new T3.Fog('#bfe3f5',260,1100);
  e.add(new T3.HemisphereLight('#dff1ff','#6d7a5a',.62)); const sol=new T3.DirectionalLight('#fff3d6',.62); sol.position.set(300,420,180); e.add(sol);
  const V=(g,o)=>new T3.Mesh(g,o), lam=o=>new T3.MeshLambertMaterial(o);
  /* suelo */
  const pasto=lienzoTex(128,128,(c)=>{c.fillStyle='#6fae45';c.fillRect(0,0,128,128);c.fillStyle='#67a43e';c.fillRect(0,0,64,128);for(let i=0;i<500;i++){c.fillStyle=Math.random()<.5?'#5d9838':'#7dbb50';c.fillRect(Math.random()*128,Math.random()*128,2,2);}},true); pasto.repeat.set(90,90);
  const suelo=V(new T3.PlaneGeometry(3600,3600),lam({map:pasto})); suelo.rotation.x=-Math.PI/2; suelo.position.y=-.25; e.add(suelo);
  /* cintas que siguen la pista: asfalto, arena, pianos y muros */
  const PT=Q.T, N=Q.N;
  function cinta(l1,y1,l2,y2,mat,largoTex=0,colores){
    const p=[],uv=[],id=[],co=[];
    for(let i=0;i<=N;i++){ const q=PT[i%N], s=-Math.sin(q.a), c=Math.cos(q.a);
      for(const [l,y,u] of [[l1,y1,0],[l2,y2,1]]){ p.push(q.x+s*l,y,q.z+c*l); uv.push(u,largoTex?i*L/N/largoTex:0); if(colores) co.push(...colores(i)); }
      if(i<N){ const b=i*2; id.push(b,b+1,b+2,b+1,b+3,b+2); } }
    const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(p,3)); g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2)); if(colores) g.setAttribute('color',new T3.Float32BufferAttribute(co,3));
    g.setIndex(id); g.computeVertexNormals(); mat.side=T3.DoubleSide; e.add(V(g,mat));
  }
  const asfalto=lienzoTex(256,256,c=>{c.fillStyle='#4a4d57';c.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const v=62+Math.random()*34|0;c.fillStyle=`rgb(${v},${v+2},${v+9})`;c.fillRect(Math.random()*256,Math.random()*256,2,2);}
    c.fillStyle='#32343c55';c.fillRect(70,0,34,256);c.fillRect(152,0,34,256);c.fillStyle='#fff';c.fillRect(5,0,6,256);c.fillRect(245,0,6,256);c.fillStyle='#ffffffb0';c.fillRect(126,0,4,110);},true);
  cinta(-26,-.1,26,-.1,lam({color:'#dcc48d'}));
  cinta(-12,.02,12,.02,lam({map:asfalto}),16);
  const rb=i=>i%4<2?[.88,.13,.17]:[1,1,1];
  cinta(-13.2,.12,-12,.05,lam({vertexColors:true}),0,rb); cinta(12,.05,13.2,.12,lam({vertexColors:true}),0,rb);
  const anuncio=lienzoTex(1024,64,c=>{const l=['#1d3fae','#c02a4c','#1d8a55','#5b2aa8'],t=['GAMBOA-MAPE GP','JUEGOS EN FAMILIA','GAMBOA-MAPE GP','¡VAMOS FAMILIA!'];l.forEach((k,i)=>{c.fillStyle=k;c.fillRect(i*256,0,256,64);c.fillStyle='#fff';c.font='bold 27px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t[i],i*256+128,34);});},true);
  for(const w of [-1,1]){ const g=[],uv=[],id=[]; for(let i=0;i<=N;i++){const q=PT[i%N],x=q.x-Math.sin(q.a)*13.3*w,z=q.z+Math.cos(q.a)*13.3*w,u=-i*L/N/60*w;g.push(x,0,z,x,1.5,z);uv.push(u,0,u,1);if(i<N){const b=i*2;id.push(b,b+1,b+2,b+1,b+3,b+2);}}
    const b=new T3.BufferGeometry();b.setAttribute('position',new T3.Float32BufferAttribute(g,3));b.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));b.setIndex(id);b.computeVertexNormals();e.add(V(b,new T3.MeshBasicMaterial({map:anuncio,side:T3.DoubleSide}))); }
  /* meta: cuadros en el piso y arco con luces */
  const cuadros=lienzoTex(256,32,c=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#111':'#fff';c.fillRect(i*8,j*8,8,8);}});
  const m0=en(0), meta=new T3.Group(); meta.position.set(m0.x,0,m0.z); meta.rotation.y=-m0.a; e.add(meta);
  const linea=V(new T3.PlaneGeometry(24,3),new T3.MeshBasicMaterial({map:cuadros})); linea.rotation.set(-Math.PI/2,0,Math.PI/2); linea.position.y=.06; meta.add(linea);
  meta.add(V(unir([[new T3.BoxGeometry(1,10,1),0,5,-14.4,'#e8e8f0'],[new T3.BoxGeometry(1,10,1),0,5,14.4,'#e8e8f0'],[new T3.BoxGeometry(1.2,2.8,30),0,10,0,'#20184f']]),lam({vertexColors:true})));
  const letrero=lienzoTex(1024,96,c=>{c.fillStyle='#20184f';c.fillRect(0,0,1024,96);for(let i=0;i<8;i++)for(let j=0;j<6;j++)for(const x of [0,896]){c.fillStyle=(i+j)%2?'#111':'#fff';c.fillRect(x+i*16,j*16,16,16);}c.fillStyle='#ffd86b';c.font='bold 58px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('GRAN PREMIO FAMILIAR',512,50,740);});
  for(const w of [-1,1]){ const a=V(new T3.PlaneGeometry(29,2.7),new T3.MeshBasicMaterial({map:letrero})); a.rotation.y=w*Math.PI/2; a.position.set(w*.65,10,0); meta.add(a); }
  const focos=[-4,0,4].map(z=>{const f=V(new T3.SphereGeometry(.75,12,10),new T3.MeshBasicMaterial({color:'#2a2740'}));f.position.set(-.4,7.7,z);meta.add(f);return f;});
  /* adornos repartidos, lejos del asfalto */
  let semilla=7; const rnd=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
  const lejos=(x,z,d)=>PT.every(q=>(q.x-x)**2+(q.z-z)**2>d*d), M=new T3.Matrix4(), QT=new T3.Quaternion(), YY=new T3.Vector3(0,1,0);
  const varios=(g,mat,lista)=>{ const im=new T3.InstancedMesh(g,mat,lista.length); lista.forEach(([x,y,z,k,a,c],i)=>{ im.setMatrixAt(i,M.compose(new T3.Vector3(x,y,z),QT.setFromAxisAngle(YY,a||0),new T3.Vector3(k,k,k))); if(c) im.setColorAt(i,new T3.Color(c)); }); im.frustumCulled=false; e.add(im); return im; };
  const arboles=[]; for(let i=0;i<9000&&arboles.length<(lujo?420:170);i++){ const q=PT[rnd()*N|0], w=rnd()<.5?-1:1, d=30+rnd()*rnd()*150, x=q.x-Math.sin(q.a)*d*w, z=q.z+Math.cos(q.a)*d*w; if(lejos(x,z,29)) arboles.push([x,0,z,.8+rnd()*.9,rnd()*6,['#2f7d32','#3b8f3a','#4c9f3f','#2a6e46'][rnd()*4|0]]); }
  varios(unir([[new T3.CylinderGeometry(.5,.8,4,6),0,2,0,'#7a5230']]),lam({vertexColors:true}),arboles.map(a=>a.slice(0,5)));
  varios(unir([[new T3.ConeGeometry(4,6,7),0,6,0,'#ffffff'],[new T3.ConeGeometry(3,5,7),0,9,0,'#ffffff']]),lam({vertexColors:true}),arboles);
  const cerros=[]; for(let i=0;i<26;i++){ const a=i/26*6.283, d=900+rnd()*160; cerros.push([Math.cos(a)*d,-20,Math.sin(a)*d,1+rnd()*.9,rnd()*6,['#7fa8a0','#8fb3b5','#7899a8'][i%3]]); }
  varios(new T3.ConeGeometry(130,170,6),lam({color:'#fff'}),cerros);
  const nubes=[]; for(let i=0;i<(lujo?26:12);i++){ const x=(rnd()-.5)*1700,z=(rnd()-.5)*1700,y=170+rnd()*90; for(let j=0;j<4;j++) nubes.push([x+(j-1.5)*17,y+rnd()*7,z+rnd()*14,.7+rnd()*.7,0]); }
  varios(new T3.SphereGeometry(16,8,6),new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.88,fog:false}),nubes);
  /* graderías con público */
  const gente=[]; const COLG=['#e63946','#f2c94c','#2f80ed','#27ae60','#eb5fa7','#ffffff','#f2994a'];
  for(const [s,w] of [[-70,-1],[60,-1],[30,1],[300,-1],[620,1],[980,-1],[1350,1],[1700,-1],[1960,1]]){
    const q=en(s), x=q.x-Math.sin(q.a)*25*w, z=q.z+Math.cos(q.a)*25*w; if(!lejos(x,z,20)) continue;
    const g=new T3.Group(); g.position.set(x,0,z); g.rotation.y=-q.a+(w>0?0:Math.PI); e.add(g);
    g.add(V(unir([0,1,2,3].map(i=>[new T3.BoxGeometry(44,1.3+i*1.4,2.3),0,(1.3+i*1.4)/2,-3+i*2.3,i%2?'#b9bfd0':'#a4abc0']).concat([[new T3.BoxGeometry(46,.4,11),0,11,1.2,'#c02a4c'],[new T3.BoxGeometry(.5,11,.5),-22,5.5,5.4,'#e8e8f0'],[new T3.BoxGeometry(.5,11,.5),22,5.5,5.4,'#e8e8f0']])),lam({vertexColors:true})));
    g.updateMatrixWorld(); for(let i=0;i<4;i++) for(let j=0;j<(lujo?26:13);j++) if(rnd()<.85){ const v=new T3.Vector3((j+.5)*44/(lujo?26:13)-22,2+i*1.4,-3+i*2.3).applyMatrix4(g.matrixWorld); gente.push([v.x,v.y,v.z,1,0,COLG[rnd()*7|0]]); }
  }
  const publico=varios(unir([[new T3.BoxGeometry(.9,1.2,.7),0,0,0,'#ffffff'],[new T3.SphereGeometry(.42,6,5),0,1,0,'#ffd9b3']]),lam({vertexColors:true}),gente);
  /* cajas de premio */
  const signo=lienzoTex(64,64,c=>{c.fillStyle='#ff9f1c';c.fillRect(0,0,64,64);c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(3,3,58,58);c.fillStyle='#fff';c.font='bold 46px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',32,35);});
  const sitios=Q.CAJAS.map(b=>en(b.s,b.l)), cajas=new T3.InstancedMesh(new T3.BoxGeometry(2.3,2.3,2.3),new T3.MeshBasicMaterial({map:signo}),sitios.length); cajas.frustumCulled=false; e.add(cajas);
  /* balas */
  const balas=[...Array(10)].map(()=>{const b=V(new T3.SphereGeometry(.9,10,8),new T3.MeshBasicMaterial({color:'#5cff6a'}));b.visible=false;e.add(b);return b;});
  /* carro de carreras */
  const caja=(x,y,z)=>new T3.BoxGeometry(x,y,z), giraX=[Math.PI/2,0,0];
  const G1=unir([[caja(5,.8,1.35),0,.85,0,'#fff'],[new T3.CylinderGeometry(.22,.62,2.6,8),3.6,.75,0,'#fff',[0,0,-Math.PI/2]],[caja(2.5,.75,.85),-.6,.75,-1.05,'#fff'],[caja(2.5,.75,.85),-.6,.75,1.05,'#fff'],[caja(1.8,.7,.6),-1.4,1.5,0,'#fff'],[caja(.7,.12,3.9),4.5,.42,0,'#fff'],[caja(.8,.14,2.9),-3.1,2,0,'#fff']]);
  const llantas=[[2.7,-1.62],[2.7,1.62],[-2.4,-1.72],[-2.4,1.72]];
  const G2=unir([...llantas.map(([x,z])=>[new T3.CylinderGeometry(.82,.82,.85,14),x,.82,z,'#15151c',giraX]),...llantas.map(([x,z])=>[new T3.CylinderGeometry(.4,.4,.9,8),x,.82,z,'#d7dbe6',giraX]),
    [caja(1.5,.3,.9),.7,1.25,0,'#12121a'],[new T3.SphereGeometry(.42,10,8),.45,1.6,0,'#ffe14d'],[caja(.12,.12,1.1),1,1.95,0,'#23232e'],[caja(1,.75,.1),4.5,.6,-1.95,'#23232e'],[caja(1,.75,.1),4.5,.6,1.95,'#23232e'],[caja(1,1.1,.1),-3.1,1.7,-1.45,'#23232e'],[caja(1,1.1,.1),-3.1,1.7,1.45,'#23232e'],[caja(5.6,.1,2.6),0,.35,0,'#1b1b24']]);
  const MD=lam({vertexColors:true}), SOM=new T3.MeshBasicMaterial({map:lienzoTex(64,32,c=>{const g=c.createRadialGradient(32,16,2,32,16,30);g.addColorStop(0,'#000000a0');g.addColorStop(1,'#00000000');c.setTransform(1,0,0,.5,0,8);c.fillStyle=g;c.fillRect(0,-16,64,64);}),transparent:true,depthWrite:false});
  const GS=new T3.PlaneGeometry(11,6), GF=new T3.ConeGeometry(.6,3.4,8), GE=new T3.SphereGeometry(4.6,14,10);
  function nombreTex(a,foto){
    return lienzoTex(320,72,c=>{ c.font='bold 38px "Baloo 2",sans-serif'; const t=[...a.nombre].slice(0,12).join(''), an=Math.min(230,c.measureText(t).width), f=foto||a.bot?58:0, w=an+f+34, x=(320-w)/2;
      c.fillStyle='#120c38d8'; c.beginPath(); c.moveTo(x+30,6); c.arcTo(x+w,6,x+w,66,30); c.arcTo(x+w,66,x,66,30); c.arcTo(x,66,x,6,30); c.arcTo(x,6,x+w,6,30); c.fill(); c.strokeStyle=a.color; c.lineWidth=5; c.stroke();
      if(foto){ c.save(); c.beginPath(); c.arc(x+36,36,25,0,7); c.clip(); c.drawImage(foto,x+11,11,50,50); c.restore(); } else if(a.bot) c.fillText('🤖',x+12,50);
      c.fillStyle='#fff'; c.fillText(t,x+17+f,50,230); });
  }
  function carro(a){
    const g=new T3.Group(), dentro=new T3.Group(); g.add(dentro);
    dentro.add(V(G1,lam({color:a.color,emissive:a.color,emissiveIntensity:.18})),V(G2,MD));
    const som=V(GS,SOM); som.rotation.x=-Math.PI/2; som.position.y=.07; g.add(som);
    const fuego=V(GF,new T3.MeshBasicMaterial({color:'#3fd2ff'})); fuego.rotation.z=Math.PI/2; fuego.position.set(-5,.9,0); fuego.visible=false; dentro.add(fuego);
    const bur=V(GE,new T3.MeshBasicMaterial({color:'#7be0ff',transparent:true,opacity:.32,depthWrite:false})); bur.position.y=1; bur.visible=false; g.add(bur);
    const eti=new T3.Sprite(new T3.SpriteMaterial({map:nombreTex(a),transparent:true,depthWrite:false,fog:false})); eti.position.y=5; g.add(eti);
    if(a.foto){ const i=new Image(); i.onload=()=>{ eti.material.map=nombreTex(a,i); }; i.src=a.foto; }
    e.add(g);
    return {g,dentro,fuego,bur,eti,quitar(){ e.remove(g); eti.material.map.dispose(); eti.material.dispose(); }};
  }
  const confeti=lujo?(()=>{ const n=500,g=new T3.BufferGeometry(),p=new Float32Array(n*3),c=[]; for(let i=0;i<n;i++) c.push(...new T3.Color(COLG[i%7]).toArray()); g.setAttribute('position',new T3.BufferAttribute(p,3)); g.setAttribute('color',new T3.Float32BufferAttribute(c,3)); const m=new T3.Points(g,new T3.PointsMaterial({size:.55,vertexColors:true})); m.visible=false; m.frustumCulled=false; e.add(m); return m; })():null;
  const mira=new T3.Vector3();
  let an=0, al=0, lentos=0, cuadrosN=0;
  return {e,cam,carro,focos,balas,confeti,publico,
    poner(v,s,l,rel,fl,t){   // ubica un carro
      const p=en(s,l); v.g.position.set(p.x,0,p.z); v.g.rotation.y=-(p.a+rel*1.25);
      v.fuego.visible=!!(fl&TURBO); if(v.fuego.visible) v.fuego.scale.y=.8+Math.random()*.6; v.bur.visible=!!(fl&ESCUDO);
      const gira=fl&GIRA; v.dentro.rotation.y=gira?t*11:v.dentro.rotation.y*0; v.dentro.position.y=gira?.8:0; v.dentro.rotation.x=-rel*.12;
    },
    etiqueta(v,ver,k=1){ v.eti.visible=ver; if(ver){ const d=lim(cam.position.distanceTo(v.g.position)*k/38,.32,7); v.eti.scale.set(8.4*d,1.9*d,1); v.eti.position.y=3.6+1.5*d; } },
    cajas(t,quitadas){ sitios.forEach((p,i)=>{ const k=quitadas&&quitadas[i]>t?0:1; cajas.setMatrixAt(i,M.compose(mira.set(p.x,2+Math.sin(t*3+i)*.25,p.z),QT.setFromAxisAngle(YY,t*1.6+i),new T3.Vector3(k,k,k))); }); cajas.instanceMatrix.needsUpdate=true; },
    medir(){ const w=lienzo.clientWidth, h=lienzo.clientHeight; if(w&&h&&(w!==an||h!==al)){ an=w; al=h; r.setPixelRatio(finura); r.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); } },
    dibujar(dt){
      this.medir(); r.render(e,cam);
      /* si el aparato va lento, se baja la nitidez y no la velocidad */
      if(dt<.2){ cuadrosN++; if(dt>.03) lentos++; } if(cuadrosN>=90){ if(lentos>45&&finura>.7){ finura=Math.max(.7,finura-.3); an=0; } cuadrosN=lentos=0; }
    },
    get finura(){ return finura; }, info:()=>r.info.render
  };
}
/* mapa pequeño visto desde arriba */
function mapa(c,autos,foco){
  const w=c.width, h=c.height, g=c.getContext('2d'), P=Q.T, x0=Math.min(...P.map(p=>p.x)), x1=Math.max(...P.map(p=>p.x)), z0=Math.min(...P.map(p=>p.z)), z1=Math.max(...P.map(p=>p.z)), k=Math.min((w-44)/(x1-x0),(h-44)/(z1-z0)), X=p=>(p.x-(x0+x1)/2)*k+w/2, Z=p=>(p.z-(z0+z1)/2)*k+h/2;
  g.clearRect(0,0,w,h); g.beginPath(); P.forEach((p,i)=>i?g.lineTo(X(p),Z(p)):g.moveTo(X(p),Z(p))); g.closePath(); g.lineJoin='round'; g.strokeStyle='#fff'; g.lineWidth=11; g.stroke(); g.strokeStyle='#4a4d57'; g.lineWidth=7; g.stroke();
  const m=en(0,-12), n=en(0,12); g.strokeStyle='#ffd86b'; g.lineWidth=5; g.beginPath(); g.moveTo(X(m),Z(m)); g.lineTo(X(n),Z(n)); g.stroke();
  for(const a of [...autos].reverse()){ const p=en(a.s); g.beginPath(); g.arc(X(p),Z(p),a===foco?12:9,0,7); g.fillStyle=a.color; g.fill(); g.lineWidth=3; g.strokeStyle=a===foco?'#ffd86b':'#fff'; g.stroke(); }
}

/* ================= TELE ================= */
let tv=null, caja=null, mundo=null, activa=false, ult=0, vivos={}, vozIdx=null, hablaHasta=0;
const elegir=q=>caja.querySelector(q);
const conectados=()=>S.en.filter(id=>jugadores[id]&&Date.now()-(vivos[id]||0)<15000);
function hablar(tipo,forzar){
  if(!vozIdx||audio?.state!=='running') return; const t=Date.now(); if(t<hablaHasta&&!forzar) return;
  const v=azar(vozIdx[tipo]||[]); if(!v) return; hablaHasta=t+v[1]*1000+(forzar?500:2500);
  bufer('carrera-voz.mp3').then(b=>{ if(!b) return; const n=audio.createBufferSource(), g=audio.createGain(); g.gain.value=1; n.buffer=b; n.connect(g).connect(audio.destination); n.start(0,v[0],v[1]); });
}
let motor=null, musicaR=null;
function sonidoMotor(v,corre){
  if(audio?.state!=='running') return;
  if(!motor){ const o=audio.createOscillator(), o2=audio.createOscillator(), f=audio.createBiquadFilter(), g=audio.createGain(); o.type=o2.type='sawtooth'; f.type='lowpass'; g.gain.value=0; o.connect(f); o2.connect(f); f.connect(g).connect(audio.destination); o.start(); o2.start(); motor={o,o2,f,g}; }
  const n=v/VMAX, t=audio.currentTime, hz=52+((n*3.4)%1)*60+n*85; motor.o.frequency.setTargetAtTime(hz,t,.05); motor.o2.frequency.setTargetAtTime(hz*1.51,t,.05); motor.f.frequency.setTargetAtTime(260+n*900,t,.08); motor.g.gain.setTargetAtTime(corre?.028+n*.022:0,t,.15);
}
async function musicaCarrera(corre){
  if(audio?.state!=='running') return;
  if(!musicaR){ if(!corre) return; musicaR={}; const b=await bufer('carrera-musica.mp3'); if(!b) return; const n=audio.createBufferSource(), g=audio.createGain(); g.gain.value=0; n.buffer=b; n.loop=true; n.connect(g).connect(audio.destination); n.start(); musicaR={g}; }
  musicaR.g?.gain.setTargetAtTime(corre&&S.musica?(Date.now()<hablaHasta?.05:.13):0,audio.currentTime,.3);
}
function mostrarTv(){
  if(!caja){
    caja=Object.assign(document.createElement('div'),{id:'pista',innerHTML:'<canvas class="c3"></canvas><div class="torre"></div><div class="vuelta" hidden></div><div class="luces" hidden><i></i><i></i><i></i></div><canvas class="mini" width="420" height="300"></canvas><div class="cam" hidden></div><div class="rotulo"></div>'});
    $('tele').prepend(caja);
    cargar3D().then(()=>{ mundo=crearMundo(elegir('.c3'),true); }).catch(()=>avisoTele('No se pudo abrir la pista en 3D. Revisa el internet y recarga.'));
    fetch('audio/carrera-voz.json?v=21').then(r=>r.json()).then(j=>vozIdx=j).catch(()=>{});
  }
  caja.hidden=false; document.body.classList.add('en-pista');
  if(!activa){ activa=true; ult=performance.now(); requestAnimationFrame(cuadroTv); }
}
function esconderTv(){ activa=false; if(caja) caja.hidden=true; document.body.classList.remove('en-pista'); sonidoMotor(0,false); musicaCarrera(false); limpiarTv(); }
function limpiarTv(){ tv?.autos.forEach(a=>a.v3?.quitar()); tv=null; }
function rotulo(t){ const r=elegir('.rotulo'); r.innerHTML=t; r.classList.add('ya'); clearTimeout(r.t); r.t=setTimeout(()=>r.classList.remove('ya'),2600); }
const nom=a=>(a.bot?'🤖 ':'')+esc(a.nombre);
const orden=()=>[...tv.autos].sort((a,b)=>(a.llego||1e9)-(b.llego||1e9)||b.c.s-a.c.s);

function arrancar(ids){
  limpiarTv();
  const l=ids.slice(0,15).map((id,i)=>({id,nombre:nombre(id)}));
  if(S.robots!==false) for(let i=0;l.length<6;i++) l.push({id:'bot'+i,nombre:ROBOTS[i],bot:1});
  l.sort(()=>Math.random()-.5).forEach((a,i)=>a.color=COLOR[i]);
  S.autos=l; S.listos=[]; S.res=[]; S.auto=0; S.ronda=Math.max(Date.now(),S.ronda+1); S.salida=Date.now()+7000; S.fase='salida'; S.fin=0;
  tv={autos:l.map((a,i)=>({...a,foto:fotos[a.id],c:Object.assign(Q.nuevo(i),a.bot?{}:{}),rec:null,golpes:0,fl:0,llego:0,inmune:0,b:{fase:Math.random()*6,nivel:.9+Math.random()*.1},item:0})),tiros:[],luz:-1,orden:[],plano:{tipo:'parrilla',hasta:0},ultima:false,primero:0,cerca:0};
}
function terminar(){
  if(!tv) return;
  const ya=(Date.now()-S.salida)/1000; if(tv.autos.every(a=>a.bot||a.llego)) for(const a of tv.autos) if(!a.llego) a.llego=ya+(S.vueltas*L-a.c.s)/58;   // a los robots no se les espera
  const o=orden(); elegir('.rotulo').classList.remove('ya'); S.res=o.map(a=>({id:a.id,n:a.nombre,bot:a.bot||0,color:a.color,t:a.llego||0}));
  o.forEach((a,i)=>{ if(!a.bot&&a.llego&&jugadores[a.id]) punto(a.id,'Carrera',[5,3,2][i]||1); });
  S.fase='fin'; S.listos=[]; tv.plano={tipo:'podio',a:o[0],hasta:Infinity,t0:performance.now()}; tv.finT=Date.now(); sonar('bien'); setTimeout(()=>hablar('fin',true),900); cambio();
}
function golpear(a,de){
  const t=Date.now(); if(a.llego||t<a.inmune) return;
  if(a.fl&ESCUDO||a.c.escudo){ a.inmune=t+800; a.c.escudo=0; a.golpes++; rotulo(`🛡️ ${nom(a)} se defendió`); return; }
  a.golpes++; a.inmune=t+3000; if(a.bot) a.c.giro=1.3; rotulo(`🎯 ${nom(de)} le dio a ${nom(a)}`); hablar('golpe');
}
function disparar(a){
  const o=tv.autos.filter(x=>x!==a&&!x.llego&&x.c.s>a.c.s+2&&x.c.s<a.c.s+420).sort((x,y)=>x.c.s-y.c.s)[0];
  if(tv.tiros.length<10) tv.tiros.push({de:a,a:o,s:a.c.s+5,l:a.c.l,v:Math.max(130,a.c.v+60),vida:o?6:2});
}
function pasoTv(dt){
  const ahora=Date.now(), t=(ahora-S.salida)/1000;
  if(S.fase==='salida'){
    const n=t<-3?0:t<-2?1:t<-1?2:t<0?3:4;
    if(n!==tv.luz){ if(tv.luz<0) hablar('puestos',true); tv.luz=n; const x=elegir('.luces'); x.hidden=false; [...x.children].forEach((i,k)=>i.className=k<n?'r':''); x.classList.toggle('v',n===4); mundo?.focos.forEach((f,k)=>f.material.color.set(n===4?'#2bff77':k<n?'#ff2b3d':'#2a2740')); if(n) pitar(n===4?880:440,n===4?.6:.2); }
    if(t>=0){ S.fase='corre'; hablar('arranca',true); setTimeout(()=>{ if(caja) elegir('.luces').hidden=true; },1500); cambio(); }
    return;
  }
  if(S.fase!=='corre'&&S.fase!=='fin') return;
  const META=S.vueltas*L, primero=Math.max(...tv.autos.map(a=>a.c.s));
  for(const a of tv.autos){
    const c=a.c;
    if(a.bot){
      Q.robot(c,a.llego?{fase:a.b.fase,nivel:.55}:a.b,t,dt,lim((primero-c.s)/L*.25,0,.07));
      if(!a.llego){ for(const x of tv.autos) if(x!==a) Q.tropiezo(c,x.c);
        const n=Math.floor((c.s-90)/165); if(n>a.item){ a.item=n; const r=Math.random(); if(r<.3) c.turbo=2; else if(r<.4&&t>12) disparar(a); else if(r<.5) c.escudo=6; }
        if(c.s>=META) a.llego=t-(c.s-META)/Math.max(10,c.v); }
      a.fl=(c.turbo?TURBO:0)|(c.escudo?ESCUDO:0)|(c.giro?GIRA:0)|(a.llego?LLEGO:0);
    }else if(a.rec){
      /* se adivina dónde va el celular mientras llega el siguiente aviso */
      const edad=lim(t-a.rec.t,0,.9), s=a.rec.s+a.rec.v*edad;
      c.v=a.rec.v; c.s+=c.v*dt*(ahora-a.rec.h<900?1:0); c.s+=(s-c.s)*Math.min(1,6*dt); c.l+=(a.rec.l-c.l)*Math.min(1,9*dt); c.rel+=(a.rec.rel-c.rel)*Math.min(1,9*dt);
    }
  }
  for(let i=tv.tiros.length-1;i>=0;i--){ const b=tv.tiros[i], o=b.a; b.s+=b.v*dt; b.vida-=dt; if(o){ b.l+=(o.c.l-b.l)*Math.min(1,5*dt); b.v=Math.max(b.v,o.c.v+45); if(b.s>=o.c.s-1){ golpear(o,b.de); b.vida=0; } } if(b.vida<=0) tv.tiros.splice(i,1); }
  if(S.fase==='corre') vigilar(t,META);
}
/* cambios de puesto, última vuelta y llegada */
function vigilar(t,META){
  if(t-(tv.revision||0)<.25) return; tv.revision=t;
  const o=orden(), antes=tv.orden; tv.orden=o;
  if(antes.length&&t>6&&!o[0].llego){
    if(o[0]!==antes[0]){ if(t-(tv.cambio||0)>3){ tv.cambio=t; rotulo(`👑 ${nom(o[0])} toma la punta`); hablar('lider'); } }
    else{ const i=o.findIndex((a,k)=>k&&k<6&&antes.indexOf(a)>k&&!a.llego); if(i>0&&t-(tv.cambio||0)>4){ tv.cambio=t; rotulo(`⬆️ ${nom(o[i])} pasó a ${nom(o[i+1]||antes[i])}`); hablar('paso'); } }
    if(o[1]&&!o[1].llego&&o[0].c.s-o[1].c.s<9&&t-tv.cerca>18){ tv.cerca=t; hablar('duelo'); }
  }
  if(!tv.ultima&&S.vueltas>1&&o[0].c.s>=META-L){ tv.ultima=true; rotulo('🔔 ¡Última vuelta!'); hablar('ultima',true); }
  for(const a of o) if(a.llego&&!a.dicho){ a.dicho=true; if(!tv.primero){ tv.primero=t; rotulo(`🏁 ¡Ganó ${nom(a)}!`); hablar('meta',true); sonar('bien'); } else rotulo(`🏁 ${nom(a)} llegó ${o.indexOf(a)+1}º`); }
  /* termina cuando llegan todos los que siguen conectados, o 45 segundos después del primero */
  const faltan=tv.autos.filter(a=>!a.bot&&!a.llego&&(a.rec?Date.now()-a.rec.h<6000:t<8)), gente=tv.autos.some(a=>!a.bot&&a.llego);
  if(tv.primero&&t>tv.primero+3.5&&(t>tv.primero+45||!faltan.length)||t>8&&!faltan.length&&!gente&&!tv.autos.some(a=>a.bot)||t>S.vueltas*150) terminar();
}

/* ---------- director de cámaras ---------- */
const PLANOS={auto:'🎬 Automática',lider:'👑 Al líder',duelo:'⚔️ El duelo',fija:'📹 Al lado de la pista',aerea:'🚁 Helicóptero',abordo:'🎥 A bordo'};
let ojo=null, donde=null;
function planear(o,ahora){
  const p=tv.plano, lid=o.find(a=>!a.llego)||o[0], META=S.vueltas*L;
  if(S.fase==='fin') return;
  if(S.fase==='salida'){ p.tipo='parrilla'; return; }
  if(!tv.primero&&o[0].c.s>META-190||tv.primero&&(Date.now()-S.salida)/1000<tv.primero+3){ if(p.tipo!=='meta') tv.plano={tipo:'meta',a:o[0],hasta:0,corte:1}; return; }
  const cam=S.cam||'auto', sigue=cam.startsWith('a:')&&tv.autos.find(a=>a.id===cam.slice(2));
  if(sigue){ if(p.a!==sigue||p.tipo!=='seguir') tv.plano={tipo:'seguir',a:sigue,hasta:Infinity,corte:1}; return; }
  const pares=o.slice(0,-1).map((a,i)=>[a,o[i+1],a.c.s-o[i+1].c.s]).filter(x=>!x[0].llego&&!x[1].llego), duelo=pares.filter(x=>x[2]<22).sort((a,b)=>(o.indexOf(a[0])*5+a[2])-(o.indexOf(b[0])*5+b[2]))[0];
  let tipo=cam==='auto'?null:cam;
  const vencio=ahora>p.hasta||p.tipo==='fija'&&p.a.c.s>p.s+70||p.tipo==='meta'||p.tipo==='parrilla'||p.a?.llego;
  if(tipo?(tipo===p.tipo||tipo==='lider'&&p.tipo==='seguir')&&!vencio&&(tipo!=='lider'||p.a===lid):!vencio) return;
  if(!tipo){ const op=['lider','fija','fija','aerea','abordo'].concat(duelo?['duelo','duelo','duelo']:[]).filter(x=>x!==p.que); tipo=azar(op); }
  const que=tipo, base={que,corte:1,hasta:ahora+(tipo==='aerea'?6500:tipo==='abordo'?5000:7000)};
  /* se prefiere mostrar a la familia, no a los robots */
  const gente=o.filter(a=>!a.bot&&!a.llego), figura=Math.random()<.55||!gente.length?lid:azar(gente);
  if(tipo==='duelo'&&duelo) tv.plano={...base,tipo,a:duelo[1],b:duelo[0]};
  else if(tipo==='fija'){ const a=cam==='auto'?figura:lid; tv.plano={...base,tipo,a,s:a.c.s+95+Math.random()*50,w:Math.random()<.5?-1:1,hasta:ahora+9000}; }
  else if(tipo==='aerea') tv.plano={...base,tipo,a:lid};
  else if(tipo==='abordo') tv.plano={...base,tipo,a:figura};
  else tv.plano={...base,tipo:'seguir',a:tipo==='duelo'||cam!=='auto'?lid:figura};
}
function camaraTv(dt,ahora){
  const cam=mundo.cam, p=tv?.plano; ojo=ojo||new THREE.Vector3(); donde=donde||new THREE.Vector3();
  const a=new THREE.Vector3(), m=new THREE.Vector3(); let fov=52, suave=4;
  const pon=(v,s,l,y)=>{ const q=en(s,l); v.set(q.x,y,q.z); };
  if(!tv||!p){ const g=ahora/26000*6.283; a.set(Math.cos(g)*330,150,Math.sin(g)*330); m.set(0,0,0); suave=99; }
  else if(p.tipo==='parrilla'){ const t=(Date.now()-S.salida)/1000+7, atras=-9-tv.autos.length*8; if(t<3.4){ const k=t/3.4; pon(a,atras*(1-k)+14,10-k*4,9-k*5); pon(m,atras*(1-k)-14,-1,1); } else { pon(a,17,3.5,3.2); pon(m,-14,-1.5,2.6); fov=50; } suave=t<.2||t>3.4&&t<3.5?99:7; }
  else if(p.tipo==='meta'){ pon(a,16,-9,6); const f=p.a.c.s<S.vueltas*L+12?p.a.c.s:S.vueltas*L-8; pon(m,f,p.a.c.l*.5,2.5); suave=9; fov=lim(2400/Math.max(18,a.distanceTo(m)),20,58); }
  else if(p.tipo==='podio'){ const q=en(p.a.c.s,p.a.c.l), g=(ahora-p.t0)/9000*6.283; a.set(q.x+Math.cos(g)*15,6,q.z+Math.sin(g)*15); m.set(q.x,1.5,q.z); suave=5; }
  else{ const c=p.a.c;
    if(p.tipo==='duelo'){ const o=p.b.c, s=(c.s+o.s)/2; pon(a,Math.max(c.s,o.s)+25,lim((c.l+o.l)/2+6,-10,10),6.5); pon(m,s,(c.l+o.l)/2,1.2); suave=5; fov=50; }
    else if(p.tipo==='fija'){ pon(a,p.s,17*p.w,6.5); pon(m,c.s+3,c.l,1.2); suave=12; fov=lim(1500/Math.max(14,a.distanceTo(m)),14,60); }
    else if(p.tipo==='aerea'){ pon(a,c.s-45,24,62); pon(m,c.s-6,0,0); suave=2.4; fov=48; }
    else if(p.tipo==='abordo'){ pon(a,c.s-1.6,c.l,3.4); pon(m,c.s+30,c.l*.5,1.6); suave=22; fov=74; }
    else{ pon(a,c.s-17,c.l*.75,7); pon(m,c.s+13,c.l*.85,1.2); suave=6; fov=58; } }
  const k=p?.corte?1:Math.min(1,suave*dt); if(p) p.corte=0;
  /* la cámara viaja con el carro y solo se suaviza la diferencia */
  ojo.lerp(a,k); donde.lerp(m,p&&['seguir','abordo','duelo','fija','meta'].includes(p.tipo)?Math.min(1,k*2.2):k);
  if(p?.tipo==='podio') cam.setViewOffset(100,100,25,0,100,100); else if(cam.view?.enabled) cam.clearViewOffset();
  cam.position.copy(ojo); cam.lookAt(donde); cam.fov+=(fov-cam.fov)*(k===1?1:Math.min(1,4*dt)); cam.updateProjectionMatrix();
}
let hudT=0, miniT=0;
function hudTv(o,ahora){
  if(ahora-hudT<250) return; hudT=ahora;
  const corre=S.fase==='corre'||S.fase==='salida', t=elegir('.torre'), foco=tv?.plano?.a;
  t.hidden=!corre; elegir('.mini').hidden=!corre; elegir('.vuelta').hidden=S.fase!=='corre'; elegir('.cam').hidden=S.fase!=='corre'; if(S.fase!=='salida'&&S.fase!=='corre') elegir('.luces').hidden=true;
  if(!corre||!tv) return;
  t.classList.toggle('muchas',o.length>9);
  const h=o.map((a,i)=>{ const d=o[0].c.s-a.c.s, sin=!a.bot&&S.fase==='corre'&&(!a.rec||Date.now()-a.rec.h>5000)&&!a.llego;
    return `<div class="${a===foco&&S.fase==='corre'?'foco':''}" style="--c:${a.color}"><i>${i+1}</i>${a.bot?'🤖':cara(a.id)}<span class="nom">${esc(a.nombre)}</span><b>${a.llego?'🏁 '+seg(a.llego):sin?'📵':S.fase==='salida'?'':i?'+'+(d/58).toFixed(1):'Líder'}</b></div>`; }).join('');
  if(t.h!==h){ t.h=h; t.innerHTML=h; }
  elegir('.vuelta').textContent=`Vuelta ${lim(Math.floor(o[0].c.s/L)+1,1,S.vueltas)} de ${S.vueltas}`;
  const p=tv.plano; elegir('.cam').innerHTML=p.tipo==='duelo'?`⚔️ ${nom(p.a)} contra ${nom(p.b)}`:p.tipo==='meta'?'🏁 La meta':`${({fija:'📹',aerea:'🚁',abordo:'🎥'})[p.tipo]||'👀'} ${nom(p.a||o[0])}`;
}
function avanzarTv(){
  const ahora=performance.now(), dt=Math.min(.25,(ahora-ult)/1000); ult=ahora; if(dt<=0) return 0;
  if(S.juego!=='carrera'||S.intro||S.tabla){ if(S.juego!=='carrera') esconderTv(); else { caja.hidden=true; document.body.classList.remove('en-pista'); sonidoMotor(0,false); musicaCarrera(false); if(tv){ const n=Math.ceil(dt/.02); for(let i=0;i<n&&tv;i++) pasoTv(dt/n); } } return -1; }
  if(tv){ const n=Math.ceil(dt/.02); for(let i=0;i<n&&tv;i++) pasoTv(dt/n); }
  if((S.fase==='listo'||S.fase==='fin')&&S.auto){ if(Date.now()>=S.auto){ const l=conectados(); if(l.length&&l.every(id=>S.listos.includes(id))){ arrancar(l); cambio(); } else { S.auto=0; cambio(); } } }
  const corre=tv&&(S.fase==='corre'||S.fase==='salida'); sonidoMotor(corre?(SOLO?mio?.c.v:tv.plano.a?.c.v)||0:0,corre); musicaCarrera(corre);
  return dt;
}
function cuadroTv(){
  if(!activa) return; requestAnimationFrame(cuadroTv);
  const dt=avanzarTv(); if(dt<0||!mundo) return;
  const ahora=performance.now(), t=ahora/1000, o=tv?orden():[];
  if(tv){
    for(const a of tv.autos){ if(!a.v3) a.v3=mundo.carro(a); mundo.poner(a.v3,a.c.s,a.c.l,a.c.rel,a.fl,t); }
    planear(o,ahora); mundo.balas.forEach((b,i)=>{ const x=tv.tiros[i]; b.visible=!!x; if(x){ const p=en(x.s,x.l); b.position.set(p.x,1.3,p.z); } });
  }else mundo.balas.forEach(b=>b.visible=false);
  mundo.cajas(t); camaraTv(dt,ahora);
  if(tv) for(const a of tv.autos) mundo.etiqueta(a.v3,!(tv.plano.tipo==='abordo'&&a===tv.plano.a),tv.plano.tipo==='fija'||tv.plano.tipo==='meta'?mundo.cam.fov/55:1);
  const f=mundo.confeti; f.visible=!!tv&&S.fase==='fin'; if(f.visible){ const p=f.geometry.attributes.position, q=tv.plano.a.v3.g.position; for(let i=0;i<p.count;i++){ let y=p.getY(i)-dt*(3+i%5); if(y<=0||Math.abs(p.getX(i)-q.x)>40){ p.setXYZ(i,q.x+(Math.random()-.5)*36,y<=0&&p.getX(i)?18+Math.random()*8:Math.random()*24,q.z+(Math.random()-.5)*36); } else p.setY(i,y); } p.needsUpdate=true; }
  mundo.dibujar(dt); hudTv(o,ahora);
  if(tv&&ahora-miniT>120&&!elegir('.mini').hidden){ miniT=ahora; mapa(elegir('.mini'),o.map(a=>({s:a.c.s,color:a.color,a})),null); }
}
if(SOLO||ES_TELEVISOR()){
  /* aunque la pestaña quede tapada, la carrera sigue y los celulares reciben a sus rivales */
  setInterval(()=>{
    if(!activa) return; if(performance.now()-ult>180) avanzarTv();
    if(!tv||!['salida','corre'].includes(S.fase)) return;
    red.publish(RAIZ+'fiesta/pista',JSON.stringify({r:S.ronda,t:Date.now()-S.salida,c:tv.autos.map(a=>[Math.round(a.c.s*10),Math.round(a.c.l*10),Math.round(a.c.rel*100),Math.round(a.c.v),a.fl|(a.llego?LLEGO:0),a.golpes,a.llego?Math.round(a.llego*1000):0]),b:tv.tiros.map(b=>[Math.round(b.s*10),Math.round(b.l*10),b.v|0])}),{qos:0});
  },100);
}
function ES_TELEVISOR(){ return !/^#(cel|control)/.test(location.hash)&&(location.hash==='#tele'||innerWidth>=800); }

/* ================= CELULAR ================= */
let v=null, mio=null, mm=null, fallo3D=false, mundoCel=null, oculto=0;
const horaTele=()=>Date.now()+(desfase!==null?desfase:est?est.hora-recibido:0);
const enCarrera=()=>est&&yo&&est.juego==='carrera'&&!est.intro&&Date.now()-recibido<25000&&['salida','corre'].includes(est.fase)&&(est.autos||[]).some(a=>a.id===yo)&&oculto!==est.ronda;
function abrirVolante(){
  if(!v){
    v=Object.assign(document.createElement('div'),{id:'volante',hidden:true,innerHTML:`<canvas class="c3"></canvas><div class="velo2"></div><div class="arriba"><div class="lugar"></div><div class="datos"></div><button class="salir" aria-label="Salir">✕</button></div><div class="luces" hidden><i></i><i></i><i></i></div><div class="aviso"></div><div class="abajo"><div class="timon"><b>◀</b><b>▶</b></div><div class="der"><button class="freno">FRENO</button><button class="item"></button></div></div>`});
    document.body.appendChild(v); const q=x=>v.querySelector(x);
    v.addEventListener('contextmenu',e=>e.preventDefault());
    const tim=q('.timon'); let dedo=null;
    const gira=e=>{ const r=tim.getBoundingClientRect(), x=(e.clientX-r.left-r.width/2)/(r.width*.3); mm.g=Math.abs(x)<.12?0:lim(x*1.15,-1,1); pintaTimon(); };
    tim.addEventListener('pointerdown',e=>{ e.preventDefault(); dedo=e.pointerId; try{tim.setPointerCapture(dedo);}catch{} gira(e); });
    tim.addEventListener('pointermove',e=>{ if(e.pointerId===dedo) gira(e); });
    for(const t of ['pointerup','pointercancel','lostpointercapture']) tim.addEventListener(t,e=>{ if(e.pointerId===dedo){ dedo=null; mm.g=0; pintaTimon(); } });
    const fr=q('.freno'); fr.addEventListener('pointerdown',e=>{ e.preventDefault(); try{fr.setPointerCapture(e.pointerId);}catch{} mm.freno=1; fr.classList.add('usa'); }); for(const t of ['pointerup','pointercancel','lostpointercapture']) fr.addEventListener(t,()=>{ mm.freno=0; fr.classList.remove('usa'); });
    q('.item').addEventListener('pointerdown',e=>{ e.preventDefault(); usarItem(); });
    q('.salir').addEventListener('click',e=>{ e.stopPropagation(); oculto=est.ronda; ultimoInfo=''; pintarCel(); });
    /* también con teclado, por si alguien juega en un computador */
    const TE={ArrowLeft:-1,a:-1,ArrowRight:1,d:1}; addEventListener('keydown',e=>{ if(v.hidden) return; if(TE[e.key]) mm.g=TE[e.key]; else if(e.key==='ArrowDown'||e.key==='s') mm.freno=1; else if(e.key===' '&&!e.repeat) usarItem(); else return; e.preventDefault(); pintaTimon(); });
    addEventListener('keyup',e=>{ if(TE[e.key]&&mm.g===TE[e.key]) mm.g=0; if(e.key==='ArrowDown'||e.key==='s') mm.freno=0; if(!v.hidden) pintaTimon(); });
    mm={g:0,freno:0};
  }
  if(!mundoCel&&!fallo3D) cargar3D().then(()=>{ if(!mundoCel) mundoCel=crearMundo(v.querySelector('.c3'),false); }).catch(()=>{ fallo3D=true; });
}
function pintaTimon(){ const b=v.querySelectorAll('.timon b'); b[0].classList.toggle('usa',mm.g<0); b[1].classList.toggle('usa',mm.g>0); }
const vibra=n=>{ try{navigator.vibrate?.(n);}catch{} };
function empezarMio(){
  mio?.rivales.forEach(r=>r.v3?.quitar()); mio?.v3?.quitar();
  const i=est.autos.findIndex(a=>a.id===yo);
  mio={ronda:est.ronda,i,a:est.autos[i],c:Q.nuevo(i),rivales:est.autos.map((a,k)=>({a,k,...Q.parrilla(k),rel:0,v:0,fl:0,rec:null})).filter(r=>r.k!==i),n:est.autos.length,vueltas:est.vueltas,golpes:null,item:'',cargas:0,cajas:{},llego:0,balas:[],luz:-1,puesto:i+1,ult:performance.now(),mando:0,aviso:'',avisoH:0};
  mio.c.facil=facil; mm.g=0; mm.freno=0; pintaItem(); pintaTimon();
}
function decir(t,ms=1200){ mio.aviso=t; mio.avisoH=performance.now()+ms; }
function pintaItem(){ const b=v.querySelector('.item'); b.classList.toggle('hay',!!mio.item); b.innerHTML=mio.item?ICONO[mio.item]+(mio.cargas>1?`<small>×${mio.cargas}</small>`:`<small>¡YA!</small>`):'<small>caja ?</small>'; }
function usarItem(){
  if(!mio?.item||mio.llego||est.fase!=='corre'||mio.c.giro) return;
  const x=mio.item; if(x==='turbo') mio.c.turbo=2.4; else if(x==='escudo') mio.c.escudo=7; else red.publish(RAIZ+'fiesta/auto',JSON.stringify({id:yo,r:mio.ronda,x:1}),{qos:1});
  vibra(40); if(--mio.cargas<=0) mio.item=''; pintaItem();
}
function pasoMio(dt,t){
  const c=mio.c, lider=Math.max(c.s,...mio.rivales.map(r=>r.s));
  if(mio.llego){ Q.robot(c,{fase:1,nivel:.55},t,dt,0); return; }
  c.rebufo=mio.rivales.some(r=>r.s-c.s>6&&r.s-c.s<45&&Math.abs(r.l-c.l)<2.6)?1:0;
  Q.mover(c,mm,dt,lim((lider-c.s)/L*.3,0,.08));
  if(c.choque){ vibra(60); decir('💥',500); }
  for(const r of mio.rivales) if(!(r.fl&LLEGO)&&(r.rec||est.fase!=='corre')&&Q.tropiezo(c,r)) vibra(25);
  c.l=lim(c.l,-Q.LADO,Q.LADO);
  if(!mio.item){ const m=((c.s%L)+L)%L; Q.CAJAS.forEach((b,i)=>{ if(!mio.item&&Math.abs(b.s-m)<3&&Math.abs(b.l-c.l)<2.5&&!(mio.cajas[i]>performance.now()/1000)){ mio.cajas[i]=performance.now()/1000+5;
    /* los de adelante reciben más defensa y los de atrás más velocidad */
    const f=(mio.puesto-1)/Math.max(1,mio.n-1), x=Math.random(); mio.item=f<.34?(x<.45?'escudo':x<.8?'tiro':'turbo'):(x<.52?'turbo':x<.9?'tiro':'escudo'); if(mio.puesto===1&&mio.item==='tiro') mio.item='turbo'; mio.cargas=mio.item==='tiro'?2:1; vibra(30); pintaItem(); } }); }
  if(c.s>=mio.vueltas*L){ mio.llego=t-(c.s-mio.vueltas*L)/Math.max(10,c.v); vibra([80,60,200]); mio.item=''; pintaItem(); mandarMio(); }
}
function mandarMio(){
  const c=mio.c; mio.mando=performance.now();
  red.publish(RAIZ+'fiesta/auto',JSON.stringify({id:yo,r:mio.ronda,t:Math.round(horaTele()-est.salida),d:[Math.round(c.s*10),Math.round(c.l*10),Math.round((c.rel||0)*100),Math.round(c.v),(c.turbo?TURBO:0)|(c.escudo?ESCUDO:0)|(c.giro?GIRA:0)|(c.rebufo?REBUFO:0)],...(mio.llego?{f:Math.round(mio.llego*1000)}:{})}),{qos:0});
}
function cicloCel(){
  if(!v||v.hidden||!mio||!est) return;
  const ahora=performance.now(), dt=Math.min(.25,(ahora-mio.ult)/1000); mio.ult=ahora; if(dt<=0) return;
  const t=(horaTele()-est.salida)/1000, c=mio.c;
  for(const r of mio.rivales) if(r.rec){ const edad=lim(t-r.rec.t,0,.9); r.v=r.rec.v; r.s+=r.v*dt; r.s+=(r.rec.s+r.rec.v*edad-r.s)*Math.min(1,5*dt); r.l+=(r.rec.l-r.l)*Math.min(1,8*dt); r.rel+=(r.rec.rel-r.rel)*Math.min(1,8*dt); r.fl=r.rec.fl; }
  for(const b of mio.balas) b.s+=b.v*dt;
  const luz=t<-3?0:t<-2?1:t<-1?2:t<0?3:4;
  if(luz!==mio.luz){ mio.luz=luz; const x=v.querySelector('.luces'); x.hidden=t>1.2; [...x.children].forEach((i,k)=>i.className=k<luz?'r':''); x.classList.toggle('v',luz===4); if(luz) vibra(luz===4?150:40); if(luz===4&&t<2) decir('¡YA!'); mundoCel?.focos.forEach((f,k)=>f.material.color.set(luz===4?'#2bff77':k<luz?'#ff2b3d':'#2a2740')); }
  if(t>1.2) v.querySelector('.luces').hidden=true;
  if(t>=0){ const n=Math.ceil(dt/.02); for(let i=0;i<n;i++) pasoMio(dt/n,t-dt+dt*(i+1)/n); if(ahora-mio.mando>95) mandarMio(); }
  mio.puesto=mio.llego?1+mio.rivales.filter(r=>r.f&&r.f<mio.llego*1000).length:1+mio.rivales.filter(r=>r.fl&LLEGO||r.s>c.s).length;
}
let hudC=0;
function cuadroCel(){
  requestAnimationFrame(cuadroCel);
  if(!v||v.hidden||!mio) return;
  const antes=mio.ult; cicloCel(); const ahora=performance.now(), dt=Math.min(.25,(ahora-antes)/1000), t=ahora/1000, c=mio.c, W=mundoCel;
  if(W){
    if(!mio.v3) mio.v3=W.carro(mio.a);
    W.poner(mio.v3,c.s,c.l,(c.rel||0)*.8,(c.turbo?TURBO:0)|(c.escudo?ESCUDO:0)|(c.giro?GIRA:0),t); W.etiqueta(mio.v3,false);
    const alto=W.cam.aspect<1;
    const a=en(c.s-13.5,c.l*.8), b=en(c.s+20,c.l*.75), cam=W.cam, tiembla=c.golpe>.3?(Math.random()-.5)*.5:0;
    cam.position.set(a.x+tiembla,alto?7.4:6.1,a.z+tiembla); cam.lookAt(b.x,alto?-.5:1.4,b.z);
    const fov=(alto?72:58)+c.v/VMAX*7+(c.turbo?9:0); cam.fov+=(fov-cam.fov)*Math.min(1,5*dt); cam.updateProjectionMatrix();
    for(const r of mio.rivales){ if(!r.v3) r.v3=W.carro(r.a); const ver=Math.abs(r.s-c.s)<420||Math.abs(Math.abs(r.s-c.s)-L)<420; r.v3.g.visible=ver; if(ver){ W.poner(r.v3,r.s,r.l,r.rel,r.fl,t); W.etiqueta(r.v3,r.s-c.s>-6&&r.s-c.s<160,.8); } }
    W.balas.forEach((x,i)=>{ const q=mio.balas[i]; x.visible=!!q; if(q){ const p=en(q.s,q.l); x.position.set(p.x,1.3,p.z); } });
    W.cajas(t,mio.cajas); W.dibujar(dt);
  }
  if(ahora-hudC>90){ hudC=ahora; const q=x=>v.querySelector(x), pon=(x,h)=>{ const e=q(x); if(e.h!==h){ e.h=h; e.innerHTML=h; } };
    pon('.lugar',mio.puesto+'º<small> de '+mio.n+'</small>'); pon('.datos',`Vuelta ${lim(Math.floor(c.s/L)+1,1,mio.vueltas)} de ${mio.vueltas}<br>${Math.round(c.v*4)} km/h${c.rebufo?' 💨':''}`);
    const falta=(est.salida-horaTele())/1000;
    pon('.aviso',mio.llego?`🏁 ¡Llegaste ${mio.puesto}º!<br><small style="font-size:.6em">${seg(mio.llego)}</small>`:falta>0?(falta>3?'¡Prepárate!':Math.ceil(falta)):ahora<mio.avisoH?mio.aviso:c.giro?'💫':!W&&!fallo3D?'Cargando la pista…':fallo3D?'👀 Mira la tele':'');
    q('.velo2').className='velo2 '+(c.giro?'g':c.turbo?'t':c.rebufo?'w':''); }
}
let facil=(()=>{try{return localStorage.getItem('gm-facil')==='1'}catch{return false}})();
if(SOLO||!ES_TELEVISOR()&&!/^#control/.test(location.hash)){
  requestAnimationFrame(cuadroCel);
  setInterval(()=>{
    const ya=enCarrera();
    if(est?.juego==='carrera'&&yo) abrirVolante();   // se va cargando mientras explican las reglas
    if(!v) return;
    if(ya&&(!mio||mio.ronda!==est.ronda)) empezarMio();
    if(v.hidden===!!ya) v.hidden=!ya;
    if(ya&&performance.now()-mio.ult>150) cicloCel();   // si el celular frena los cuadros, igual sigue avisando
  },60);
  /* pantalla completa y acostada: los navegadores solo lo permiten al tocar un botón */
  document.addEventListener('click',e=>{
    const f=e.target.closest('[data-facil]'); if(f){ facil=!facil; try{localStorage.setItem('gm-facil',facil?'1':'0');}catch{} if(mio) mio.c.facil=facil; ultimoInfo=''; return pintarCel(); }
    if(e.target.closest('[data-volver]')){ oculto=0; return; }
    if(!e.target.closest('[data-voto="listo"]')) return;
    const d=document.documentElement; d.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});
  });
}

/* ================= ficha del juego ================= */
const cajita=h=>`<div class="caja">${h}</div>`;
window.EXTRA.carrera={t:'🏎️ Circuito de velocidad',
  nueva(){ limpiarTv(); Object.assign(S,{real:'',fase:'listo',texto:'',autos:[],listos:[],res:[],auto:0,salida:0,vueltas:S.vueltas||3,robots:S.robots!==false,cam:'auto'}); },
  fin(){},
  vivo(id){ if(jugadores[id]) vivos[id]=Date.now(); },
  accion(a,x){
    if(a==='empezar'&&(S.fase==='listo'||S.fase==='fin')){ const l=conectados(); if(!l.length){ avisoTele('Entren con su celular para correr.'); return false; } arrancar(l); }
    else if(a==='vueltas'&&['2','3','5'].includes(String(x))&&S.fase!=='corre'&&S.fase!=='salida') S.vueltas=Number(x);
    else if(a==='robots'&&S.fase!=='corre'&&S.fase!=='salida') S.robots=!S.robots;
    else if(a==='cam'&&(PLANOS[x]||String(x).startsWith('a:'))){ S.cam=x; if(tv) tv.plano.hasta=0; }
    else if(a==='terminar'&&S.fase==='corre'){ terminar(); return false; }
    else return false;
  },
  recibir(d){
    if(d.t!=='voto'||d.v!=='listo'||!jugadores[d.id]||!['listo','fin'].includes(S.fase)) return false;
    vivos[d.id]=Date.now(); if(!S.en.includes(d.id)) S.en.push(d.id);
    if(!S.listos.includes(d.id)){ S.listos.push(d.id); pitar(660,.12); }
    if(conectados().every(id=>S.listos.includes(id))) S.auto=Date.now()+4000;
  },
  /* avisos rápidos de cada celular */
  deCelular(d){
    if(!tv||d.r!==S.ronda||!['corre','fin'].includes(S.fase)&&!(S.fase==='salida'&&Date.now()>S.salida-600)) return;
    const a=tv.autos.find(x=>x.id===d.id&&!x.bot); if(!a) return; vivos[a.id]=Date.now();
    if(d.x){ const t=Date.now(); if(!a.llego&&t-(a.tiro||0)>250){ a.tiro=t; disparar(a); } return; }
    const n=d.d; if(!Array.isArray(n)||n.length!==5||!n.every(Number.isFinite)) return;
    const t=(Date.now()-S.salida)/1000, s=Math.min(n[0]/10,(t+1.5)*VMAX*1.55);
    a.rec={s,l:lim(n[1]/10,-Q.LADO,Q.LADO),rel:lim(n[2]/100,-1,1),v:lim(n[3],0,140),h:Date.now(),t:Math.abs(t-d.t/1000)<2?d.t/1000:t-.06}; a.fl=n[4]&31|(a.llego?LLEGO:0);
    if(!a.llego&&Number.isFinite(d.f)&&s>=S.vueltas*L-5&&d.f>S.vueltas*L/(VMAX*1.55)*1000) a.llego=Math.min(d.f/1000,t+1);
  },
  /* la tele cuenta dónde van los demás */
  deTele(d){
    if(!mio||d.r!==mio.ronda||!Array.isArray(d.c)) return;
    const h=Date.now(), ya=(horaTele()-est.salida)/1000, te=Math.abs(ya-d.t/1000)<2?d.t/1000:ya-.12; for(const r of mio.rivales){ const n=d.c[r.k]; if(n){ r.rec={s:n[0]/10,l:n[1]/10,rel:n[2]/100,v:n[3],fl:n[4],h,t:te}; r.f=n[6]; } }
    const yoN=d.c[mio.i]; if(!yoN) return;
    if(mio.golpes===null){ mio.golpes=yoN[5]; if(yoN[0]/10>mio.c.s+60){ mio.c.s=yoN[0]/10; mio.c.l=yoN[1]/10; } if(yoN[6]) mio.llego=yoN[6]/1000; }   // si recargó la página, sigue donde iba
    else if(yoN[5]>mio.golpes){ mio.golpes=yoN[5]; if(mio.c.escudo){ mio.c.escudo=0; decir('🛡️ ¡Te salvaste!'); } else if(!mio.llego){ mio.c.giro=1.3; vibra([120,60,120]); } }
    mio.balas=(d.b||[]).map(b=>({s:b[0]/10,l:b[1]/10,v:b[2]}));
  },
  tele(){
    mostrarTv();
    if(S.fase==='listo') return `<div class="panel"><div class="preg" style="font-size:min(8vh,5vw)">🏎️ Circuito de velocidad</div><div class="turno" style="font-size:4vh">${S.vueltas} vueltas · toquen ¡Listo! en el celular</div><div class="fila">${S.en.filter(id=>jugadores[id]).map(id=>`<span class="chapa ${S.listos.includes(id)?'ya':''}">${S.listos.includes(id)?'✔ ':''}${cara(id)}${esc(nombre(id))}</span>`).join('')||'<span class="chapa">Escaneen el código para entrar</span>'}</div>${S.auto?'<div class="turno">🚦 ¡Ya casi arrancamos!</div>':''}</div>`;
    if(S.fase!=='fin') return '';
    return `<div class="panel podio ${S.res.length>8?'muchos':''}"><div class="turno">🏁 Resultados</div><div class="puestos">${S.res.map((r,i)=>`<div style="border-left:1vh solid ${r.color}"><span>${['🥇','🥈','🥉'][i]||(i+1)+'º'}</span>${r.bot?'🤖':cara(r.id)}<span class="nom">${esc(r.n)}</span><b>${r.t?seg(r.t):'No llegó'}${!r.bot&&r.t?' · +'+([5,3,2][i]||1):''}</b></div>`).join('')}</div>${S.auto?'<div class="turno">🚦 ¡Otra carrera!</div>':''}</div>`;
  },
  mando(s,b){
    if(s.fase==='salida') return '<p class="nota">🚦 Arrancando…</p>';
    if(s.fase==='corre') return '<h3>¿Qué mostramos en la tele?</h3><div class="fila">'+Object.entries(PLANOS).map(([k,t])=>b('cam',k,t,s.cam===k?'activo':'')).join('')+'</div><h3>Seguir a</h3><div class="fila">'+(s.autos||[]).filter(a=>!a.bot).map(a=>b('cam','a:'+a.id,esc(a.nombre),s.cam==='a:'+a.id?'activo':'')).join('')+'</div><div class="fila">'+b('terminar','','🏁 Terminar ya','rojo')+'</div>';
    const si=(s.listos||[]).length;
    return '<div class="fila">'+b('empezar','',s.fase==='fin'?'🚦 Otra carrera':'🚦 Iniciar carrera','oro grande')+'</div><p class="nota">'+(si?`Listos: ${si}. `:'')+'Arranca sola cuando todos tocan ¡Listo!</p><div class="fila">'+[2,3,5].map(n=>b('vueltas',n,n+' vueltas',s.vueltas===n?'activo':'')).join('')+b('robots','',s.robots?'🤖 Con robots':'🤖 Sin robots',s.robots?'activo':'')+'</div>';
  },
  cel(s){
    const a=(s.autos||[]).find(x=>x.id===yo), ayuda=`<button data-facil="1" class="${facil?'activo':''}">${facil?'✅':'⬜'} Ayuda para principiantes</button><span class="nota">Para niños o para quien nunca ha jugado: frena solo y choca menos.</span>`;
    if(s.fase==='salida'||s.fase==='corre') return a?(oculto===s.ronda?cajita('<button class="grande oro" data-volver="1">🏎️ Volver a la carrera</button>'):cajita('🏎️ ¡A correr!')):cajita('<div class="preg">📺 Mira la carrera en la tele</div>Entras en la próxima.');
    const listo=(s.listos||[]).includes(yo), i=(s.res||[]).findIndex(r=>r.id===yo);
    return cajita((s.fase==='fin'&&i>=0?`<div class="preg">${['🥇','🥈','🥉'][i]||'🏁'} Llegaste ${i+1}º</div>`:'<div class="preg">🏎️ Circuito de velocidad</div>')+(listo?'<b>✅ Listo. Esperando a los demás…</b>':`<button class="grande verde" data-voto="listo">${s.fase==='fin'?'🔁 ¡Otra carrera!':'✅ ¡Listo!'}</button>`)+'<span class="nota">Acuesta el celular. Con la izquierda giras; con la derecha frenas y usas los premios. El carro acelera solo.</span>')+cajita(ayuda);
  },
  _facil:()=>facil,
  /* un solo jugador: las cuentas de la tele corren aquí mismo, sin dibujar otra pista */
  _solo(){ caja=Object.assign(document.createElement('div'),{innerHTML:'<div class="luces"><i></i><i></i><i></i></div><div class="rotulo"></div>'}); fetch('audio/carrera-voz.json?v=21').then(r=>r.json()).then(j=>vozIdx=j).catch(()=>{}); activa=true; ult=performance.now(); requestAnimationFrame(cuadroTv); },
  _tv:()=>tv, _mm:()=>mm, _mio:()=>mio, _mundo:()=>mundo||mundoCel, _paso:n=>{ for(let i=0;i<n;i++){ pasoTv(.02); } }
};
})();
