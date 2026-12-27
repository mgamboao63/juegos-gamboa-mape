/* Competencias: reglas y física de los seis juegos (sin dibujos, para probarlos aparte con node).
   Medidas en metros y segundos. x = hacia adelante, z = a la derecha, y = altura.
   Cada aparato mueve a su propio muñeco con mover(); la tele lleva lo que es de todos: balón, banderas, pisos, pintura y quién sale. */
(function(G){
const lim=(x,a,b)=>x<a?a:x>b?b:x, giro=a=>Math.atan2(Math.sin(a),Math.cos(a)), hip=Math.hypot, PI=Math.PI;
const suerte=s=>{ s=(s>>>0)||1; return ()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
const VEL=5.6, GRAV=22, SALTO=7.9, CUERPO=.3, CAIDA=-7;
/* un paso empieza por un lado y el siguiente por el otro: así ningún equipo tiene la última palabra */
const parejo=(js,t)=>Math.round(t*50)%2?js:js.slice().reverse();
const NIVEL={facil:{v:.84,ojo:.42,err:.3},normal:{v:.94,ojo:.26,err:.14},pro:{v:1,ojo:.16,err:.04}};
const nuevo=(eq,p)=>({eq,x:0,y:0,z:0,vx:0,vy:0,vz:0,ang:eq?PI:0,fuera:0,llego:0,aturde:0,inmune:0,desc:0,acc:0,ax:0,az:0,buf:0,coy:0,aire:0,cp:0,caidas:0,ep:0,lleva:0,...p});
const poner=(j,p)=>Object.assign(j,{vx:0,vy:0,vz:0,aturde:0,acc:0,buf:0,coy:.1,aire:0,...p});

/* ---------- moverse a pie: correr, saltar, impulso ---------- */
function mover(D,w,j,m,dt,t,otros){
  for(const k of ['aturde','inmune','desc','acc','buf','coy']) if(j[k]>0) j[k]=Math.max(0,j[k]-dt);
  j.hizo=0; if(j.fuera){ m.accion=0; return j; }
  let mx=m.x||0, mz=m.z||0, l=hip(mx,mz); if(l>1){ mx/=l; mz/=l; l=1; } if(j.llego||j.preso>t) mx=mz=l=0;
  if(D.carro) return rodar(D,w,j,mx,mz,l,m,dt,t,otros);
  if(m.accion&&!j.llego&&!(j.preso>t)){
    if(D.boton.k==='salto') j.buf=.14;
    else if(!j.desc&&!j.aturde){ const q=l>.15?[mx/l,mz/l]:[Math.cos(j.ang),Math.sin(j.ang)]; j.ax=q[0]; j.az=q[1]; j.acc=D.boton.dura; j.desc=D.boton.espera/(j.ven||1); j.hizo=1; }
  }
  m.accion=0;
  if(j.buf&&j.coy&&!j.aturde){ j.vy=SALTO; j.buf=j.coy=0; j.hizo=1; }
  const v=VEL*(j.lleva?.9:1)*(j.nv||1)*(j.ven||1); let qx=mx*v, qz=mz*v, ac=j.aire?20:40;
  if(j.acc&&D.boton.v){ qx=j.ax*D.boton.v; qz=j.az*D.boton.v; ac=90; } if(j.aturde){ qx*=.15; qz*=.15; ac=j.aire?3:9; }
  const dx=qx-j.vx, dz=qz-j.vz, d=hip(dx,dz), p=Math.min(1,ac*dt/(d||1)); j.vx+=dx*p; j.vz+=dz*p;
  const y0=j.y; j.vy-=GRAV*dt; j.x+=j.vx*dt; j.z+=j.vz*dt; j.y+=j.vy*dt;
  D.choca?.(w,j,t,dt);
  if(otros) for(const o of otros){ if(o===j||o.fuera||o.llego||Math.abs(o.y-j.y)>1.2) continue; const ex=j.x-o.x, ez=j.z-o.z, e=hip(ex,ez); if(e<CUERPO*2&&e>.001){ const q=(CUERPO*2-e)*.5; j.x+=ex/e*q; j.z+=ez/e*q; } }
  const h=D.suelo(w,j.x,j.z,y0+.3,t);
  if(j.vy<=0&&j.y<=h&&y0>=h-.35){ j.y=h; j.vy=0; j.coy=.11; j.aire=0; const a=D.arrastra?.(w,j.x,j.z,t); if(a){ j.x+=a[0]*dt; j.z+=a[1]*dt; } } else j.aire+=dt;
  if(hip(j.vx,j.vz)>.4&&!j.aturde) j.ang+=giro(Math.atan2(j.vz,j.vx)-j.ang)*Math.min(1,14*dt);
  if(j.y<CAIDA) D.cayo?.(w,j,t);
  return j;
}
/* ---------- carritos: van hacia donde uno oprime ---------- */
const CARRO=1, BALON=1.15, arco=(M,x)=>M.As?M.As[x>0?1:0]:M.A;
function rodar(D,w,j,mx,mz,l,m,dt,t,otros){
  if(m.accion&&!j.desc){ j.acc=D.boton.dura; j.desc=D.boton.espera/(j.ven||1); j.hizo=1; } m.accion=0;
  const M=w.M; if(l>.12) j.ang+=giro(Math.atan2(mz,mx)-j.ang)*Math.min(1,8.5*dt);
  const c=Math.cos(j.ang), s=Math.sin(j.ang); let a=j.vx*c+j.vz*s, b=-j.vx*s+j.vz*c;
  const cuad=l>.12?Math.max(.25,Math.cos(giro(Math.atan2(mz,mx)-j.ang))):0, meta=(j.acc?D.boton.v:11*(j.nv||1)*(j.ven||1))*(j.acc&&l<.12?1:cuad*l);
  a+=lim(meta-a,-(l>.12?26:9)*dt,(j.acc?60:19)*dt); b*=Math.exp(-7*dt); j.vx=a*c-b*s; j.vz=a*s+b*c; j.x+=j.vx*dt; j.z+=j.vz*dt;
  if(otros) for(const o of otros){ if(o===j) continue; const ex=j.x-o.x, ez=j.z-o.z, e=hip(ex,ez); if(e<CARRO*2&&e>.001){ const nx=ex/e, nz=ez/e, q=(CARRO*2-e)*.5, r=(j.vx-o.vx)*nx+(j.vz-o.vz)*nz; j.x+=nx*q; j.z+=nz*q; if(r<0){ j.vx-=nx*r*.7; j.vz-=nz*r*.7; if(r<-6) j.topa=t; } } }
  const X=M.X-CARRO, Z=M.Z-CARRO, gol=Math.abs(j.z)<arco(M,j.x)-CARRO*.6, XX=gol?M.X+1.4:X; if(Math.abs(j.x)>XX){ j.x=XX*Math.sign(j.x); j.vx*=-.35; } else if(Math.abs(j.x)>X&&!gol){ j.x=X*Math.sign(j.x); j.vx*=-.35; } if(Math.abs(j.z)>Z){ j.z=Z*Math.sign(j.z); j.vz*=-.35; }
  j.y=0; return j;
}
function volarBalon(b,M,dt){
  const n=Math.max(1,Math.ceil(dt*90)), h=dt/n; let gol=-1, bote=0;
  for(let i=0;i<n;i++){
    const f=Math.exp(-(b.y<BALON+.02?.55:.12)*h); b.vx*=f; b.vz*=f; b.vy-=15*h; b.x+=b.vx*h; b.y+=b.vy*h; b.z+=b.vz*h;
    if(b.y<BALON){ b.y=BALON; const v=-b.vy; b.vy=v>1.6?v*.62:0; if(v>1.6) bote=Math.max(bote,v); }
    if(b.y>7){ b.y=7; b.vy=Math.min(0,b.vy)*.5; }
    const Z=M.Z-BALON; if(Math.abs(b.z)>Z){ b.z=Z*Math.sign(b.z); b.vz*=-.78; bote=Math.max(bote,Math.abs(b.vz)); }
    const X=M.X-BALON, A=arco(M,b.x), dentro=Math.abs(b.z)<A-.3&&b.y<M.H+.4;
    if(Math.abs(b.x)>X){ if(Math.abs(b.x)>M.X||dentro){ if(Math.abs(b.x)>M.X+BALON*.6&&gol<0) gol=b.x>0?0:1; if(Math.abs(b.z)>A-BALON*.7){ b.z=(A-BALON*.7)*Math.sign(b.z); b.vz*=-.4; } if(Math.abs(b.x)>M.X+2.2){ b.x=(M.X+2.2)*Math.sign(b.x); b.vx*=-.2; } } else{ b.x=X*Math.sign(b.x); b.vx*=-.78; bote=Math.max(bote,Math.abs(b.vx)); } }
  }
  const v=hip(b.vx,b.vz); if(v>27){ b.vx*=27/v; b.vz*=27/v; } b.bote=bote; return gol;
}
function patear(b,j){
  const ex=b.x-j.x, ez=b.z-j.z, e=hip(ex,ez)||.01, D=CARRO+BALON; if(e>D||b.y>2.5) return 0; const nx=ex/e, nz=ez/e, r=(j.vx-b.vx)*nx+(j.vz-b.vz)*nz; b.x=j.x+nx*D; b.z=j.z+nz*D; if(r<=.05) return 0;
  const f=r*1.32+.8; b.vx+=nx*f; b.vz+=nz*f; b.vy=Math.max(b.vy,Math.min(7.5,r*.36)); return r;
}

/* ================= 1. carrera de obstáculos ================= */
const ANCHO=5, ISLA=5.5, LARGOS={huecos:15.6,plataformas:17,molinos:16,martillos:17,puertas:16,vallas:17,bolas:18};
const obst={id:'obstaculos',t:'🏃 Carrera de obstáculos',i:'🏃',boton:{k:'salto',i:'⤴️',t:'SALTA'},lim:()=>170, pista:'Corre y salta hasta la meta',
  crear(n,sem){ const r=suerte(sem), o=Object.keys(LARGOS), w={secs:[],cps:[0]}; for(let i=o.length-1;i>0;i--){ const k=Math.floor(r()*(i+1)); [o[i],o[k]]=[o[k],o[i]]; }
    /* se empieza por algo sencillo */
    const f=o.findIndex(k=>k==='vallas'||k==='huecos'); [o[0],o[f]]=[o[f],o[0]]; let x=9; w.islas=[[-5,x]];
    for(const k of o){ const s={k,x0:x,x1:x+LARGOS[k],f:[r(),r(),r(),r(),r()].map(q=>q*PI*2),g:r()<.5?1:-1}; w.secs.push(s); x=s.x1; w.islas.push([x,x+ISLA]); w.cps.push(x+1.4); x+=ISLA; }
    w.L=x+1; w.islas[w.islas.length-1][1]=x+11; return w; },
  salida:(w,k,n)=>{ const c=Math.min(8,n), f=Math.floor(k/c), q=Math.min(c,n-f*c); return {x:3-f*1.15,z:((k%c)-(q-1)/2)*1.12,ang:0}; },
  sec:(w,x)=>w.secs.find(s=>x>=s.x0&&x<s.x1),
  suelo(w,x,z,y,t){ if(x<-5||x>w.L+10) return -99; const s=this.sec(w,x); if(!s) return Math.abs(z)<=ANCHO?0:-99; const u=x-s.x0;
    if(s.k==='huecos') return Math.abs(z)<=ANCHO&&(u>2.2&&u<5.6||u>7.8&&u<11.1||u>13.3)?0:-99;
    if(s.k==='plataformas'){ for(let i=0;i<4;i++) if(Math.abs(u-(2.3+i*4.13))<1.55) return Math.abs(z-this.zPlat(s,i,t))<=1.9?0:-99; return -99; }
    if(s.k==='martillos') return Math.abs(z)<=3.4?0:-99; return Math.abs(z)<=ANCHO?0:-99; },
  zPlat:(s,i,t)=>2.7*Math.sin(t*.95+s.f[i]),
  arrastra(w,x,z,t){ const s=this.sec(w,x); if(!s) return null; if(s.k==='vallas') return [-1.9,0]; if(s.k==='plataformas'){ const i=Math.round((x-s.x0-2.3)/4.13); return [0,2.7*.95*Math.cos(t*.95+s.f[i])]; } return null; },
  molino:(s,i,t)=>({x:s.x0+4.2+i*7.6,a:s.f[i]+(i%2?-1:1)*s.g*t*1.45}), martillo:(s,i,t)=>({x:s.x0+3.4+i*5.1,z:4.3*Math.sin(t*1.75+s.f[i])}),
  puerta:(s,i,t)=>({x:s.x0+3+i*5,z:3.1*Math.sin(t*.8+s.f[i])}), valla:(s,i)=>s.x0+3.2+i*4.2,
  bola:(s,i,t)=>{ const P=23, q=((t+9)*5.6+s.f[i]/(PI*2)*P)%P; return {x:s.x1+1.6-q,z:-3.75+i*2.5,si:q<19.4}; },
  golpe(j,a,f){ if(j.inmune) return; j.vx=Math.cos(a)*f; j.vz=Math.sin(a)*f; j.vy=Math.max(j.vy,4.2); j.aturde=.55; j.inmune=1.1; j.pega=(j.pega||0)+1; },
  choca(w,j,t,dt){ const s=this.sec(w,j.x+.3)||this.sec(w,j.x-.3); if(!s||j.y<-.6) return;
    if(s.k==='molinos') for(let i=0;i<2;i++){ const q=this.molino(s,i,t), dx=j.x-q.x, dz=j.z, c=Math.cos(q.a), n=Math.sin(q.a), u=dx*c+dz*n, v=-dx*n+dz*c, sg=(i%2?-1:1)*s.g; if(hip(dx,dz)<.75){ const e=hip(dx,dz)||.01; j.x=q.x+dx/e*.75; j.z=dz/e*.75; } else if(Math.abs(u)<4.7&&Math.abs(v)<.45&&j.y<.52) this.golpe(j,q.a+PI/2*sg*Math.sign(u),7.2); }
    if(s.k==='martillos') for(let i=0;i<3;i++){ const q=this.martillo(s,i,t); if(hip(j.x-q.x,j.z-q.z)<1.12&&j.y<1.7) this.golpe(j,(Math.cos(t*1.75+s.f[i])>0?1:-1)*PI/2+(j.x<q.x?.5:-.5)*(Math.cos(t*1.75+s.f[i])>0?1:-1),6.6); }
    if(s.k==='puertas') for(let i=0;i<3;i++){ const q=this.puerta(s,i,t), d=j.x-q.x; if(Math.abs(d)<.58&&Math.abs(j.z-q.z)>1.35-.28){ const l=Math.abs(j.z-q.z)<1.35+.1&&Math.abs(j.z-q.z)<1.35-.05; if(l) j.z=q.z+Math.sign(j.z-q.z)*1.07; else{ j.x=q.x+(d<0?-.58:.58); if(j.vx*d<0) j.vx=0; } } }
    if(s.k==='vallas') for(let i=0;i<4;i++){ const d=j.x-this.valla(s,i); if(Math.abs(d)<.42&&j.y<.48){ j.x=this.valla(s,i)+(d<0?-.42:.42); if(j.vx*d<0) j.vx=0; } }
    if(s.k==='bolas') for(let i=0;i<4;i++){ const q=this.bola(s,i,t); if(q.si&&hip(j.x-q.x,j.z-q.z)<1.2&&j.y<1.5) this.golpe(j,PI+(j.z<q.z?-.6:.6)*-1,7.4); } },
  cayo(w,j,t){ const x=w.cps[j.cp]; poner(j,{x,y:.02,z:lim(j.z,-3,3)*.5,ang:0,inmune:1.3}); j.caidas++; j.ultC=t; },
  luego(w,j,t){ if(!j.aire) while(j.cp<w.cps.length-1&&j.x>=w.cps[j.cp+1]) j.cp++; if(!j.llego&&j.x>=w.L&&!j.aire) j.llego=Math.max(1,t); },
  paso(w,js,t,dt,x){ const l=js.filter(j=>j.llego); if(l.length&&!w.pri){ w.pri=t; x.ev('m',l[0].i); x.rotulo(`🏁 ¡${x.nom(l[0])} llegó de primeras!`); x.hablar('meta'); } if(l.length===js.length) return t+1.6; if(w.pri&&t>w.pri+40||l.length>=js.length-0) return t; return 0; },
  orden:(w,js)=>[...js].sort((a,b)=>(a.llego||1e9)-(b.llego||1e9)||b.x-a.x), nota:(w,j)=>j.llego?j.llego.toFixed(1)+' s':Math.round(lim(j.x/w.L,0,.99)*100)+'%',
  robot(w,j,t,js,c){ return ensaya(this,w,j,t,c,[[1,0,0],[1,.8,0],[1,-.8,0],[1,0,1],[1,.7,1],[1,-.7,1],[0,0,0],[.1,1,0],[.1,-1,0]],.85,(q,g)=>q.x*1+(q.cp>j.cp?1.5:0)-(q.caidas>j.caidas?14:0)-((q.pega||0)>(j.pega||0)?7:0)-(q.y<-.4?11:0)-Math.abs(q.z)*.07); }
};
/* el robot se imagina varias jugadas y escoge la mejor (los menos hábiles se equivocan y reaccionan tarde) */
function ensaya(D,w,j,t,c,ops,hor,nota){
  if(t<(c.h||0)) return {x:c.o?.[0]||0,z:c.o?.[1]||0}; const N=NIVEL[c.nivel]; c.h=t+N.ojo*(j.aire?1:.5)*(.7+Math.random()*.6);
  let b=null, m=-1e9; for(const o of ops){ const q={...j}, g=nota.ini?nota.ini(w):w, k=Math.round(hor/.05); for(let i=0;i<k;i++) mueveUno(D,g,q,{x:o[0],z:o[1],accion:i===0&&o[2]},.05,t+i*.05,null); const s=nota(q,g)+(Math.random()-.5)*N.err*14+(o===c.o?.25:0); if(s>m){ m=s; b=o; } }
  c.o=b; return {x:b[0],z:b[1],accion:b[2]&&!j.aire};
}
function mueveUno(D,w,j,m,dt,t,otros){ mover(D,w,j,m,dt,t,otros); D.luego?.(w,j,t); return j; }

/* ================= 2. rey de la plataforma ================= */
const rey={id:'rey',t:'👑 Rey de la plataforma',i:'👑',boton:{k:'empuje',i:'👊',t:'EMPUJA',v:8.5,dura:.17,espera:1.2},lim:()=>120, pista:'Empuja a los demás y no te caigas',
  crear(n,sem){ return {R0:5.2+Math.sqrt(n)*1.15,n}; },
  /* el borde se va cayendo por anillos: avisa 3 segundos antes */
  anillos:w=>w.an||(w.an=Array.from({length:7},(_,i)=>({t:14+i*11,r:w.R0*(1-(i+1)*.125)})).concat([{t:96,r:0}])), radio(w,t){ let r=w.R0; for(const a of this.anillos(w)) if(t>=a.t) r=a.r; return r; }, sigue(w,t){ return this.anillos(w).find(a=>a.t>t); },
  salida:(w,k,n)=>{ const a=k/n*PI*2; return {x:Math.cos(a)*w.R0*.62,z:Math.sin(a)*w.R0*.62,ang:a+PI}; },
  suelo(w,x,z,y,t){ return hip(x,z)<=this.radio(w,t)?0:-99; },
  empuja(w,j,js){ const l=[]; for(const o of js){ if(o===j||o.fuera||Math.abs(o.y-j.y)>1) continue; const dx=o.x-j.x, dz=o.z-j.z, d=hip(dx,dz), a=Math.atan2(dz,dx); if(d<1.95&&Math.abs(giro(a-Math.atan2(j.az,j.ax)))<.95) l.push([o,a,8]); } return l; },
  recibe(j,a,f){ if(j.inmune) return; j.vx=Math.cos(a)*f; j.vz=Math.sin(a)*f; j.vy=2.2; j.aturde=.3; j.inmune=.7; j.acc=0; },
  paso(w,js,t,dt,x){ for(const j of js) if(!j.fuera&&j.y<-4.5) x.saca(j); const v=js.filter(j=>!j.fuera); if(v.length===1&&js.length>1||!v.length) return t+1.4; const s=this.sigue(w,t); if(s&&s.t-t<3&&w.av!==s.t){ w.av=s.t; x.rotulo(s.r?'⚠️ ¡Se cae el borde!':'⚠️ ¡Se cae todo!'); } if(v.length===2&&!w.dos&&js.length>3){ w.dos=1; x.hablar('dos'); } return 0; },
  orden:(w,js)=>[...js].sort((a,b)=>(b.fuera||1e9)-(a.fuera||1e9)), nota:(w,j)=>j.fuera?j.fuera.toFixed(0)+' s':'👑',
  robot(w,j,t,js,c){ const N=NIVEL[c.nivel], R=Math.min(this.radio(w,t+1.2),this.radio(w,t)), r=hip(j.x,j.z), m={x:0,z:0}; if(t<(c.h||0)) return c.m||m; c.h=t+N.ojo*.5; let b=null,q=1e9; for(const o of js){ if(o===j||o.fuera) continue; const d=hip(o.x-j.x,o.z-j.z)-hip(o.x,o.z)*.35+(o===c.b?-.5:0); if(d<q){ q=d; b=o; } } c.b=b;
    if(r>R*.72||!b||R<.5){ m.x=-j.x/(r||1); m.z=-j.z/(r||1); } else{ const rb=hip(b.x,b.z)||1, tx=b.x-b.x/rb*1.1, tz=b.z-b.z/rb*1.1, dx=tx-j.x, dz=tz-j.z, d=hip(dx,dz)||1; m.x=dx/d; m.z=dz/d; }
    if(b&&!j.desc){ const dx=b.x-j.x, dz=b.z-j.z, d=hip(dx,dz), a=Math.atan2(dz,dx), sale=Math.cos(a-Math.atan2(b.z,b.x)); if(d<1.7&&(sale>.1||r<R*.5)&&Math.random()<(c.nivel==='facil'?.35:c.nivel==='pro'?.95:.7)){ m.x=dx/d; m.z=dz/d; m.accion=1; } }
    m.x+=(Math.random()-.5)*N.err*2; m.z+=(Math.random()-.5)*N.err*2; c.m={x:m.x,z:m.z}; return m; }
};

/* ================= 3. pisos que se caen ================= */
const HEX=1.02, PISO=6.5, TARDA=.8;
const pisos={id:'pisos',t:'🕳️ Pisos que se caen',i:'🕳️',boton:{k:'salto',i:'⤴️',t:'SALTA'},lim:()=>200, pista:'El piso que pisas se cae: ¡no te quedes quieto!',
  crear(n,sem){ const r=suerte(sem), R=n>20?10:n>11?8:n>5?7:6, w={R,cap:3,c:[],ix:{},ca:{},sem}; for(let k=0;k<3;k++) for(let q=-R;q<=R;q++) for(let s=-R;s<=R;s++) if(Math.abs(q+s)<=R){ w.ix[k+'|'+q+'|'+s]=w.c.length; w.c.push({k,q,s,x:HEX*1.5*q,z:HEX*Math.sqrt(3)*(s+q/2),y:-k*PISO,solo:75+r()*70}); } return w; },
  salida:(w,k,n)=>{ const f=Math.floor(k/10), q=Math.min(10,n-f*10), a=(k%10)/q*PI*2+f*.3, d=w.R*HEX*(1.15-f*.36); return {x:Math.cos(a)*d,z:Math.sin(a)*d,ang:a+PI}; },
  cual(w,x,z,k){ const q=x/(HEX*1.5), s=z/(HEX*Math.sqrt(3))-q/2; let a=Math.round(q), b=Math.round(s); const c=Math.round(-q-s), da=Math.abs(a-q), db=Math.abs(b-s), dc=Math.abs(c+q+s); if(da>db&&da>dc) a=-b-c; else if(db>dc) b=-a-c; const i=w.ix[k+'|'+a+'|'+b]; return i===undefined?-1:i; },
  /* hora en que ese piso se cae */
  cae(w,i){ const a=w.ca[i]; return Math.min(a===undefined?1e9:a+TARDA,w.c[i].solo); },
  suelo(w,x,z,y,t){ for(let k=0;k<3;k++) if(-k*PISO<=y){ const i=this.cual(w,x,z,k); if(i>=0&&t<this.cae(w,i)) return -k*PISO; } return -99; },
  luego(w,j,t){ if(j.aire||t<.4||w.mira) return; const k=Math.round(-j.y/PISO), i=this.cual(w,j.x,j.z,k); if(i>=0&&w.ca[i]===undefined){ w.ca[i]=t; (w.nu=w.nu||[]).push([i,t]); } },
  hondo:-PISO*2-5,
  paso(w,js,t,dt,x){ for(const j of js){ if(j.fuera) continue; if(j.y<this.hondo) x.saca(j); } const v=js.filter(j=>!j.fuera); if(v.length===1&&js.length>1||!v.length) return t+1.4; if(v.length===2&&!w.dos&&js.length>3){ w.dos=1; x.hablar('dos'); } return 0; },
  paq(w,t,todo){ const l=[]; for(const i in w.ca) if(todo||t-w.ca[i]<1.3) l.push(+i,Math.round(w.ca[i]*100)); return l; }, rec(w,l){ for(let i=0;i<l.length;i+=2){ const te=l[i+1]/100; if(!(w.ca[l[i]]<te)) w.ca[l[i]]=te; } },
  orden:rey.orden, nota:(w,j)=>j.fuera?j.fuera.toFixed(0)+' s':'🏆',
  robot(w,j,t,js,c){ const D=this, k=Math.max(0,Math.round(-j.y/PISO)), ops=[]; for(let i=0;i<8;i++){ const a=i*PI/4; ops.push([Math.cos(a),Math.sin(a),0]); if(i%2===0) ops.push([Math.cos(a),Math.sin(a),1]); }
    const f=(q,g)=>{ let s=q.y*3.2-(q.y<D.hondo?60:0); const kk=Math.round(-q.y/PISO); for(let i=0;i<8;i++){ const a=i*PI/4, n=D.cual(w,q.x+Math.cos(a)*1.9,q.z+Math.sin(a)*1.9,kk); if(n>=0&&D.cae(g,n)>t+1.6) s+=.55; } return s-hip(q.x,q.z)*.12; }; f.ini=w=>({...w,ca:Object.create(w.ca),nu:null}); return ensaya(D,w,j,t,c,ops,.95,f); }
};

/* ================= 4. guerra de colores ================= */
const COMP=1, CELDA=.5, campo=n=>n>22?{X:15,Z:10}:n>14?{X:13,Z:9}:n>7?{X:11,Z:7.5}:{X:9,Z:6};
const colores={id:'colores',t:'🎨 Guerra de colores',i:'🎨',equipos:1,boton:{k:'brocha',i:'💨',t:'BROCHAZO',v:9.8,dura:.55,espera:2.8},lim:()=>75, pista:'Pinta más piso que el otro equipo',
  crear(n,sem){ const M=campo(n), r=suerte(sem), a=M.X*2/CELDA, b=M.Z*2/CELDA; return {M,a,b,g:new Uint8Array(a*b),bo:Array.from({length:14},(_,i)=>({t:7+i*5,x:(r()-.5)*2*(M.X-1.5),z:(r()-.5)*2*(M.Z-1.5),q:0}))}; },
  salida:(w,k,n,eq)=>{ const f=Math.floor(k/8), q=Math.min(8,n-f*8); return {x:(eq?1:-1)*(w.M.X-1.2-f*1.1),z:q<2?0:((k%8)/(q-1)-.5)*w.M.Z*1.5,ang:eq?PI:0}; },
  suelo:()=>0, choca(w,j){ const X=w.M.X-.3, Z=w.M.Z-.3; j.x=lim(j.x,-X,X); j.z=lim(j.z,-Z,Z); },
  mancha(w,x,z,r,eq){ const g=w.g, i0=Math.max(0,Math.floor((x-r+w.M.X)/CELDA)), i1=Math.min(w.a-1,Math.floor((x+r+w.M.X)/CELDA)), k0=Math.max(0,Math.floor((z-r+w.M.Z)/CELDA)), k1=Math.min(w.b-1,Math.floor((z+r+w.M.Z)/CELDA)); let n=0; for(let k=k0;k<=k1;k++) for(let i=i0;i<=i1;i++) if(hip((i+.5)*CELDA-w.M.X-x,(k+.5)*CELDA-w.M.Z-z)<=r&&g[k*w.a+i]!==eq+1){ g[k*w.a+i]=eq+1; n++; } if(n) w.cam=1; return n; },
  /* pinta el camino entre dos puntos */
  raya(w,o,x,z,eq,ancho){ let n=0; const d=o?hip(x-o[0],z-o[1]):0, k=d>4?1:Math.max(1,Math.ceil(d/.35)); for(let i=1;i<=k;i++){ const f=d>4?1:i/k; n+=this.mancha(w,o?o[0]+(x-o[0])*f:x,o?o[1]+(z-o[1])*f:z,(ancho?1.35:.72)*this.brocha(w,eq),eq); } return n; },
  /* si un equipo tiene uno menos, su brocha es más ancha: así quedan parejos */
  brocha:(w,eq)=>w.tam&&w.tam[eq]<w.tam[1-eq]?Math.pow(w.tam[1-eq]/Math.max(1,w.tam[eq]),COMP):1,
  paso(w,js,t,dt,x){ for(const j of parejo(js,t)){ j.pin=(j.pin||0)+this.raya(w,j.pa,j.x,j.z,j.eq,j.acc>0); j.pa=[j.x,j.z]; }
    w.bo.forEach((b,i)=>{ if(b.q||t<b.t) return; const j=js.find(j=>hip(j.x-b.x,j.z-b.z)<.95); if(!j) return; b.q=t; b.e=j.eq; j.pin+=this.mancha(w,b.x,b.z,2.9,j.eq); x.ev('k',j.i,i); x.rotulo(`🪣 ¡Pintura de ${x.nom(j)}!`); }); return 0; },
  /* tres celdas por letra */
  paq(w,t,todo){ const b=w.bo.map((b,i)=>b.q?i*2+b.e:-1).filter(x=>x>=0); if(!todo) return {b}; let s=''; for(let i=0;i<w.g.length;i+=3) s+=String.fromCharCode(48+w.g[i]+3*(w.g[i+1]||0)+9*(w.g[i+2]||0)); return {b,g:s}; },
  rec(w,d,t){ for(const q of d.b||[]){ const b=w.bo[q>>1]; if(b&&!b.q){ b.q=t; b.e=q&1; this.mancha(w,b.x,b.z,2.9,b.e); } } if(d.g) for(let i=0,k=0;i<d.g.length;i++){ const c=d.g.charCodeAt(i)-48; w.g[k++]=c%3; if(k<w.g.length) w.g[k++]=Math.floor(c/3)%3; if(k<w.g.length) w.g[k++]=Math.floor(c/9); } if(d.g) w.cam=1; },
  goles(w){ let a=0,b=0; for(const c of w.g) if(c===1) a++; else if(c===2) b++; return [a,b]; }, muestra(w,g){ return g.map(x=>Math.round(x/w.g.length*100)+'%'); },
  figura:j=>j.pin||0, dato:j=>'🎨'+Math.round((j.pin||0)*CELDA*CELDA)+' m²',
  robot(w,j,t,js,c){ const N=NIVEL[c.nivel]; if(t>(c.h||0)||hip((c.x||0)-j.x,(c.z||0)-j.z)<.6){ c.h=t+1.1+Math.random(); let m=-1e9; for(let i=0;i<(c.nivel==='facil'?4:c.nivel==='pro'?16:9);i++){ const x=(Math.random()-.5)*2*w.M.X, z=(Math.random()-.5)*2*w.M.Z; let s=0; for(let k=1;k<=6;k++){ const g=w.g[Math.floor((j.z+(z-j.z)*k/6+w.M.Z)/CELDA)*w.a+Math.floor((j.x+(x-j.x)*k/6+w.M.X)/CELDA)]; s+=g===j.eq+1?0:g?1.4:1; } s-=Math.abs(hip(x-j.x,z-j.z)-5)*.25; if(s>m){ m=s; c.x=x; c.z=z; } } const b=w.bo.find(b=>!b.q&&t>=b.t&&hip(b.x-j.x,b.z-j.z)<6); if(b){ c.x=b.x; c.z=b.z; } }
    const dx=c.x-j.x, dz=c.z-j.z, d=hip(dx,dz)||1; return {x:dx/d,z:dz/d,accion:!j.desc&&d>4&&Math.random()<.02}; }
};

/* ================= 5. captura la bandera ================= */
const bandera={id:'bandera',t:'🚩 Captura la bandera',i:'🚩',equipos:1,comp:.26,boton:{k:'pique',i:'💨',t:'PIQUE',v:9.6,dura:.38,espera:2.4},lim:n=>n>16?200:165, tope:5, pista:'Roba la bandera del otro lado y tráela a tu lado',
  crear(n,sem){ const c=campo(n), M={X:c.X+2,Z:c.Z}, r=suerte(sem), mu=[]; for(let i=0;i<(n>14?4:3);i++){ const x=2.2+r()*(M.X-8), z=(i+.5)/(n>14?4:3)*M.Z*2-M.Z+(r()-.5)*1.2, a=.5+r()*.5, b=.9+r()*.8; mu.push([x,z,a,b],[-x,-z,a,b]); } return {M,mu,go:[0,0],ba:[0,1].map(e=>({e,x:(e?1:-1)*(M.X-1.6),z:0,q:-1}))}; },
  salida:(w,k,n,eq)=>{ const f=Math.floor(k/8), q=Math.min(8,n-f*8); return {x:(eq?1:-1)*(w.M.X-4.4-f*1),z:q<2?1.5:((k%8)/(q-1)-.5)*w.M.Z*1.6,ang:eq?PI:0}; },
  suelo:()=>0, casa:(w,e)=>({x:(e?1:-1)*(w.M.X-1.6),z:0}),
  choca(w,j){ const X=w.M.X-.3, Z=w.M.Z-.3; j.x=lim(j.x,-X,X); j.z=lim(j.z,-Z,Z); for(const [x,z,a,b] of w.mu){ const dx=j.x-x, dz=j.z-z, px=a+.3-Math.abs(dx), pz=b+.3-Math.abs(dz); if(px>0&&pz>0){ if(px<pz) j.x=x+Math.sign(dx||1)*(a+.3); else j.z=z+Math.sign(dz||1)*(b+.3); } }
    /* nadie se puede quedar cuidando pegado a su propia bandera */
    const c=this.casa(w,j.eq), dx=j.x-c.x, dz=j.z-c.z, d=hip(dx,dz); if(d<2.6){ j.x=c.x+(d>.01?dx/d:(j.eq?-1:1))*2.6; j.z=c.z+(d>.01?dz/d:0)*2.6; } },
  paso(w,js,t,dt,x){
    for(const b of w.ba){ const j=b.q>=0?js[b.q]:null; if(j){ if(j.lleva!==1){ b.q=-1; continue; } b.x=j.x; b.z=j.z; if(b.x*(j.eq?1:-1)>.6){ w.go[j.eq]++; j.go=(j.go||0)+1; j.lleva=0; b.q=-1; Object.assign(b,this.casa(w,b.e)); x.ev('p',j.i,j.eq); x.rotulo(`🚩 ¡Punto de ${x.nom(j)}!`); x.hablar('punto',1); } }
      else{ Object.assign(b,this.casa(w,b.e)); const o=js.find(j=>j.eq!==b.e&&!(j.preso>t)&&hip(j.x-b.x,j.z-b.z)<1.15); if(o){ o.lleva=1; b.q=o.i; x.ev('r',o.i); x.rotulo(`🚩 ¡${x.nom(o)} tiene la bandera!`); x.hablar('robo'); } } }
    for(const j of parejo(js,t)){ if(j.preso>t) continue; const f=j.eq?1:-1; if(j.x*f>-.15) continue; /* está en el lado rival */ const o=js.find(o=>o.eq!==j.eq&&!(o.preso>t)&&hip(o.x-j.x,o.z-j.z)<.88); if(o){ o.to=(o.to||0)+1; if(j.lleva) x.rotulo(`🖐️ ¡${x.nom(o)} salvó la bandera!`); j.lleva=0; x.ev('t',j.i,o.i,o.i); x.lleva(j,{x:f*(w.M.X-3.4),z:(j.i%2?1:-1)*(w.M.Z*.55),ang:j.eq?PI:0,preso:t+2.6}); } }
    if(Math.max(...w.go)>=this.tope) return t+1.8; return 0; },
  paq:w=>({g:w.go,b:w.ba.map(b=>b.q)}), rec(w,d){ w.go=d.g; d.b.forEach((q,i)=>w.ba[i].q=q); },
  goles:w=>w.go.slice(), figura:j=>(j.go||0)*3+(j.to||0), dato:j=>`🚩${j.go||0} 🖐️${j.to||0}`,
  robot(w,j,t,js,c){ const N=NIVEL[c.nivel]; if(c.rol===undefined) c.rol=(j.k??j.i)%5%2?0:1; if(t<(c.h||0)&&c.m) return {...c.m}; c.h=t+N.ojo*.6; const f=j.eq?1:-1, mia=w.ba[j.eq], suya=w.ba[1-j.eq], int=js.filter(o=>o.eq!==j.eq&&!(o.preso>t)&&o.x*f>-.5); let x,z;
    const cerca=int.sort((a,b)=>(hip(a.x-j.x,a.z-j.z)-(a.lleva?5:0))-(hip(b.x-j.x,b.z-j.z)-(b.lleva?5:0)))[0]; if(j.lleva){ x=f*3; z=j.z*.8; } else if(cerca&&(!c.rol&&1||cerca.lleva&&hip(cerca.x-j.x,cerca.z-j.z)<7)&&j.x*f>-1){ x=cerca.x+cerca.vx*.25; z=cerca.z+cerca.vz*.25; } else if(c.rol&&suya.q<0){ x=suya.x; z=suya.z; } else{ x=f*w.M.X*.45; z=Math.sin(t*.6+j.i*2)*w.M.Z*.6; }
    let dx=x-j.x, dz=z-j.z, d=hip(dx,dz)||1; dx/=d; dz/=d; if(j.x*f<-.2||j.x*f<1&&dx*f<0) for(const o of js){ if(o.eq===j.eq||o.preso>t) continue; const ex=j.x-o.x, ez=j.z-o.z, e=hip(ex,ez); if(e<3.4){ const q=(3.4-e)*.62/(e||1); dx+=ex*q; dz+=ez*q; } }
    for(const [mx,mz,a,b] of w.mu){ const ex=j.x-mx, ez=j.z-mz; if(Math.abs(ex)<a+.75&&Math.abs(ez)<b+.75&&dx*ex<0) dz+=(ez>=0?1:-1)*1.3; } dx+=(Math.random()-.5)*N.err; dz+=(Math.random()-.5)*N.err;
    c.m={x:dx,z:dz}; return {...c.m,accion:!j.desc&&(j.lleva||j.x*f<-1&&Math.random()<.3)}; }
};

/* ================= 6. fútbol con carros ================= */
const futbol={id:'futbol',t:'⚽ Fútbol con carros',i:'⚽',equipos:1,carro:1,comp:.2,boton:{k:'turbo',i:'🚀',t:'TURBO',v:17.5,dura:.75,espera:2.6},lim:n=>n>16?210:180, tope:5, pista:'Empuja el balón gigante al arco del otro equipo',
  crear(n,sem){ const M=n>22?{X:29,Z:19}:n>14?{X:26,Z:17}:n>7?{X:22,Z:14}:{X:18,Z:11.5}; M.A=n>14?5.6:4.6; M.H=3.6; return {M,go:[0,0],b:{x:0,y:BALON+2.5,z:0,vx:0,vy:0,vz:0},seq:0,ack:{},pausa:0}; },
  salida:(w,k,n,eq)=>{ const f=Math.floor(k/5), q=Math.min(5,n-f*5); return {x:(eq?1:-1)*(w.M.X*.42+f*3.1),z:q<2?0:((k%5)/(q-1)-.5)*w.M.Z*1.25,ang:eq?PI:0}; },
  suelo:()=>0,
  paso(w,js,t,dt,x){ if(w.pausa){ volarBalon(w.b,w.M,dt); if(t>w.pausa){ w.pausa=0; if(Math.max(...w.go)>=this.tope) return t; Object.assign(w.b,{x:0,y:BALON+2.5,z:0,vx:0,vy:0,vz:0}); w.seq++; js.forEach(j=>x.lleva(j,j.ini)); x.ev('s',0); } return 0; }
    const g=volarBalon(w.b,w.M,dt); for(const j of parejo(js,t)) if(x.mio(j)){ const r=patear(w.b,j); if(r){ this.tocó(w,j,t); w.seq++; if(r>4) x.ev('q',j.i,Math.round(r)); } }
    if(g>=0){ w.go[g]++; const u=w.ult?.filter(a=>js[a].eq===g).pop(); const j=u===undefined?null:js[u]; if(j) j.go=(j.go||0)+1; w.pausa=t+2.8; x.ev('g',j?j.i:-1,g); x.rotulo(j?`⚽ ¡Goool de ${x.nom(j)}!`:'⚽ ¡Goool!'); x.hablar('gol',1); } return 0; },
  tocó(w,j){ j.toq=(j.toq||0)+1; w.ult=(w.ult||[]).filter(a=>a!==j.i).slice(-6); w.ult.push(j.i); },
  paq:(w,t)=>({g:w.go,b:['x','y','z','vx','vy','vz'].map(k=>Math.round(w.b[k]*100)),s:w.seq,a:w.ack,p:w.pausa?1:0}),
  goles:w=>w.go.slice(), figura:j=>(j.go||0)*4+Math.min(3,(j.toq||0)*.1), dato:j=>`⚽${j.go||0}`,
  robot(w,j,t,js,c){ const N=NIVEL[c.nivel], f=j.eq?-1:1, b=w.b, G=w.M.X*f, e=js.filter(o=>o.eq===j.eq).sort((p,q)=>hip(p.x-b.x,p.z-b.z)-hip(q.x-b.x,q.z-b.z)), k=e.indexOf(j); let x,z; const ta=lim(hip(b.x-j.x,b.z-j.z)/14,0,.9), bx=b.x+b.vx*ta*.7, bz=b.z+b.vz*ta*.7;
    if(k===0||k===1&&e.length>3||k===2&&e.length>7){ const a=Math.atan2(0-bz,G-bx), dx=j.x-bx, dz=j.z-bz, d=hip(dx,dz), al=Math.cos(Math.atan2(-dz,-dx)-a); if(al>.72||d>9){ x=bx+Math.cos(a)*1.5*(al>.72?1:-1); z=bz+Math.sin(a)*1.5*(al>.72?1:-1); } else{ const l=Math.sign(dx*Math.sin(a)-dz*Math.cos(a))||1; x=bx-Math.cos(a)*3.4+Math.sin(a)*l*2.6; z=bz-Math.sin(a)*3.4-Math.cos(a)*l*2.6; } }
    else{ const q=(k-1)/Math.max(1,e.length-1); x=bx*.45-G*(.25+.5*q); z=bz*.55+Math.sin(j.i*2.4)*w.M.Z*.4*(1-q*.4); }
    const dx=x-j.x+(Math.random()-.5)*N.err*5, dz=z-j.z+(Math.random()-.5)*N.err*5, d=hip(dx,dz)||1, m=Math.min(1,d/2.2); return {x:dx/d*m,z:dz/d*m,accion:!j.desc&&d>5&&Math.abs(giro(Math.atan2(dz,dx)-j.ang))<.35&&Math.random()<(c.nivel==='facil'?.01:.05)}; }
};

/* fútbol: el equipo con uno menos defiende un arco más angosto */
const arcos=w=>{ if(w.M?.A&&w.tam) w.M.As=[0,1].map(e=>Math.max(2.1,w.M.A*(w.tam[e]<w.tam[1-e]?Math.max(.5,Math.pow(w.tam[e]/w.tam[1-e],1.7)):1))); };
/* equipos impares: el que tiene uno menos corre un poquito más y recarga antes */
const ventaja=(D,w,eq)=>D.comp&&w.tam&&w.tam[eq]<w.tam[1-eq]?Math.pow(w.tam[1-eq]/Math.max(1,w.tam[eq]),D.comp*(D.id==='bandera'&&w.tam[eq]<2?2.4:1)):1;
const JUEGOS={}; for(const d of [obst,rey,pisos,colores,bandera,futbol]) JUEGOS[d.id]=d;
G.ARENA={JUEGOS,arcos,ventaja,mover:mueveUno,nuevo,poner,NIVEL,lim,giro,suerte,volarBalon,patear,VEL,ANCHO,HEX,PISO,TARDA,CELDA,CARRO,BALON,ISLA};
if(typeof module!=='undefined') module.exports=G.ARENA;
})(typeof window!=='undefined'?window:globalThis);
