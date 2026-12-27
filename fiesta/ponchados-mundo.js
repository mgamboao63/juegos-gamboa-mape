/* Ponchados: lo que se ve. Cancha, público, pelotas y muñecos con esqueleto (igual en la tele y en el celular; el celular lleva menos adornos). */
(function(){
const C=window.CANCHA, {lim,giro}=C, V='?v=1';
const PERS={rojo:'Nico',coletas:'Rosita',panda:'Panda',conejita:'Conejita',aj:'Teo',claire:'Clara',ch09:'Pipe',ch46:'Cielo',ch14:'Ratón',ch03:'Kiara',abuela:'Abuela',ch39:'Abuelo'};
const EQ=[{n:'Rojos',c:'#e3182d',i:'🔴'},{n:'Azules',c:'#1c62e8',i:'🔵'}];
const pide=s=>new Promise((ok,mal)=>{ const e=document.createElement('script'); e.src=s; e.onload=ok; e.onerror=()=>{ e.remove(); mal(new Error('sin 3D')); }; document.head.appendChild(e); });
let base=null; const cargarBase=()=>base=base||(async()=>{ if(!window.THREE) await pide('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'); if(!THREE.GLTFLoader) await pide('lib/GLTFLoader.js'+V); if(!THREE.SkeletonUtils) await pide('lib/SkeletonUtils.js'+V); return leer('mov'); })().catch(e=>{ base=null; throw e; });
const leidos={}, leer=n=>leidos[n]||(leidos[n]=new Promise((ok,mal)=>new THREE.GLTFLoader().load('ponchados/'+n+'.glb'+(n==='mov'?'?v=2':V),ok,0,e=>{ delete leidos[n]; mal(e); })));
const col=c=>new THREE.Color(c).convertSRGBToLinear();
function tex(w,h,pinta,rep){ const c=document.createElement('canvas'); c.width=w; c.height=h; pinta(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; if(rep) t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; }

/* los movimientos se grabaron en otro esqueleto: se pasan a las proporciones de cada muñeco y se parten en piernas y torso */
const PIERNAS=/^(Hips|(Left|Right)(UpLeg|Leg|Foot|ToeBase))$/, listos={};
function adapta(mov,g,nombre){
  if(listos[nombre]) return listos[nombre];
  const h={},r={}; mov.scene.traverse(o=>{if(o.isBone)r[o.name]=o;}); g.scene.traverse(o=>{if(o.isBone)h[o.name]=o;});
  const k=h.Hips.position.y/r.Hips.position.y, q=new THREE.Quaternion(), v=new THREE.Vector3(), sal={}, enSitio=['correr','trote','voltereta','caida'];
  for(const c of mov.animations){ const ab=[], ar=[];
    for(const t of c.tracks){ const [n,p]=t.name.split('.'); if(!h[n]) continue; const w=t.values.slice(); let nt=null;
      if(p==='quaternion'){ const a=h[n].quaternion.clone().multiply(r[n].quaternion.clone().invert()); for(let i=0;i<w.length;i+=4) q.fromArray(w,i).premultiply(a).toArray(w,i); nt=new THREE.QuaternionKeyframeTrack(t.name,t.times,w); }
      else if(p==='position'&&n==='Hips'){ const m=w.length-3; for(let i=0;i<w.length;i+=3){ v.fromArray(w,i).sub(r[n].position).multiplyScalar(k).add(h[n].position).toArray(w,i); }
        if(enSitio.includes(c.name)) for(let i=0,x0=w[0],z0=w[2],dx=w[m]-x0,dz=w[m+2]-z0;i<w.length;i+=3){ const f=i/m; w[i]+=h[n].position.x-x0-dx*f; w[i+2]+=h[n].position.z-z0-dz*f; }
        else if(c.name.startsWith('lanzar')) for(let i=0;i<w.length;i+=3){ w[i]=h[n].position.x+(w[i]-w[0])*.35; if(i) w[i+2]=w[2]+(w[i+2]-w[2])*.35; }
        else if(c.name==='salto') for(let i=0;i<w.length;i+=3) h[n].position.toArray(w,i);
        nt=new THREE.VectorKeyframeTrack(t.name,t.times,w); }
      if(nt) (PIERNAS.test(n)?ab:ar).push(nt); }
    sal[c.name]={b:new THREE.AnimationClip(c.name+'_b',c.duration,ab),a:new THREE.AnimationClip(c.name+'_a',c.duration,ar),d:c.duration}; }
  return listos[nombre]=sal;
}
const ARMA={lanzar1:.2,lanzar2:.39}, SUELTA={lanzar1:.5,lanzar2:.68}, RETRASO=.2;   // brazo atrás, momento en que sale la pelota y cuánto tarda desde que se suelta el botón

function crear(lienzo,lujo){
  const T=THREE, r=new T.WebGLRenderer({canvas:lienzo,antialias:true,powerPreference:'high-performance'}); r.outputEncoding=T.sRGBEncoding;
  if(lujo){ r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap; }
  let finura=Math.min(devicePixelRatio||1,lujo?1.5:1.75), lento=0;
  const e=new T.Scene(), cam=new T.PerspectiveCamera(50,1,.1,140); e.background=tex(8,256,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#1b1550'); g.addColorStop(.42,'#4a35a8'); g.addColorStop(.56,'#8a5bd6'); g.addColorStop(1,'#2a2068'); c.fillStyle=g; c.fillRect(0,0,w,h); }); e.fog=new T.Fog('#5a41b8',30,95);
  e.add(new T.HemisphereLight(col('#ffffff'),col('#a98f78'),lujo?.72:.86)); const sol=new T.DirectionalLight(col('#fff4dc'),lujo?.95:.8); sol.position.set(-5,16,8); e.add(sol);
  if(lujo){ sol.castShadow=true; sol.shadow.mapSize.set(2048,2048); const s=sol.shadow.camera; s.left=-15; s.right=15; s.top=12; s.bottom=-12; s.near=2; s.far=40; sol.shadow.bias=-.0006; sol.shadow.normalBias=.03; }
  const lam=o=>new T.MeshLambertMaterial(o);
  let sala=null, publico=[], tam=null;
  function armar(M){
    if(tam&&tam.X===M.X&&tam.Z===M.Z) return; tam=M; if(sala){ e.remove(sala); sala.traverse(o=>{ o.geometry?.dispose(); if(o.material){ o.material.map?.dispose(); o.material.dispose(); } }); } sala=new T.Group(); e.add(sala); publico=[];
    const AX=M.X+2.7, AZ=M.Z+2.2, W=1536, H=Math.round(W*AZ/AX), px=x=>(x+AX)/(2*AX)*W, pz=z=>(z+AZ)/(2*AZ)*H, u=W/(2*AX);
    const piso=tex(W,H,c=>{
      const an=u*.17; for(let y=0,f=0;y<H;y+=an,f++) for(let x=-(f%3)*u*.5;x<W;x+=u*1.6){ const k=Math.random()*14-7; c.fillStyle=`rgb(${214+k},${162+k},${103+k})`; c.fillRect(x,y,u*1.6,an); c.fillStyle='#7a4a1c30'; c.fillRect(x,y,1.5,an); c.fillRect(x,y,u*1.6,1.2); }
      c.fillStyle='#2b2470'; c.beginPath(); c.rect(0,0,W,H); c.rect(px(-M.X-.35),pz(-M.Z-.35),(M.X+.35)*2*u,(M.Z+.35)*2*u); c.fill('evenodd');
      c.globalAlpha=.8; c.fillStyle='#f0705a'; c.fillRect(px(-M.X),pz(-M.Z),M.X*u,M.Z*2*u); c.fillStyle='#4f97f2'; c.fillRect(px(0),pz(-M.Z),M.X*u,M.Z*2*u); c.globalAlpha=1;
      c.strokeStyle='#fff'; c.lineWidth=u*.09; c.strokeRect(px(-M.X),pz(-M.Z),M.X*2*u,M.Z*2*u); c.beginPath(); c.moveTo(px(0),pz(-M.Z)); c.lineTo(px(0),pz(M.Z)); c.stroke(); c.lineWidth=u*.05; for(const s of [-1,1]){ c.beginPath(); c.moveTo(px(s*M.X*.62),pz(-M.Z)); c.lineTo(px(s*M.X*.62),pz(M.Z)); c.stroke(); }
      c.fillStyle='#f4efe2'; c.beginPath(); c.arc(px(0),pz(0),u*1.35,0,7); c.fill(); c.strokeStyle='#2b2470'; c.lineWidth=u*.08; c.stroke(); c.fillStyle='#2b2470'; c.textAlign='center'; c.textBaseline='middle'; c.font=`800 ${u*.95}px "Baloo 2",sans-serif`; c.fillText('G·M',px(0),pz(.05)); });
    const p=new T.Mesh(new T.PlaneGeometry(AX*2,AZ*2),lam({map:piso})); p.rotation.x=-Math.PI/2; p.receiveShadow=lujo; sala.add(p);
    const fuera=new T.Mesh(new T.PlaneGeometry(120,120),lam({color:col('#1a1440')})); fuera.rotation.x=-Math.PI/2; fuera.position.y=-.02; sala.add(fuera);
    /* vallas con letreros */
    const letras=tex(1024,64,c=>{ [['#1d3fae','GAMBOA-MAPE'],['#c02a4c','PONCHADOS'],['#0f7a4c','JUEGOS EN FAMILIA'],['#d98a00','¡VAMOS EQUIPO!']].forEach(([k,t],i)=>{ c.fillStyle=k; c.fillRect(i*256,0,256,64); c.fillStyle='#fff'; c.font='800 27px "Baloo 2",sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,i*256+128,35); }); },true);
    const valla=(l,x,z,a)=>{ const m=letras.clone(); m.needsUpdate=true; m.repeat.set(Math.max(1,Math.round(l/8*2)/2),1); const b=new T.Mesh(new T.BoxGeometry(l,.8,.12),lam({map:m})); b.position.set(x,.4,z); b.rotation.y=a; sala.add(b); };
    valla(AX*2,0,-AZ,0); valla(AZ*2,-AX,0,Math.PI/2); valla(AZ*2,AX,0,-Math.PI/2); if(!lujo) valla(AX*2,0,AZ,Math.PI);
    /* malla de los fondos */
    const red=tex(64,64,c=>{ c.clearRect(0,0,64,64); c.strokeStyle='#ffffff66'; c.lineWidth=3; c.strokeRect(0,0,64,64); },true); red.repeat.set(AZ*4,8);
    for(const s of [-1,1]){ const m=new T.Mesh(new T.PlaneGeometry(AZ*2,3.2),new T.MeshBasicMaterial({map:red,transparent:true,opacity:.3,depthWrite:false})); m.position.set(s*AX,2.3,0); m.rotation.y=-s*Math.PI/2; sala.add(m); }
    gradas(sala,AX,AZ);
    /* reflectores */
    for(const s of [-1,1]) for(const w of lujo?[-1]:[-1,1]){ const f=new T.Mesh(new T.BoxGeometry(3,.9,.3),new T.MeshBasicMaterial({color:'#fffbe8'})); f.position.set(s*AX*.6,9,w*(AZ+5.5)); f.lookAt(0,0,0); f.material.fog=false; sala.add(f); }
  }
  /* graderías con público que salta */
  function gradas(sala,AX,AZ){
    const gr=lam({color:col('#4b3fa0')}), G=[[0,-AZ,0,AX*2+4],[-AX,0,Math.PI/2,AZ*2+3],[AX,0,-Math.PI/2,AZ*2+3]], cu=new T.LatheGeometry([[.0,-.31],[.24,-.31],[.25,-.12],[.22,.1],[.13,.27],[0,.33]].map(p=>new T.Vector2(...p)),9), ca=new T.SphereGeometry(.19,9,7), piel=['#f2c9a0','#d9a273','#a86f45','#7a4a2c','#ffdcc0'], ropa=['#ff5d73','#ffd86b','#4fc3ff','#7ee081','#ff9f43','#c792ff','#ffffff'], sit=[[],[],[]], o=new T.Object3D();
    for(const [x,z,a,l] of G) for(let f=0;f<5;f++){ const d=1.1+f*.95, y=.55+f*.6, b=new T.Mesh(new T.BoxGeometry(l,.6+f*.6,.95),gr); b.position.set(x-Math.sin(a)*d,(.6+f*.6)/2-.05,z-Math.cos(a)*d); b.rotation.y=a; sala.add(b);
      for(let q=-l/2+.4;q<l/2-.3;q+=lujo?.72:1.05) if(Math.random()<.86) sit[Math.floor(Math.random()*3)].push([x-Math.sin(a)*d+Math.cos(a)*q,y,z-Math.cos(a)*d-Math.sin(a)*q]); }
    for(const l of sit){ const g=new T.Group(), c1=new T.InstancedMesh(cu,lam({}),l.length), c2=new T.InstancedMesh(ca,lam({}),l.length); l.forEach(([x,y,z],i)=>{ o.position.set(x,y+.31,z); o.updateMatrix(); c1.setMatrixAt(i,o.matrix); c1.setColorAt(i,col(ropa[Math.floor(Math.random()*7)])); o.position.y=y+.77; o.updateMatrix(); c2.setMatrixAt(i,o.matrix); c2.setColorAt(i,col(piel[Math.floor(Math.random()*5)])); }); c1.frustumCulled=c2.frustumCulled=false; g.add(c1,c2); sala.add(g); publico.push(g); }
  }
  /* ---------- pelotas ---------- */
  const cuero=tex(256,128,c=>{ c.fillStyle='#ffd23f'; c.fillRect(0,0,256,128); c.fillStyle='#ff5a36'; for(let i=0;i<4;i++) c.fillRect(i*64,0,32,128); c.fillStyle='#fff'; for(let i=0;i<8;i++) c.fillRect(i*32-2,0,4,128); c.fillRect(0,60,256,7); });
  const sombraT=tex(64,64,c=>{ const g=c.createRadialGradient(32,32,2,32,32,31); g.addColorStop(0,'#000000a0'); g.addColorStop(1,'#00000000'); c.fillStyle=g; c.fillRect(0,0,64,64); });
  const sombra=(s,o=.8)=>{ const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:sombraT,transparent:true,opacity:o,depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.y=.012; m.renderOrder=1; return m; };
  const bolas=Array.from({length:13},()=>{ const g=new T.Mesh(new T.SphereGeometry(C.PELOTA,20,14),lam({map:cuero,emissive:col('#50200a'),emissiveIntensity:.5})); g.castShadow=lujo; g.visible=false; const s=sombra(.5,.9), n=9, geo=new T.BufferGeometry(); s.visible=false; geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*6),3)); geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*6),3)); const id=[]; for(let i=0;i<n-1;i++){ const b=i*2; id.push(b,b+1,b+2,b+1,b+3,b+2); } geo.setIndex(id);
    const est=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})); est.frustumCulled=false; est.visible=false; e.add(g,s,est); return {g,s,est,ras:[],off:new T.Vector3(),ant:new T.Vector3()}; });
  const v1=new T.Vector3(), v2=new T.Vector3(), v3=new T.Vector3(), q1=new T.Quaternion(), q2=new T.Quaternion(), Y=new T.Vector3(0,1,0);
  /* p = dónde está; viva = va lanzada (deja estela); eq = color de la estela */
  function ponBola(i,p,viva,eq,dt,grande=1){
    const b=bolas[i]; b.g.visible=b.s.visible=true; b.off.multiplyScalar(Math.exp(-16*dt)); v1.set(p.x,p.y,p.z).add(b.off); v2.copy(v1).sub(b.ant); const d=v2.length();
    if(d>.001&&d<3){ v2.cross(Y).normalize().negate(); q1.setFromAxisAngle(v2,d/C.PELOTA*.7); b.g.quaternion.premultiply(q1); }
    b.ant.copy(v1); b.g.position.copy(v1); b.g.scale.setScalar(grande); b.s.position.set(v1.x,.013+i*.0005,v1.z); b.s.material.opacity=lim(.95-v1.y*.28,.15,.95); b.s.scale.setScalar(1+v1.y*.25);
    if(viva) b.ras.unshift(v1.clone()); else b.ras.length=Math.max(0,b.ras.length-1); if(b.ras.length>9) b.ras.length=9;
    b.est.visible=b.ras.length>2; if(b.est.visible){ const P=b.est.geometry.attributes.position, K=b.est.geometry.attributes.color, c=col(EQ[eq]?.c||'#ffffff'); for(let k=0;k<9;k++){ const a=b.ras[Math.min(k,b.ras.length-1)], z=b.ras[Math.min(k+1,b.ras.length-1)]; v2.copy(a).sub(z).cross(v3.copy(cam.position).sub(a)).normalize().multiplyScalar(C.PELOTA*.9*(1-k/9)); const f=k<b.ras.length?.75*(1-k/8.5):0; P.setXYZ(k*2,a.x+v2.x,a.y+v2.y,a.z+v2.z); P.setXYZ(k*2+1,a.x-v2.x,a.y-v2.y,a.z-v2.z); for(const w of [0,1]) K.setXYZ(k*2+w,(c.r+.25)*f,(c.g+.2)*f,(c.b+.15)*f); } P.needsUpdate=K.needsUpdate=true; }
  }
  const saltoBola=(i,p)=>{ const b=bolas[i]; if(!b.g.visible) return; b.off.copy(b.ant).sub(v1.set(p.x,p.y,p.z)); if(b.off.length()>4) b.off.set(0,0,0); };   // cambia de estado sin brincos
  const quitaBola=i=>{ const b=bolas[i]; b.g.visible=b.s.visible=b.est.visible=false; b.ras.length=0; b.off.set(0,0,0); };
  /* ---------- chispas y polvo ---------- */
  const NP=140, pg=new T.BufferGeometry(), pp=new Float32Array(NP*3).fill(-9), pc=new Float32Array(NP*3), pv=Array.from({length:NP},()=>({v:new T.Vector3(),t:0})); pg.setAttribute('position',new T.BufferAttribute(pp,3)); pg.setAttribute('color',new T.BufferAttribute(pc,3));
  const punt=new T.Points(pg,new T.PointsMaterial({size:.17,vertexColors:true,transparent:true,map:tex(32,32,c=>{ c.fillStyle='#fff'; c.beginPath(); for(let i=0;i<10;i++){ const a=i*Math.PI/5, R=i%2?6:15; c.lineTo(16+Math.sin(a)*R,16-Math.cos(a)*R); } c.fill(); }),depthWrite:false,alphaTest:.3})); punt.frustumCulled=false; e.add(punt); let np=0;
  function chispas(p,c,n=16,f=4){ const k=[col(c),col('#ffffff'),col('#ffe27a')]; for(let i=0;i<n;i++){ const j=np=(np+1)%NP, a=Math.random()*7, b=Math.random()*1.4-.3; pv[j].v.set(Math.cos(a)*Math.cos(b),Math.sin(b)+.35,Math.sin(a)*Math.cos(b)).multiplyScalar(f*(.5+Math.random())); pv[j].t=.5+Math.random()*.4; pp.set([p.x,p.y,p.z],j*3); const q=k[i%3]; pc.set([q.r,q.g,q.b],j*3); } pg.attributes.color.needsUpdate=true; }
  /* papelitos de la celebración */
  const NC=160, conf=new T.InstancedMesh(new T.PlaneGeometry(.12,.2),new T.MeshBasicMaterial({side:T.DoubleSide}),NC), cd=Array.from({length:NC},()=>({x:0,y:-1,z:0,f:Math.random()*7})), od=new T.Object3D(); for(let i=0;i<NC;i++) conf.setColorAt(i,col(['#ff5d73','#ffd86b','#4fc3ff','#7ee081','#c792ff'][i%5])); conf.visible=false; conf.frustumCulled=false; e.add(conf);
  function confeti(si,cx,dt,t){ conf.visible=si; if(!si) return; cd.forEach((c,i)=>{ c.y-=dt*(1+i%4*.3); if(c.y<0||Math.abs(c.x-cx)>12){ c.x=cx+(Math.random()-.5)*14; c.z=(Math.random()-.5)*11; c.y=c.y<0&&c.y>-.9?7+Math.random()*2:Math.random()*8; } od.position.set(c.x+Math.sin(t*2+c.f)*.3,c.y,c.z); od.rotation.set(t*3+c.f,t*2+c.f*2,0); od.updateMatrix(); conf.setMatrixAt(i,od.matrix); }); conf.instanceMatrix.needsUpdate=true; }
  /* ---------- puntería ---------- */
  const mira=new T.Group(), flecha=new T.Mesh(new T.PlaneGeometry(1,.34),new T.MeshBasicMaterial({map:tex(128,32,c=>{ for(let i=0;i<6;i++){ c.fillStyle=`rgba(255,255,255,${.35+i*.12})`; c.beginPath(); c.moveTo(i*21+3,3); c.lineTo(i*21+13,3); c.lineTo(i*21+21,16); c.lineTo(i*21+13,29); c.lineTo(i*21+3,29); c.lineTo(i*21+11,16); c.fill(); } }),transparent:true,depthWrite:false})), aro=new T.Mesh(new T.RingGeometry(.42,.56,28),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9,depthWrite:false})); flecha.rotation.x=aro.rotation.x=-Math.PI/2; flecha.renderOrder=aro.renderOrder=2; mira.add(flecha,aro); mira.visible=false; e.add(mira);
  function apunta(j,ang,d,p,enBlanco){ mira.visible=!!j; if(!j) return; flecha.position.set(j.x+Math.cos(ang)*(d/2+.2),.03,j.z+Math.sin(ang)*(d/2+.2)); flecha.scale.set(Math.max(.5,d-.6),1,1); flecha.rotation.set(-Math.PI/2,0,-ang); aro.position.set(j.x+Math.cos(ang)*d,.035,j.z+Math.sin(ang)*d); const c=col(enBlanco?'#ffe14d':'#ffffff').lerp(col('#ff3b2f'),p*.9); flecha.material.color.copy(c); aro.material.color.copy(c); flecha.visible=p>0; aro.scale.setScalar(1+(p>0?.12*Math.sin(performance.now()/70):0)); }
  const yoAro=new T.Mesh(new T.RingGeometry(.48,.56,30),new T.MeshBasicMaterial({color:'#7dff9a',transparent:true,opacity:.85,depthWrite:false})); yoAro.rotation.x=-Math.PI/2; yoAro.position.y=.03; yoAro.renderOrder=2; yoAro.visible=false; e.add(yoAro);

  /* ---------- muñecos ---------- */
  const marco=new T.Frustum(), bola3=new T.Sphere(), mvp=new T.Matrix4(), vivos=new Set(), aroG=new T.RingGeometry(.36,.45,26), aroM={}, tinte=a=>a.color||EQ[a.eq].c, aroDe=c=>aroM[c]=aroM[c]||new T.MeshBasicMaterial({color:col(c),transparent:true,opacity:.85,depthWrite:false});
  function muneco(a){
    const m={a,g:new T.Group(),listo:false,ang:C.cara(a.eq),cad:0,cola:{b:null,a:null},ev:null,evT:0,lean:0,leanV:0,ldir:0,guar:0,caido:0}, eti=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,fog:false})); m.g.add(m.s=sombra(1.15,.75)); const ar=m.aro=new T.Mesh(aroG,aroDe(tinte(a))); ar.rotation.x=-Math.PI/2; ar.position.y=.02; ar.renderOrder=1; m.g.add(ar); eti.renderOrder=5; m.g.add(eti); m.eti=eti; e.add(m.g); vivos.add(m);
    Promise.all([cargarBase(),leer(a.per).catch(()=>leer('aj'))]).then(([mov,g])=>{
      if(m.fin) return; const c=m.c=T.SkeletonUtils.clone(g.scene); m.h={}; m.mats=[];
      c.traverse(o=>{ if(o.isBone) m.h[o.name]=o; if(o.isMesh){ o.frustumCulled=false; o.castShadow=lujo; const peto=o.material.name==='Peto'; let k=o.material.clone(); if(!lujo){ const w=new T.MeshLambertMaterial({map:k.map,color:k.color,transparent:k.transparent,alphaTest:k.alphaTest,side:k.side,skinning:true}); k=w; } else { k.roughness=.85; k.metalness=0; } if(peto){ k.color=col(tinte(a)); k.side=T.DoubleSide; } m.mats.push(k); o.material=k; } });
      m.g.add(c); m.mx=new T.AnimationMixer(c); const clips=adapta(mov,g,a.per); m.d={}; m.ac={}; for(const n in clips){ m.d[n]=clips[n].d; for(const p of ['a','b']){ const x=m.ac[n+p]=m.mx.clipAction(clips[n][p]); x.enabled=true; x.setEffectiveWeight(0); x.play(); x.paused=true; } }
      m.pes={a:{quieto:1},b:{quieto:1}}; m.fase={}; m.alto=new T.Box3().setFromObject(c).max.y; m.listo=true; }).catch(()=>{});
    m.quitar=()=>{ m.fin=true; vivos.delete(m); e.remove(m.g); m.mats?.forEach(k=>k.dispose()); eti.material.map?.dispose(); eti.material.dispose(); };
    return m;
  }
  /* cartelito: nombre y corazones */
  function etiqueta(m,vidas,ver,escala=1,nota=null){
    m.eti.visible=ver&&m.listo; if(!m.eti.visible) return; const k=(nota||vidas)+'|'+m.a.nombre;
    if(m.etK!==k){ m.etK=k; m.eti.material.map?.dispose(); m.eti.material.map=tex(256,84,c=>{ c.font='800 34px "Baloo 2",sans-serif'; c.textAlign='center'; c.textBaseline='middle'; const n=[...m.a.nombre].slice(0,12).join(''), w=Math.min(250,c.measureText(n).width+30); c.fillStyle=tinte(m.a)+'e8'; c.beginPath(); c.moveTo(128-w/2+18,2); c.arcTo(128+w/2,2,128+w/2,44,18); c.arcTo(128+w/2,44,128-w/2,44,18); c.arcTo(128-w/2,44,128-w/2,2,18); c.arcTo(128-w/2,2,128+w/2,2,18); c.fill(); c.fillStyle='#fff'; c.fillText(n,128,25,240); c.font='27px sans-serif'; c.lineWidth=5; c.strokeStyle='#000a'; const h=vidas>5?'❤️×'+vidas:'❤️'.repeat(Math.max(0,vidas)); if(nota){ c.font='800 27px "Baloo 2",sans-serif'; c.strokeText(nota,128,65,250); c.fillText(nota,128,65,250); } else c.fillText(h,128,66); }); m.eti.material.needsUpdate=true; }
    const d=cam.position.distanceTo(m.g.position)*escala, s=lim(d*.135,.6,3.6)*(nota?1.45:1); m.eti.scale.set(s,s*.33,1); m.eti.position.set(0,(m.caido>.3?.7:m.alto)+s*.2+.08,0);
  }
  /* sucesos: lanza, golpe, cae, atrapa, celebra, triste */
  function suceso(m,n,x={}){
    if(!m.listo) return; if(n==='golpe'){ m.leanV+=lim(x.f/20,.3,1.2)*9; m.ldir=x.dir||0; }
    if(m.caido&&n!=='celebra'&&n!=='levanta') return;
    m.ev=n; m.evT=0; m.x=x; const inicio=c=>{ m.fase[c]=0; };
    if(n==='lanza'){ m.clip=x.fuerte?'lanzar2':'lanzar1'; m.fase[m.clip]=ARMA[m.clip]; } else if(n==='golpe'){ m.clip=x.f>16?'golpe1':'golpe2'; inicio(m.clip); } else if(n==='cae'){ m.clip='tumbado'; m.caido=.01; inicio('tumbado'); } else if(n==='celebra'){ m.clip=Math.random()<.5?'celebra1':'celebra2'; inicio(m.clip); m.caido=0; } else if(n==='triste'){ m.clip='triste'; inicio('triste'); m.caido=0; } else if(n==='levanta'){ m.ev=null; m.caido=0; }
  }
  const huesoA=(h,hijo,dir,peso)=>{ h.updateWorldMatrix(true,false); hijo.updateWorldMatrix(false,false); v1.setFromMatrixPosition(h.matrixWorld); v2.setFromMatrixPosition(hijo.matrixWorld).sub(v1).normalize(); q1.setFromUnitVectors(v2,dir); h.parent.getWorldQuaternion(q2); const inv=q2.clone().invert(); q1.premultiply(inv).multiply(q2); const f=h.quaternion.clone().premultiply(q1); h.quaternion.slerp(f,peso); };
  /* s = {x,z,ang,vx,vz,rueda,guardia,carga,fuera} */
  function mueve(m,s,dt){
    const alt=s.y||0, sue=(s.piso??alt)-alt; m.g.position.set(s.x,alt,s.z); if(!m.listo) return;
    /* en el celular, con mucha gente: no se dibuja a quien no se ve, y los lejanos se mueven a menos cuadros */
    if(!lujo){ const ve=s.mio||marco.intersectsSphere(bola3.set(v1.set(s.x,.9+alt,s.z),1.5)); m.c.visible=ve; m.debe=(m.debe||0)+dt; m.turno=(m.turno||Math.floor(Math.random()*6))+1; const cada=s.mio||vivos.size<15?1:!ve?6:v1.distanceTo(cam.position)>10?3:2; if(m.turno%cada) return; dt=Math.min(.12,m.debe); m.debe=0; } const v=Math.hypot(s.vx,s.vz), mov=Math.atan2(s.vz,s.vx); m.evT+=dt;
    m.ang+=giro(s.ang-m.ang)*Math.min(1,12*dt);
    let ab='quieto', ar=null, ra=1, rapB=1, soloArriba=false, cad=0, atras=1;
    if(s.rueda){ ab=ar='voltereta'; if(!m.rodando){ m.rodando=1; m.fase.voltereta=.06; m.ev=null; } rapB=(m.d.voltereta-.12)/C.RUEDA; cad=giro(mov-m.ang); }
    else{ m.rodando=0; if(v>.5){ ab=v>3.4?'correr':'trote'; let rel=giro(mov-m.ang); if(Math.abs(rel)>1.85){ rel=giro(rel+Math.PI); atras=-1; } cad=lim(rel,-1.35,1.35); rapB=atras*(ab==='correr'?lim(v/5.6,.6,1.15):lim(v/2.9,.45,1.25)); } }
    if(s.aire&&!m.caido){ ab=ar=s.cae?'caida':'salto'; cad=0; rapB=s.cae?1.3:0; if(!s.cae) m.fase.salto=.92; }
    if(m.caido){ ab=ar='tumbado'; m.caido+=dt; cad=0; }
    else if(m.ev&&!s.rueda){ const c=m.clip, f=m.fase[c]||0; if(m.ev==='lanza'){ ar=c; ra=(SUELTA[c]-ARMA[c])/RETRASO; if(f>SUELTA[c]+.12) ra=1.5; if(v<1) ab=c; if(f>=m.d[c]-.25) m.ev=null; } else if(m.ev==='golpe'){ ar=c; ra=1.25; if(v<1.4) ab=c; if(f>=m.d[c]-.2) m.ev=null; } else if(m.ev==='celebra'||m.ev==='triste'){ ar=ab=c; cad=0; if(m.x.t&&m.evT>m.x.t) m.ev=null; } }
    if(!ar&&s.carga){ const c=m.clip=s.carga>1?'lanzar2':'lanzar1'; ar=c; ra=0; if(m.ultCarga!==c) m.fase[c]=(m.fase[c]>0&&m.fase[c]<ARMA[c])?m.fase[c]:.02; m.fase[c]=Math.min(ARMA[c],(m.fase[c]||0)+dt*1.8); m.ultCarga=c; if(v<.6) ab=c; } else m.ultCarga=null;
    ar=ar||ab;
    /* avanza relojes: uno por movimiento, así piernas y torso no se descuadran */
    const usa=new Map(); usa.set(ab,rapB); if(ar!==ab||m.ev||s.carga) usa.set(ar,ra); if(s.rueda) usa.set('voltereta',rapB); if(m.caido) usa.set('tumbado',1.25);
    for(const [n,vel] of usa){ let f=(m.fase[n]||0)+vel*dt; const D=m.d[n], ciclo=['quieto','correr','trote','celebra1','celebra2','triste','caida'].includes(n); f=ciclo?((f%D)+D)%D:lim(f,0,D-.002); m.fase[n]=f; }
    const k=Math.min(1,dt*(s.rueda||s.aire||m.ev==='golpe'?20:m.ev==='lanza'||s.carga?18:9));
    for(const [p,obj] of [['b',ab],['a',ar]]){ const w=m.pes[p]; if(!(obj in w)) w[obj]=0; for(const n in w){ w[n]+=((n===obj?1:0)-w[n])*k; const A=m.ac[n+p]; if(n!==obj&&w[n]<.015){ delete w[n]; A.setEffectiveWeight(0); continue; } } let tot=0; for(const n in w) tot+=w[n]; for(const n in w){ const A=m.ac[n+p]; A.setEffectiveWeight(w[n]/tot); A.time=Math.min(m.fase[n]||0,m.d[n]-.001); } }
    m.mx.update(0);
    m.cad+=giro(cad-m.cad)*Math.min(1,(s.rueda?25:11)*dt); m.c.rotation.y=Math.PI/2-(m.ang+m.cad);
    /* torso hacia el rival aunque las piernas vayan de lado */
    const sp=m.h.Spine; if(!s.rueda&&!m.caido&&Math.abs(m.cad)>.03){ m.c.updateWorldMatrix(true,false); sp.parent.updateWorldMatrix(true,false); q1.setFromAxisAngle(Y,m.cad*.92); sp.parent.getWorldQuaternion(q2); const i=q2.clone().invert(); sp.quaternion.premultiply(q1.premultiply(i).multiply(q2)); }
    /* latigazo del golpe: el cuerpo cede hacia donde iba la pelota y vuelve */
    m.leanV+=(-120*m.lean-11*m.leanV)*Math.min(dt,.03); m.lean+=m.leanV*Math.min(dt,.03); if(Math.abs(m.lean)>.01){ v3.set(Math.sin(m.ldir),0,-Math.cos(m.ldir)); q1.setFromAxisAngle(v3,lim(m.lean,-.6,.8)); sp.parent.updateWorldMatrix(true,false); sp.parent.getWorldQuaternion(q2); const i=q2.clone().invert(); sp.quaternion.premultiply(q1.premultiply(i).multiply(q2)); }
    /* manos al frente para atrapar */
    m.guar+=((s.guardia&&!m.caido?1:0)-m.guar)*Math.min(1,16*dt); if(m.guar>.03){ for(const [L,z] of [['Right',1],['Left',-1]]){ const a=m.ang, d=new T.Vector3(Math.cos(a)-Math.sin(a)*z*.16,-.12,Math.sin(a)+Math.cos(a)*z*.16).normalize(); huesoA(m.h[L+'Arm'],m.h[L+'ForeArm'],d,m.guar); const d2=new T.Vector3(Math.cos(a)+Math.sin(a)*z*.18,.42,Math.sin(a)-Math.cos(a)*z*.18).normalize(); huesoA(m.h[L+'ForeArm'],m.h[L+'Hand'],d2,m.guar); } }
    const pa=s.inmune&&!m.caido&&Math.floor(performance.now()/90)%2===0; m.mats.forEach(q=>{ if(q.emissive) q.emissive.setScalar(pa?.17:0); });
    m.s.visible=!s.sinSuelo; m.aro.position.y=.02+sue; m.s.position.set(m.caido?-Math.cos(m.ang)*.5*Math.min(1,m.caido):0,.012+sue,m.caido?-Math.sin(m.ang)*.5*Math.min(1,m.caido):0); m.aro.visible=(!m.caido||!!s.ayuda)&&!s.sinSuelo; m.aro.scale.setScalar(m.caido?2.1+.35*Math.sin(performance.now()/160):1); m.s.material.opacity=lujo?.35:.75;
  }
  function manoDe(m,o=new T.Vector3()){
    if(!m.listo){ const p=m.g.position; return o.set(p.x,1,p.z); }
    const h=m.h.RightHand, f=m.h.RightForeArm; h.updateWorldMatrix(true,false); f.updateWorldMatrix(false,false); v1.setFromMatrixPosition(f.matrixWorld); o.setFromMatrixPosition(h.matrixWorld); v2.copy(o).sub(v1).normalize(); o.addScaledVector(v2,.13); o.y=Math.max(C.PELOTA,o.y);
    if(m.guar>.3){ const g=m.h.LeftHand; g.updateWorldMatrix(true,false); v1.setFromMatrixPosition(g.matrixWorld); o.lerp(v1,.5*m.guar); }
    return o;
  }
  let W=0,H=0,emocion=0;
  function dibujar(dt,t){
    const w=lienzo.clientWidth, h=lienzo.clientHeight; if(!w||!h) return; if(w!==W||h!==H){ W=w; H=h; r.setPixelRatio(finura); r.setSize(w,h,false); } cam.aspect=w/h; cam.updateProjectionMatrix();
    lento+=((dt>1/40?1:0)-lento)*.02; if(lento>.6&&finura>.7){ finura*=.85; lento=0; W=0; }
    emocion=Math.max(.12,emocion-dt*.45); publico.forEach((g,i)=>g.position.y=Math.abs(Math.sin(t*(5+i)+i*2))*.22*emocion);
    let u=false; for(let i=0;i<NP;i++){ const q=pv[i]; if(q.t<=0) continue; q.t-=dt; u=true; q.v.y-=9*dt; pp[i*3]+=q.v.x*dt; pp[i*3+1]+=q.v.y*dt; pp[i*3+2]+=q.v.z*dt; if(q.t<=0) pp[i*3+1]=-9; } if(u) pg.attributes.position.needsUpdate=true;
    r.render(e,cam); marco.setFromProjectionMatrix(mvp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  }
  return {e,cam,r,sol,tex,lam,gradas,limpiaPublico:()=>publico=[],nb:bolas.length,armar,ponBola,saltoBola,quitaBola,chispas,confeti,apunta,yoAro,muneco,etiqueta,suceso,mueve,manoDe,dibujar,animar:n=>emocion=Math.min(1.4,emocion+n),col,vivos};
}
window.MUNDOP={crear,cargarBase,leer,PERS,EQ,RETRASO,ARMA,SUELTA};
})();
