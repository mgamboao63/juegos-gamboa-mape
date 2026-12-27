/* Circuito de velocidad: la pista y cómo se mueven los carros (sin dibujos, para poder probarlo aparte).
   Cada carro se guarda como: s = metros recorridos, l = qué tan a un lado va, rel = hacia dónde apunta respecto a la pista,
   vx/vy = velocidad hacia adelante y de lado, w = qué tan rápido está girando. Todos, gente y robots, usan la misma física. */
(function(G){
const RUTA=[[.38,.91],[.54,.91],[.68,.87],[.83,.78],[.94,.66],[.88,.54],[.72,.65],[.59,.76],[.48,.78],[.43,.68],[.40,.52],[.47,.44],[.61,.35],[.91,.29],[.82,.07],[.64,.05],[.48,.14],[.36,.23],[.25,.27],[.21,.33],[.08,.43],[.19,.58],[.16,.68],[.10,.78],[.08,.88],[.18,.91],[.28,.91]].map(p=>[p[0]*22000,p[1]*14000]);
const N=1100, L=2200, MEDIO=12;           // tramos, metros por vuelta y media pista
const largo=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+Math.hypot(q[0]-p[0],q[1]-p[1]);},0);
function curva(P,m){
  const o=[],n=P.length;
  for(let i=0;i<n;i++){ const [a,b,c,d]=[P[(i-1+n)%n],P[i],P[(i+1)%n],P[(i+2)%n]];
    for(let k=0;k<m;k++){ const t=k/m; o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))); } }
  return o;
}
function repartir(P,n){
  const T=largo(P), o=[]; let i=0, ac=0;
  for(let k=0;k<n;k++){ const d=T*k/n;
    for(;;){ const p=P[i%P.length], q=P[(i+1)%P.length], l=Math.hypot(q[0]-p[0],q[1]-p[1]);
      if(ac+l>=d){ const t=(d-ac)/l; o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]); break; } ac+=l; i++; } }
  return o;
}
let R=repartir(curva(RUTA,40),N);
for(let k=0;k<700;k++) R=R.map((p,i)=>{const a=R[(i+N-1)%N],b=R[(i+1)%N];return[p[0]*.5+(a[0]+b[0])*.25,p[1]*.5+(a[1]+b[1])*.25];});   // curvas suaves
R=repartir(R,N);
{ const e=L/largo(R), cx=R.reduce((n,p)=>n+p[0],0)/N, cz=R.reduce((n,p)=>n+p[1],0)/N; R=R.map(p=>[(p[0]-cx)*e,(p[1]-cz)*e]); }
/* eses rápidas en las rectas largas: [desde, hasta, cuánto se abre, cuántas ondas] */
const ESES=[[1395,1755,8.6,2],[925,1120,6.2,1],[120,322,6.5,1]];
{ const A=R.map((p,i)=>{const a=R[(i+N-1)%N],b=R[(i+1)%N];return Math.atan2(b[1]-a[1],b[0]-a[0]);});
  R=R.map((p,i)=>{ const s=i*L/N, e=ESES.find(e=>s>e[0]&&s<e[1]); if(!e) return p; const x=(s-e[0])/(e[1]-e[0]), d=e[2]*Math.sin(x*6.2832*e[3])*Math.min(1,Math.sin(x*3.1416)*1.6)**2; return [p[0]-Math.sin(A[i])*d,p[1]+Math.cos(A[i])*d]; });
  R=repartir(R,N); const e=L/largo(R); R=R.map(p=>[p[0]*e,p[1]*e]); }
const giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
const T=R.map((p,i)=>{const a=R[(i+N-1)%N],b=R[(i+1)%N];return{x:p[0],z:p[1],a:Math.atan2(b[1]-a[1],b[0]-a[0])};});
T.forEach((p,i)=>p.k0=giro(T[(i+3)%N].a-T[(i+N-3)%N].a)/(6*L/N));
T.forEach((p,i)=>{let s=0;for(let j=-4;j<=4;j++)s+=T[(i+j+N)%N].k0;p.k=s/9;});
/* punto de la pista a los s metros y l de lado (l positivo = derecha de quien maneja) */
function en(s,l=0){
  const f=((s%L)+L)%L*N/L, i=Math.floor(f)%N, t=f-Math.floor(f), p=T[i], q=T[(i+1)%N], a=p.a+giro(q.a-p.a)*t;
  return {x:p.x+(q.x-p.x)*t-Math.sin(a)*l, z:p.z+(q.z-p.z)*t+Math.cos(a)*l, a, k:p.k+(q.k-p.k)*t};
}
const VMAX=88, FUERZA=1010, TIRON=19.5, MURO=19, BORDE=13.3;            // velocidad tope, dónde está el muro y dónde acaba el piano
const MANO=.25, SOSTEN=.18, ORILLA=.003, PULSO=.6;   // ayudas del timón: solo afinan lo que hace la persona; las curvas no se toman solas
const EJE=3.4, DEL=1.65, TRA=1.75, INERCIA=3.1, PUNTA=4.4, COLA=-3.3, ANCHO=1.85;
const parrilla=i=>({s:-9-i*8,l:i%2?4.2:-4.2});
const nuevo=i=>({...parrilla(i),v:0,vx:0,vy:0,w:0,rel:0,vs:0,vl:0,gas:0,fre:0,vol:0,ax:0,ay:0,turbo:0,escudo:0,giro:0,rebufo:0,golpe:0,corte:0,choque:0,parado:0,fuera:0,piano:0,patina:0,dano:0});
const lim=(x,a,b)=>x<a?a:x>b?b:x;
/* agarre de las llantas: a más velocidad, el aire aprieta el carro contra el piso */
const agarre=v=>32+.0034*v*v;

/* ---------- trazada ideal: calculada aparte (probando qué línea da la vuelta más rápida), un punto cada 20 m ---------- */
const NUDOS=[/*N*/4.6,4.9,5.1,5.5,5.1,4,1.6,-3.3,-8.8,-9.2,-8.8,-5.7,0.2,4.7,5,1.1,-1.8,-3,-5.4,-8.1,-9.2,-9.2,-9.2,-8.4,-6.4,-5.6,-6,-7.2,-8,-8.7,-9.2,-8.3,-5.5,-1.4,2.9,6.6,8.7,9.2,9,8.5,8.7,9.1,9.2,8.3,6.5,5.6,6.1,5.3,3.9,4.5,5.9,7.2,9.2,9.2,7.6,1.6,-0.9,-2.9,-6.2,-8.9,-9.2,-7.5,-5,-3.3,-2.8,-2.6,-2.7,-2.5,-2.7,-1.5,-1.4,-3.2,-6.4,-8.4,-4.9,2.7,8.1,9.2,8.6,6.2,3,1.4,1.6,2.9,5.6,6,5.3,3.6,0.5,-5.3,-9.2,-8.7,-3.2,3.2,8.4,9.2,5.9,0.8,-2.5,-6.5,-9.2,-8.5,-3.8,0.2,2,2.8,3,3.5,3.9,4.2/*F*/], PASO=L/N, KL=new Float64Array(N), VEL=new Float64Array(N), VCURVA=new Float64Array(N), LINEA=new Float64Array(N);
function perfil(nudos){
  const m=nudos.length, X=new Float64Array(N), Z=new Float64Array(N), e=5;
  for(let i=0;i<N;i++){ const f=i*m/N, j=Math.floor(f), u=f-j, a=nudos[(j-1+m)%m],b=nudos[j%m],c=nudos[(j+1)%m],d=nudos[(j+2)%m], q=T[i];
    LINEA[i]=.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u); X[i]=q.x-Math.sin(q.a)*LINEA[i]; Z[i]=q.z+Math.cos(q.a)*LINEA[i]; }
  /* velocidad máxima en cada punto, contando que hay que alcanzar a frenar y a acelerar */
  for(let i=0;i<N;i++){ const a=(i-e+N)%N,c=(i+e)%N, x1=X[i]-X[a],z1=Z[i]-Z[a],x2=X[c]-X[i],z2=Z[c]-Z[i], l1=Math.hypot(x1,z1), l2=Math.hypot(x2,z2);
    KL[i]=Math.asin(Math.max(-1,Math.min(1,(x1*z2-z1*x2)/(l1*l2))))*2/(l1+l2); const k=Math.abs(KL[i]); VCURVA[i]=VEL[i]=k<.0075?VMAX:Math.min(VMAX,Math.sqrt(27*.93/Math.max(1e-4,k-.0032*.93))); }
  for(let i=N*2-1;i>=0;i--){ const a=i%N,b=(i+1)%N; VEL[a]=Math.min(VEL[a],Math.sqrt(VEL[b]*VEL[b]+2*24*PASO)); }
  let tt=0; for(let i=0;i<N*2;i++){ const a=i%N,b=(i+1)%N,v=VEL[a]; VEL[b]=Math.min(VEL[b],Math.sqrt(v*v+2*Math.max(.2,Math.min(TIRON,FUERZA/Math.max(8,v))-.00147*v*v-.5)*PASO)); if(i>=N) tt+=Math.hypot(X[b]-X[a],Z[b]-Z[a])/v; }
  return tt;
}
perfil(NUDOS);
const TIEMPO=new Float64Array(N+1); for(let i=0;i<N;i++) TIEMPO[i+1]=TIEMPO[i]+PASO/VEL[i];
const idx=s=>Math.floor((((s%L)+L)%L)/PASO)%N;
const vIdeal=s=>VEL[idx(s)], linea=s=>LINEA[idx(s)];
/* segundos que tardaría la vuelta perfecta en llegar a s */
const ideal=s=>Math.floor(s/L)*TIEMPO[N]+TIEMPO[idx(s)];

/* ---------- física ---------- */
const alTimon=v=>Math.min(.55,Math.atan(EJE*agarre(v)/Math.max(30,v*v))+.13);
const goma=x=>Math.sin(1.45*Math.atan(9*x));          // la llanta agarra hasta cierto ángulo y luego patina
/* m = {g: -1 izquierda … 1 derecha, gas: 0…1, freno: 0…1}.  op = {ayuda: 0…1, extra: fuerza de más} */
function mover(c,m,dt,op={}){
  c.choque=0; const n=Math.max(1,Math.ceil(dt*125)), h=dt/n, s0=c.s;
  for(let i=0;i<n;i++) paso(c,m,h,op);
  c.v=Math.max(0,c.vx); c.vs=(c.s-s0)/dt; return c;
}
function paso(c,m,h,op){
  const p=en(c.s), k=p.k, facil=c.facil?1:0;
  for(const x of ['turbo','escudo','giro','golpe','corte']) if(c[x]) c[x]=Math.max(0,c[x]-h);
  let mg=m.g, gas=m.gas?1:0, fre=m.freno?1:0;
  const suelo=c.vx, vv=Math.max(suelo,0), vel=c.rel+(suelo>4?Math.atan2(c.vy,suelo):0);
  if(facil){ /* principiante: frena y levanta solo antes de las curvas */
    const v0=vIdeal(c.s+vv*.3), v=v0*(v0>VMAX*.88?.8:.7); if(vv>v*1.05) { fre=1; gas=0; } else if(vv>v) gas=0; }
  /* los pedales y el timón tienen recorrido, no son interruptores */
  c.gas+=lim(gas-c.gas,-9*h,5*h); c.fre+=lim(fre-c.fre,-14*h,8*h); c.vol+=(mg-c.vol)*Math.min(1,(Math.abs(mg)>Math.abs(c.vol)?7.5:12)*h);
  const al=Math.abs(c.l); c.fuera=al>BORDE?1:0; c.piano=al>11.3&&!c.fuera?1:0;
  const G=agarre(vv)*(c.fuera?.52:c.piano?.95:1)*(c.giro?.42:1);
  /* adelante y atrás */
  let em=0, fr=0; const mov=Math.min(1,Math.abs(suelo)/3)*Math.sign(suelo);
  if(suelo>-1) em=c.gas*Math.min(TIRON,FUERZA*(1+(op.extra||0))*(c.turbo?1.9:1)/Math.max(8,vv)); else em=c.gas*14;
  if(c.turbo) em+=6*c.gas;
  if(c.corte) em*=.25;                                             // un golpe duro apaga el motor un momento
  em=Math.min(em,G*.62);                                           // tracción
  if(c.fre>.02){ if(suelo>.6) fr=Math.min(31,G*.9)*c.fre; else{ c.parado+=h; if(c.parado>.35&&suelo>-7) em=-9*c.fre; } } else c.parado=0;
  const aire=.00147*vv*vv*(c.rebufo?.62:1)*(c.dano?1.04:1), motor=(1-c.gas)*3.6*mov, tierra=(c.fuera?3.8+vv*.3:0)*mov;
  const ax=em-fr*Math.min(1,Math.abs(suelo)/1)-aire-.5*mov-motor-tierra;
  /* el peso se va adelante al frenar y atrás al acelerar */
  const pf=lim(.485-(em-fr)*.0042,.36,.63), Cf=G*pf, Cr=G*(1-pf);
  const Ff=Math.sqrt(Math.max(Cf*Cf*.12,Cf*Cf-(fr*.62)**2)), Fr=Math.sqrt(Math.max(Cr*Cr*.12,Cr*Cr-(fr*.38+Math.max(0,em)*.72)**2));
  /* dirección: las curvas las toma la persona. Sin girar, el carro sigue derecho y se sale;
     solo en plena recta, al soltar, se acomoda suavecito. La ayuda para niños sí sigue la pista */
  const quieto=1-Math.min(1,Math.abs(mg)*3), tm=alTimon(vv); let d=c.vol*tm*(facil?.5:1);
  if(facil) d+=EJE*en(c.s+vv*.12).k*.97+lim(-vel*.6,-tm*.7,tm*.7);
  else{ /* el pulso firme solo existe mientras la persona maneja: si suelta el timón en una curva, a los instantes sigue derecho y se sale */
    c.pulso=Math.abs(mg)>.1?Math.min(1,(c.pulso||0)+6*h):Math.max(0,(c.pulso||0)-h/PULSO); const A=Math.max(c.pulso,1-Math.abs(k)*260);
    if(A>0) d+=A*(EJE*en(c.s+vv*.12).k*MANO-lim(vel*(SOSTEN+.5*quieto),-tm*.7,tm*.7)); }
  d-=Math.sign(c.l)*Math.max(0,al-8)*(facil?.006:ORILLA)*(mg*c.l>0?.3:1);
  if(facil) d+=lim((linea(c.s+vv*.5)-c.l)*.012,-.05,.05)*(1-Math.abs(mg)*.7);
  d=lim(d,-.58,.58); c.dir=d;
  const q=lim((suelo-3)/5,0,1);
  let wdot=0, vyd=0, af=0, ar=0;
  if(q>0){
    af=Math.atan2(c.vy+DEL*c.w,suelo)-d; ar=Math.atan2(c.vy-TRA*c.w,suelo);
    if(!c.giro){ const cs=lim(ar,-.5,.5); if(Math.abs(cs)>.1) af-=(cs-Math.sign(cs)*.1)*(facil?1.1:.75); }   // contravolante
    const Fyf=-Ff*goma(af), Fyr=-Fr*goma(ar);
    wdot=(DEL*Fyf*Math.cos(d)-TRA*Fyr)/INERCIA*1.0; vyd=Fyf*Math.cos(d)+Fyr-suelo*c.w;
    if(!c.giro){ const wr=lim(suelo*d/EJE,-G/Math.max(6,suelo),G/Math.max(6,suelo)); wdot-=(c.w-wr)*(facil?5:2.2); }
    c.ay=Fyf+Fyr; c.vx-=(Math.abs(Fyf*Math.sin(d))+Math.max(0,Math.abs(af)-.2)*26)*h*q*.8;   // girar de más arrastra las llantas y frena
  } else c.ay=0;
  const wk=suelo*Math.tan(d)/EJE;                                   // muy despacio rueda sin patinar
  c.w+=wdot*h*q+(wk-c.w)*(1-q)*Math.min(1,(c.giro?1:10)*h); c.vy+=vyd*h*q-c.vy*(1-q)*Math.min(1,8*h);
  c.vx+=(ax+c.vy*c.w)*h; if(suelo>0&&c.vx<0&&em<=0&&c.parado<.35) c.vx=0;
  c.w=lim(c.w,-7.5,7.5); c.ax+=(ax-c.ax)*Math.min(1,14*h);
  c.patina=Math.max(Math.abs(ar)>.17||c.giro?Math.min(1,Math.abs(ar)*3):0,Math.abs(af)>.36&&vv>16?.5:0,fr>27&&vv>18&&c.fre>.97&&Math.abs(d)>.22?.4:0)*(vv>9||Math.abs(c.vy)>5?1:0);
  /* si quedó atravesado, el piloto lo endereza */
  if(!c.giro&&Math.abs(c.rel)>.75&&Math.hypot(c.vx,c.vy)<15){ c.w+=(-Math.sign(c.rel)*2.3-c.w)*Math.min(1,7*h); }
  /* de lo que siente el carro a lo que avanza en la pista */
  const co=Math.cos(c.rel), si=Math.sin(c.rel), vt=c.vx*co-c.vy*si; c.vl=c.vx*si+c.vy*co;
  const ds=vt/Math.max(.2,1-k*c.l)*h; c.s+=ds; c.l+=c.vl*h; c.rel=giro(c.rel+c.w*h-k*ds);
  pared(c);
}
const pistaACarro=(c,vt,vl)=>{ const co=Math.cos(c.rel), si=Math.sin(c.rel); c.vx=vt*co+vl*si; c.vy=-vt*si+vl*co; c.vl=vl; };
/* golpe contra el muro: pega la esquina que llega primero, así el carro rebota y gira como debe */
function pared(c){
  if(Math.abs(c.l)<MURO-5) return;
  const co=Math.cos(c.rel), si=Math.sin(c.rel), z=Math.sign(c.l); let mx=-1e9, ex=0, ey=0;
  for(const x of [PUNTA,COLA]) for(const y of [-ANCHO,ANCHO]){ const e=(x*si+y*co)*z; if(e>mx){ mx=e; ex=x; ey=y; } }
  const hunde=Math.abs(c.l)+mx-MURO; if(hunde<=0) return;
  c.l-=z*hunde;
  const rn=ex*co-ey*si, rt=-(ex*si+ey*co), vt=c.vx*co-c.vy*si, vl=c.vx*si+c.vy*co, vn=(vl+c.w*rn)*z;
  if(vn<=0) return;
  const j=(vn>2?1.28:1)*vn/(1+rn*rn/5.2), des=vt+c.w*rt, jt=-Math.sign(des)*Math.min(.38*j+.02,Math.abs(des)*.4);
  c.w=lim(c.w+(-z*j*rn+jt*rt)/5.2,-5,5); const f=vn>3&&!c.golpe?1-Math.min(.85,vn*.07):1; if(vn>9&&!c.golpe) c.corte=Math.min(2,vn*.085);
  pistaACarro(c,(vt+jt)*f,vl-z*j);
  if(vn>2.2&&!c.golpe){ c.choque=Math.max(c.choque,vn); c.golpeX=ex; c.golpeY=ey; c.golpe=.25; if(vn>15) c.dano=1; }
}
/* choque entre dos carros: cada quien calcula lo que le toca. b necesita s,l,rel,vs,vl */
const cerca=(a,b)=>{ const d=((b.s-a.s)%L+L*1.5)%L-L/2; return d; };
function tropiezo(a,b,ambos){
  const dx=cerca(a,b); if(Math.abs(dx)>9) return 0; const dy=b.l-a.l; if(Math.abs(dy)>9) return 0;
  const M=(PUNTA+COLA)/2, H=(PUNTA-COLA)/2, ca=Math.cos(a.rel), sa=Math.sin(a.rel), cb=Math.cos(b.rel), sb=Math.sin(b.rel);
  const Dx=dx+M*(cb-ca), Dy=dy+M*(sb-sa); let mejor=1e9, nx=0, ny=0;
  for(const [x,y] of [[ca,sa],[-sa,ca],[cb,sb],[-sb,cb]]){
    const ra=H*Math.abs(ca*x+sa*y)+ANCHO*Math.abs(-sa*x+ca*y), rb=H*Math.abs(cb*x+sb*y)+ANCHO*Math.abs(-sb*x+cb*y), d=Dx*x+Dy*y, o=ra+rb-Math.abs(d);
    if(o<=0) return 0; if(o<mejor){ mejor=o; const g=Math.sign(d)||1; nx=x*g; ny=y*g; } }
  /* punto de contacto: esquinas de uno que quedaron dentro del otro */
  let px=0,py=0,n=0;
  for(const [ox,oy,c1,s1,qx,qy,c2,s2] of [[0,0,ca,sa,dx,dy,cb,sb],[dx,dy,cb,sb,0,0,ca,sa]]) for(const x of [PUNTA,COLA]) for(const y of [-ANCHO,ANCHO]){
    const X=ox+x*c1-y*s1, Y=oy+x*s1+y*c1, u=(X-qx)*c2+(Y-qy)*s2, v=-(X-qx)*s2+(Y-qy)*c2; if(u<PUNTA+.2&&u>COLA-.2&&Math.abs(v)<ANCHO+.2){ px+=X; py+=Y; n++; } }
  if(n){ px/=n; py/=n; } else { px=dx/2; py=dy/2; }
  a.l-=ny*mejor*.5; a.s-=nx*mejor*.5; if(ambos){ b.l+=ny*mejor*.5; b.s+=nx*mejor*.5; }
  const vax=a.vx*ca-a.vy*sa, vay=a.vx*sa+a.vy*ca, bw=b.w||0, bx=px-dx, by=py-dy, vbx=ambos?b.vx*cb-b.vy*sb:b.vs||0, vby=ambos?b.vx*sb+b.vy*cb:b.vl||0;
  const rvx=(vax-a.w*py)-(vbx-bw*by), rvy=(vay+a.w*px)-(vby+bw*bx), vn=rvx*nx+rvy*ny; if(vn<=0) return 0;
  const ra=px*ny-py*nx, rb=bx*ny-by*nx, j=(vn>2?1.25:1)*vn/(2+ra*ra/5.2+rb*rb/5.2), tx=-ny, ty=nx, vt=rvx*tx+rvy*ty, jt=-Math.sign(vt)*Math.min(.3*j,Math.abs(vt)*.25);
  a.w=lim(a.w+(-j*ra+jt*(px*ty-py*tx))/5.2,-5,5); pistaACarro(a,vax-j*nx+jt*tx,vay-j*ny+jt*ty);
  if(ambos){ const vb=vbx, vc=vby; b.w=lim(b.w+(j*rb-jt*(bx*ty-by*tx))/5.2,-5,5); pistaACarro(b,vb+j*nx-jt*tx,vc+j*ny-jt*ty);
    if(vn>2&&!b.golpe){ b.choque=vn; b.golpeX=bx*cb+by*sb; b.golpeY=-bx*sb+by*cb; b.golpe=.25; if(vn>17) b.dano=1; } }
  if(vn>2&&!a.golpe){ a.choque=vn; a.golpeX=px*ca+py*sa; a.golpeY=-px*sa+py*ca; a.golpe=.25; if(vn>17) a.dano=1; }
  return vn;
}
/* disparo recibido: pierde agarre y se va en trompo */
function trompo(c){ c.giro=1.05; const z=Math.random()<.5?-1:1; c.w+=z*(3.2+Math.min(3,c.vx*.05)); c.vy+=z*c.vx*.06; }

/* ---------- robots: manejan con los mismos pedales y la misma física que la gente ---------- */
function robot(c,b,t,dt,otros,op){
  const v=Math.max(0,c.vx), La=7+v*.36, vel=c.rel+(v>4?Math.atan2(c.vy,v):0);
  /* si hay un carro adelante más lento, busca por dónde pasarlo */
  let quiere=0; if(otros) for(const o of otros){ if(o===c) continue; const d=cerca(c,o); if(d>4&&d<13+Math.max(0,v-o.vs)*1.4&&Math.abs(o.l-c.l)<4.4&&(v>o.vs-2)){ quiere=(o.l>0?-1:1)*5; break; } if(Math.abs(d)<8&&Math.abs(o.l-c.l)<5.2) quiere=(c.l>o.l?1:-1)*1.8; }
  b.lado=(b.lado||0)+(quiere-(b.lado||0))*Math.min(1,1.6*dt);
  const meta=lim(linea(c.s+La)*(b.estilo??1)+b.lado+Math.sin(t*.31+b.fase)*.9,-9.8,9.8);
  const er=Math.atan2(meta-c.l,La)-vel, kq=en(c.s+La*.45).k+2*Math.sin(er)/La, G=agarre(v)*(c.fuera?.52:1);
  const d=EJE*kq+.1*lim(kq*v*v/G,-1.2,1.2)-EJE*en(c.s+v*.12).k*MANO+vel*SOSTEN, g=lim(d/alTimon(v),-1,1);
  /* de vez en cuando se equivoca, como cualquiera */
  if(t>(b.error||4)){ b.error=t+5+Math.random()*12; b.tarde=t+.9; b.mal=Math.random()<.55?1.03+Math.random()*.06:.93; }
  /* todos llevan el mismo carro: en la recta van a fondo. Lo que cambia es qué tan bien toma cada uno las curvas */
  const vi=vIdeal(c.s+v*.1), vo=vi>VMAX*.93?199:vi*b.nivel*(t<(b.tarde||0)?b.mal:1);
  mover(c,{g,gas:v<vo?1:0,freno:v>vo*1.035+.4?1:0},dt,op);
}
/* qué tan bien manejan los rivales (el carro es idéntico): 1 sería la vuelta perfecta */
const RIVALES={facil:[.52,.57,.62,.66,.7],normal:[.66,.71,.76,.8,.84],pro:[.84,.88,.91,.94,.97]};
/* cajas de premio: solo en tres partes de la pista, siempre en recta */
const PUESTOS=[575,1440,2140], CAJAS=[]; for(const s of PUESTOS) for(const l of [-7.5,-2.5,2.5,7.5]) CAJAS.push({s,l});
G.PISTA={PUESTOS,perfil,RIVALES,MANO,SOSTEN,EJE,alTimon,L,N,MEDIO,MURO,BORDE,LADO:MURO-ANCHO,VMAX,T,LINEA,VEL,VCURVA,KL,PASO,TIEMPO,en,giro,nuevo,parrilla,mover,tropiezo,robot,trompo,vIdeal,linea,ideal,cerca,agarre,CAJAS};
})(typeof window==='undefined'?globalThis:window);
