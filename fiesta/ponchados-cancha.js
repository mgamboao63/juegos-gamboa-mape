/* Ponchados: la cancha, cómo se mueve la gente, cómo vuela la pelota y cómo piensan los robots (sin dibujos, para probarlo aparte).
   Medidas en metros y segundos. x = a lo largo (la línea central es x=0), z = a lo ancho, y = altura.
   Equipo 0 (rojo) juega en x negativo y equipo 1 (azul) en x positivo. */
(function(G){
const lim=(x,a,b)=>x<a?a:x>b?b:x, giro=a=>Math.atan2(Math.sin(a),Math.cos(a)), azar=l=>l[Math.floor(Math.random()*l.length)];
const PELOTA=.14, GRAV=9.4, AIRE=.007, ALCANCE=.95;            // radio, gravedad, freno del aire y qué tan lejos se recoge
const VEL=5.3, VEL_CON=4.8, VEL_CARGA=3.1, RUEDA=.62, VEL_RUEDA=8.6, ESPERA_RUEDA=2.2, GUARDIA=.5, ESPERA_GUARDIA=1.1;
/* la cancha crece con la cantidad de gente */
const medidas=n=>({X:n>22?10:n>15?9.6:n>10?9.2:n>6?8:7, Z:n>22?8.4:n>15?7.4:n>10?6.4:n>6?5.2:4.3});
const pelotas=n=>lim(Math.ceil(n/2)+1,3,n>22?13:n>15?10:8);
const cara=eq=>eq?Math.PI:0;                                    // hacia dónde mira cada equipo (ángulo: 0 = +x)

/* reparte la gente al azar en dos equipos: iguales si son pares; si son impares, la diferencia es de uno */
function equipos(ids){
  const l=ids.slice(); for(let i=l.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; }
  const mas=Math.random()<.5?0:1; return l.map((id,i)=>({id,eq:(i+mas)%2}));
}
/* respeta el color que cada quien eligió (en orden) mientras haya puesto; los demás completan donde falte */
function reparte(ids,elige){
  const max=Math.ceil(ids.length/2), c=[0,0], eq={}; for(const id of Object.keys(elige)){ if(!ids.includes(id)||elige[id]!==0&&elige[id]!==1) continue; let q=elige[id]; if(c[q]>=max) q=1-q; eq[id]=q; c[q]++; }
  for(const {id} of equipos(ids)) if(eq[id]===undefined){ const q=c[0]===c[1]?(Math.random()<.5?0:1):c[0]<c[1]?0:1; eq[id]=q; c[q]++; }
  return ids.map(id=>({id,eq:eq[id]}));
}
function salida(eq,i,n,M){ const z=n<2?0:-M.Z*.72+M.Z*1.44*i/(n-1); return {x:(eq?1:-1)*(M.X-1),z}; }
const nuevo=(eq,i,n,M,vidas)=>({eq,...salida(eq,i,n,M),vx:0,vz:0,ang:cara(eq),vidas,fuera:0,tiene:-1,rueda:0,rz:0,rx:0,desc:0,guardia:0,gdesc:0,inmune:0,aturde:0,carga:0,cargando:0,desde:0});
const pelotasInicio=(k,M)=>Array.from({length:k},(_,i)=>({x:0,y:PELOTA,z:k<2?0:-M.Z*.8+M.Z*1.6*i/(k-1),vx:0,vy:0,vz:0,due:-1,viva:0,de:-1,te:0}));

/* m = {x,z: -1…1 en la cancha, rueda, guardia: acaba de tocar el botón} */
function mover(j,m,dt,M,otros){
  for(const k of ['rueda','desc','guardia','gdesc','inmune','aturde']) if(j[k]>0) j[k]=Math.max(0,j[k]-dt);
  if(j.fuera) return j;
  let mx=m.x||0, mz=m.z||0; const l=Math.hypot(mx,mz); if(l>1){ mx/=l; mz/=l; }
  if(m.rueda&&!j.desc&&!j.rueda&&!j.aturde){ const q=l>.15?[mx/Math.min(1,l),mz/Math.min(1,l)]:[0,Math.random()<.5?-1:1]; j.rx=q[0]; j.rz=q[1]; j.rueda=RUEDA; j.desc=ESPERA_RUEDA; j.cargando=0; j.carga=0; }
  if(m.guardia&&!j.gdesc&&!j.rueda&&j.tiene<0){ j.guardia=GUARDIA; j.gdesc=ESPERA_GUARDIA; }
  m.rueda=0; m.guardia=0;
  let qx,qz,ac;
  if(j.rueda){ const f=VEL_RUEDA*(.45+.55*j.rueda/RUEDA); qx=j.rx*f; qz=j.rz*f; ac=80; }
  else{ const v=j.aturde?1.2:j.guardia?2.4:j.cargando?VEL_CARGA:j.tiene>=0?VEL_CON:VEL; qx=mx*v; qz=mz*v; ac=l>.1?34:26; }
  const dx=qx-j.vx, dz=qz-j.vz, d=Math.hypot(dx,dz), p=Math.min(1,ac*dt/(d||1)); j.vx+=dx*p; j.vz+=dz*p;
  j.x+=j.vx*dt; j.z+=j.vz*dt;
  /* compañeros: no se atraviesan */
  if(otros) for(const o of otros){ if(o===j||o.fuera||o.eq!==j.eq) continue; const ex=j.x-o.x, ez=j.z-o.z, e=Math.hypot(ex,ez); if(e<.62&&e>.001){ j.x+=ex/e*(.62-e)*.5; j.z+=ez/e*(.62-e)*.5; } }
  const s=j.eq?1:-1, X=lim(j.x*s,.38,M.X+.7), Z=lim(j.z,-M.Z-.5,M.Z+.5); if(X!==j.x*s) j.vx=0; if(Z!==j.z) j.vz=0; j.x=X*s; j.z=Z;
  return j;
}
/* la pelota: vuela, el aire la frena, rebota en el piso y en la malla, y rueda. Devuelve la fuerza del bote */
function volar(b,dt,M){
  if(b.due>=0) return 0; let bote=0; const n=Math.max(1,Math.ceil(dt*100)), h=dt/n;
  for(let i=0;i<n;i++){
    const v=Math.hypot(b.vx,b.vy,b.vz), piso=b.y<=PELOTA+.002&&Math.abs(b.vy)<.5;
    if(piso){ b.y=PELOTA; b.vy=0; const f=Math.max(0,1-(.55+.6/(v+.2))*h); b.vx*=f; b.vz*=f; if(v<.12) b.vx=b.vz=0; }
    else{ const a=AIRE*v; b.vx-=a*b.vx*h; b.vz-=a*b.vz*h; b.vy-=(GRAV+a*b.vy)*h; }
    b.x+=b.vx*h; b.y+=b.vy*h; b.z+=b.vz*h;
    if(b.y<PELOTA){ b.y=PELOTA; if(b.vy<0){ const f=-b.vy; b.vy=f>1?f*.62:0; b.vx*=.84; b.vz*=.84; if(f>1) bote=Math.max(bote,f); b.viva=0; } }
    const X=M.X+2.6, Z=M.Z+2.1;
    if(Math.abs(b.x)>X){ b.x=X*Math.sign(b.x); b.vx*=-.46; b.vz*=.8; bote=Math.max(bote,Math.abs(b.vx)); b.viva=0; }
    if(Math.abs(b.z)>Z){ b.z=Z*Math.sign(b.z); b.vz*=-.46; b.vx*=.8; bote=Math.max(bote,Math.abs(b.vz)); b.viva=0; }
    /* si quedó por fuera, el piso inclinado la devuelve a donde alguien la pueda coger */
    if(piso){ const fx=Math.abs(b.x)-(M.X+.3), fz=Math.abs(b.z)-(M.Z+.2); if(fx>0) b.vx-=Math.sign(b.x)*2.6*h; if(fz>0) b.vz-=Math.sign(b.z)*2.6*h; if(Math.abs(b.x)<.25&&v<.3) b.vx+=(b.te%2?1:-1)*.5*h; }
  }
  return bote;
}
/* ¿la pelota toca el cuerpo? El cuerpo es un cilindro redondeado; rodando es mucho más bajito */
function toca(b,j){
  const alto=j.rueda?.62:1.5, y=lim(b.y,.25,alto-.22), dx=b.x-j.x, dy=b.y-y, dz=b.z-j.z, r=.27+PELOTA;
  return dx*dx+dy*dy+dz*dz<r*r;
}
/* rebote contra el cuerpo: la pelota sale según por dónde pegó y la persona recibe el empujón */
function rebota(b,j){
  let nx=b.x-j.x, nz=b.z-j.z, ny=(b.y-lim(b.y,.25,1.3)); const l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l;
  const f=Math.hypot(b.vx,b.vy,b.vz), vn=b.vx*nx+b.vy*ny+b.vz*nz, dir=Math.atan2(b.vz,b.vx);
  if(!j.rueda){ j.vx+=b.vx*.2; j.vz+=b.vz*.2; }
  if(vn<0){ b.vx-=1.4*vn*nx; b.vy-=1.4*vn*ny; b.vz-=1.4*vn*nz; } b.vx*=.55; b.vz*=.55; b.vy=b.vy*.4+1.8; b.viva=0;
  return {f,dir};
}
/* velocidad inicial para que la pelota llegue a un punto */
function lanzar(o,d,v){
  const dx=d.x-o.x, dz=d.z-o.z, r=Math.max(.5,Math.hypot(dx,dz)); let a=0, w1=0, w2=.8;
  /* prueba ángulos hasta que la parábola pasa por el punto */
  for(let i=0;i<11;i++){ a=i?(w1+w2)/2:0; if(!i) w1=-.6; let x=0,y=o.y,vx=v*Math.cos(a),vy=v*Math.sin(a),t=0; while(x<r&&t<3){ const w=Math.hypot(vx,vy)*AIRE; vx-=w*vx*.01; vy-=(GRAV+w*vy)*.01; x+=vx*.01; y+=vy*.01; t+=.01; } if(i){ if(y<d.y) w1=a; else w2=a; } }
  return {vx:Math.cos(a)*v*dx/r,vy:Math.sin(a)*v,vz:Math.cos(a)*v*dz/r};
}
const rapidez=p=>13+7.5*lim(p,0,1);
const mano=j=>({x:j.x+Math.cos(j.ang)*.35-Math.sin(j.ang)*.24,y:1.28,z:j.z+Math.sin(j.ang)*.35+Math.cos(j.ang)*.24});
/* pelotas libres en el piso: se la queda quien esté más cerca */
function recoger(bs,js,puede){
  const l=[]; bs.forEach((b,k)=>{ if(b.due>=0||b.viva||b.y>.8) return; js.forEach((j,i)=>{ if(j.fuera||j.tiene>=0||j.rueda||j.aturde||puede&&!puede(j,i,b)) return; const d=Math.hypot(b.x-j.x,b.z-j.z); if(d<ALCANCE*.8) l.push([d+Math.random()*.12,k,i]); }); });
  const r=[]; for(const [,k,i] of l.sort((a,b)=>a[0]-b[0])) if(bs[k].due<0&&js[i].tiene<0){ bs[k].due=i; js[i].tiene=k; bs[k].vx=bs[k].vy=bs[k].vz=0; r.push([k,i]); }
  return r;
}
/* a quién le está apuntando: el rival más cercano a la dirección */
function blanco(j,ang,js,max=.5){ let b=null, m=max; for(const o of js){ if(o.eq===j.eq||o.fuera) continue; const d=Math.abs(giro(Math.atan2(o.z-j.z,o.x-j.x)-ang)); if(d<m){ m=d; b=o; } } return b; }
/* pelota viva que me va a pegar: devuelve {b, t (en cuánto llega), z (por qué lado pasa)} */
function peligro(j,bs,max=1.2){
  let r=null; for(const b of bs){ if(!b.viva||b.due>=0||b.viva===j.eq+1) continue; const v2=b.vx*b.vx+b.vz*b.vz; if(v2<9) continue;
    const t=((j.x-b.x)*b.vx+(j.z-b.z)*b.vz)/v2; if(t<-.02||t>max) continue; const px=b.x+b.vx*t-j.x, pz=b.z+b.vz*t-j.z, d=Math.hypot(px,pz), y=b.y+b.vy*t-GRAV*t*t/2; if(d<.75&&y>-.3&&y<1.9&&(!r||t<r.t)) r={b,t,px,pz,d}; }
  return r;
}

/* desponchar: un compañero en pie se queda un momentico junto al que está en el piso y lo devuelve al juego con un corazón */
const SALVA={cerca:1.05,tarda:.7,espera:2.2,veces:1}, salvable=j=>!!j.fuera&&(j.salvadas||0)<SALVA.veces;   // cada quien se puede desponchar una vez
function rescates(js,dt,t,puede){
  const r=[]; for(const j of js){ if(!salvable(j)||t-(j.caeT??1e9)<SALVA.espera) continue; let o=null, m=SALVA.cerca; for(const x of js){ if(x.eq!==j.eq||x.fuera||x.rueda||puede&&!puede(x)) continue; const d=Math.hypot(x.x-j.x,x.z-j.z); if(d<m){ m=d; o=x; } }
    j.salva=o?(j.salva||0)+dt/SALVA.tarda:Math.max(0,(j.salva||0)-dt*2); if(j.salva>=1) r.push([j,o]); }
  return r;
}
function revivir(j){ Object.assign(j,{fuera:0,vidas:1,salva:0,salvadas:(j.salvadas||0)+1,inmune:2,tiene:-1,rueda:0,desc:0,guardia:0,gdesc:0,aturde:0,cargando:0,carga:0,vx:0,vz:0,sale:0}); }

/* ---------- robots ---------- */
const NIVEL={facil:{ve:.42,ap:.13,pi:1.5,at:.1,es:.45,le:.1,sa:.12},normal:{ve:.3,ap:.075,pi:1,at:.2,es:.68,le:.45,sa:.22},pro:{ve:.2,ap:.04,pi:.6,at:.32,es:.86,le:.85,sa:.35}};
/* devuelve lo que haría con los controles: {x,z,rueda,guardia} y si lanza: {tiro:{o,v,p}} */
function robot(j,c,js,bs,t,M){
  const N=NIVEL[c.nivel]||NIVEL.normal, m={x:0,z:0}; if(j.fuera) return m; const s=j.eq?1:-1;
  /* defenderse: ve la pelota, tarda en reaccionar y decide qué hacer */
  const p=peligro(j,bs,1); if(p&&c.vista!==p.b.te+'/'+bs.indexOf(p.b)){ c.vista=p.b.te+'/'+bs.indexOf(p.b); c.ve=t+N.ve*(.75+Math.random()*.6); const r=Math.random(); c.que=j.tiene<0&&r<N.at?'atrapa':r<N.at+N.es?'esquiva':'nada'; }
  if(p&&t>c.ve){
    if(c.que==='atrapa'){ if(p.t<.3) m.guardia=1; return m; }
    if(c.que==='esquiva'){ const w=Math.atan2(p.b.vz,p.b.vx); let lado=(-Math.sin(w)*p.px+Math.cos(w)*p.pz)>0?-1:1; if(Math.abs(j.z)>M.Z-.6&&Math.sign(Math.cos(w)*lado)===Math.sign(j.z)) lado*=-1; m.x=-Math.sin(w)*lado; m.z=Math.cos(w)*lado; if(p.t<.32&&p.d<.5&&!j.desc) m.rueda=1; return m; }
  }
  let mx=null, mz=0;
  if(j.tiene<0){
    /* va por la pelota libre más cercana de su lado, si ningún compañero está más cerca */
    let mejor=null, md=1e9; for(const b of bs){ if(b.due>=0||b.viva||b.x*s<-.55) continue; const d=Math.hypot(b.x-j.x,b.z-j.z); if(d<md&&!js.some(o=>o!==j&&o.eq===j.eq&&!o.fuera&&o.tiene<0&&Math.hypot(b.x-o.x,b.z-o.z)<d-.3)){ md=d; mejor=b; } }
    if(mejor){ mx=mejor.x+mejor.vx*.25; mz=mejor.z+mejor.vz*.25; }
    /* de vez en cuando va a desponchar al compañero más cercano */
    if(t>(c.mira||0)){ c.mira=t+1.5; c.sal=null; let o=null, q=1e9; for(const x of js){ if(x.eq!==j.eq||!salvable(x)||t-(x.caeT??1e9)<SALVA.espera) continue; const d=Math.hypot(x.x-j.x,x.z-j.z); if(d<q){ q=d; o=x; } } if(o&&Math.random()<N.sa&&!js.some(x=>x!==j&&x.eq===j.eq&&!x.fuera&&Math.hypot(x.x-o.x,x.z-o.z)<q-.3)) c.sal=o; }
    if(c.sal){ if(c.sal.fuera){ mx=c.sal.x; mz=c.sal.z; c.mira=Math.max(c.mira,t+.3); } else c.sal=null; }
    c.apunta=0;
  }else{
    if(!c.apunta){ c.apunta=t+N.pi*(.6+Math.random()*.9); const v=js.filter(o=>o.eq!==j.eq&&!o.fuera&&!o.inmune); c.a=azar(v.length?v:js.filter(o=>o.eq!==j.eq&&!o.fuera))||null; c.zz=(Math.random()-.5)*M.Z*1.4; }
    mx=s*(1.2+Math.abs(Math.sin(c.fase))*2.2); mz=c.zz; const o=c.a; if(o){ j.ang=Math.atan2(o.z-j.z,o.x-j.x); if(o.fuera) c.apunta=0; }
    if(o&&t>c.apunta-.35) j.cargando=1;
    if(o&&t>c.apunta){ const v=rapidez(.25+Math.random()*.7), d=Math.hypot(o.x-j.x,o.z-j.z), tt=d/v*N.le, e=(Math.random()+Math.random()-1)*N.ap*d; c.apunta=0; j.cargando=0; m.tiro={v,d:{x:o.x+o.vx*tt-Math.sin(j.ang)*e,y:.85+(Math.random()-.4)*.5,z:o.z+o.vz*tt+Math.cos(j.ang)*e}}; }
  }
  if(mx===null){ if(t>(c.cambia||0)){ c.cambia=t+.7+Math.random()*1.3; c.px=s*(M.X*.45+Math.random()*M.X*.5); c.pz=(Math.random()-.5)*M.Z*1.8; } mx=c.px; mz=c.pz; }
  const dx=mx-j.x, dz=mz-j.z, d=Math.hypot(dx,dz); if(d>.18){ const k=Math.min(1,d/.6); m.x=dx/d*k; m.z=dz/d*k; }
  if(j.tiene<0){ const v=blanco(j,cara(j.eq),js,2); if(v) j.ang+=giro(Math.atan2(v.z-j.z,v.x-j.x)-j.ang)*.12; }
  return m;
}
G.CANCHA={PELOTA,ALCANCE,GUARDIA,RUEDA,ESPERA_RUEDA,ESPERA_GUARDIA,NIVEL,VEL,medidas,pelotas,cara,equipos,reparte,salida,nuevo,pelotasInicio,mover,volar,toca,rebota,lanzar,rapidez,recoger,mano,blanco,peligro,rescates,revivir,salvable,SALVA,robot,giro,lim};
})(typeof window==='undefined'?globalThis:window);
