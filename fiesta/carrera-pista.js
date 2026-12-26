/* Circuito de velocidad: la pista y cómo se mueven los carros (sin dibujos, para poder probarlo aparte).
   Cada carro se guarda como: s = metros recorridos, l = qué tan a un lado va, rel = hacia dónde apunta respecto a la pista.
   Así nadie puede ir en reversa ni inventarse vueltas. */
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
const giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
const T=R.map((p,i)=>{const a=R[(i+N-1)%N],b=R[(i+1)%N];return{x:p[0],z:p[1],a:Math.atan2(b[1]-a[1],b[0]-a[0])};});
T.forEach((p,i)=>p.k0=giro(T[(i+3)%N].a-T[(i+N-3)%N].a)/(6*L/N));
T.forEach((p,i)=>{let s=0;for(let j=-4;j<=4;j++)s+=T[(i+j+N)%N].k0;p.k=s/9;});
/* punto de la pista a los s metros y l de lado (l positivo = derecha de quien maneja) */
function en(s,l=0){
  const f=((s%L)+L)%L*N/L, i=Math.floor(f)%N, t=f-Math.floor(f), p=T[i], q=T[(i+1)%N], a=p.a+giro(q.a-p.a)*t;
  return {x:p.x+(q.x-p.x)*t-Math.sin(a)*l, z:p.z+(q.z-p.z)*t+Math.cos(a)*l, a, k:p.k+(q.k-p.k)*t};
}
const VMAX=75, LADO=MEDIO-1.9;
const parrilla=i=>({s:-9-i*8,l:i%2?4.2:-4.2});
const nuevo=i=>({...parrilla(i),v:0,rel:0,dir:0,turbo:0,escudo:0,giro:0,rebufo:0,golpe:0,choque:0});
/* velocidad cómoda para la curva que viene */
const vCurva=k=>Math.min(VMAX,Math.sqrt(30/Math.max(.0001,Math.abs(k))));
/* qué tan fuerte gira (rm) y cuánto lo empuja la curva hacia afuera (emp). Pasado de velocidad, el timón no alcanza */
function fuerzas(c,k){
  const rm=.3+.22*Math.max(0,1-c.v/VMAX), q=c.v*c.v*Math.abs(k)/30;
  return {rm,q,emp:Math.sign(k)*Math.min(1.5,.5*q)*rm*(c.facil?.4:1)};
}
/* mueve un carro dt segundos. m = {g: -1 izquierda … 1 derecha, freno}. extra = ventaja o desventaja de velocidad */
function mover(c,m,dt,extra=0){
  const p=en(c.s), k=p.k;
  for(const x of ['turbo','escudo','giro','golpe']) c[x]=Math.max(0,c[x]-dt);
  let tope=VMAX*(1+extra+(c.rebufo?.07:0)+(c.turbo?.36:0)); if(c.giro) tope*=.3; else if(c.golpe) tope*=.8;
  const freno=m.freno||(c.facil&&c.v>vCurva(en(c.s+c.v*.55).k)*1.5);   // al principiante le frena solo
  const ac=freno?-60:c.v<tope?(c.turbo?48:27)*(1-.55*c.v/tope):-34;
  c.v=Math.max(freno?14:0,c.v+ac*dt); if(ac>0&&c.v>tope) c.v=tope;
  const f=fuerzas(c,k);
  c.rel+=((c.giro?0:m.g)*f.rm-c.rel)*Math.min(1,5.5*dt);
  c.dir+=(c.rel-f.emp-c.dir)*Math.min(1,9*dt); c.derrape=f.q>1.7;
  c.s+=c.v*Math.cos(c.dir)/Math.max(.4,1-k*c.l)*dt; c.l+=c.v*Math.sin(c.dir)*dt; c.choque=0;
  if(Math.abs(c.l)>LADO){
    const w=Math.sign(c.l), h=Math.sin(Math.abs(c.dir)); c.l=w*LADO;
    if(c.dir*w>0){ if(h>.09&&!c.golpe){ c.choque=h; c.v*=1-Math.min(.55,.12+h*1.2)*(c.facil?.6:1); c.golpe=.6; } else c.v*=1-.7*dt; c.dir*=-.2; }
  }
  return c;
}
/* choque suave entre dos carros: a es el propio */
function tropiezo(a,b){
  const ds=b.s-a.s, dl=b.l-a.l;
  if(Math.abs(ds)>7||Math.abs(dl)>3.6) return 0;
  a.l-=(Math.sign(dl)||1)*(3.7-Math.abs(dl))*.35;
  if(Math.abs(ds)>4.5&&!a.golpe){ if(ds>0){ if(a.v>b.v) a.v=b.v*.93; } else a.v+=5; a.golpe=.25; return 1; }
  return 0;
}
/* robots: siguen la pista con su carril y su nivel */
function robot(c,b,t,dt,extra){
  const k=en(c.s+c.v*.6).k, quiere=Math.max(-8,Math.min(8,Math.sign(k)*Math.min(1,Math.abs(k)*40)*4+Math.sin(t*.35+b.fase)*4.5)), f=fuerzas(c,en(c.s).k);
  const g=Math.max(-1,Math.min(1,(Math.max(-.2,Math.min(.2,(quiere-c.l)*.05))+f.emp)/f.rm));
  mover(c,{g,freno:c.v>vCurva(k)*1.3*b.nivel},dt,extra+(b.nivel-1));
}
const CAJAS=[]; for(let s=90;s<L-60;s+=165) for(const l of [-7.5,-2.5,2.5,7.5]) CAJAS.push({s,l});
G.PISTA={L,N,MEDIO,LADO,VMAX,T,en,giro,nuevo,parrilla,mover,tropiezo,robot,vCurva,CAJAS};
})(typeof window==='undefined'?globalThis:window);
