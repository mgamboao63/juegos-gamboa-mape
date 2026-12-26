/* Banderas: los mismos 100 países de "Países y capitales", en el mismo orden. Los dibujos son del proyecto libre flag-icons. */
(function(){
const P=window.PREGUNTAS, C={
'🌎 América':'mx us ca gt bz hn sv ni cr pa cu do ht jm co ve ec pe br bo py cl ar uy',
'🏰 Europa':'es fr it pt de gb ie nl be ch at gr ru pl ua se no fi dk is cz hu ro bg hr rs sk si lu mc',
'🏯 Asia':'cn jp in kr kp th vn ph id my sg pk af ir iq sa ae qa tr sy lb jo np bd mn kh kz',
'🦁 África y Oceanía':'eg ma dz tn ly za ng ke et gh sn ao cm mz mg zw au nz fj'};
window.CODIGOS={}; P.banderas={};
for(const [cat,l] of Object.entries(C)){
  P.banderas[cat]=P.paises[cat].map(x=>x.split('~')[0]);
  l.split(' ').forEach((c,i)=>window.CODIGOS[P.banderas[cat][i]]=c);
}
window.bandera=p=>`https://cdn.jsdelivr.net/npm/flag-icons@7.2.3/flags/4x3/${window.CODIGOS[p]}.svg`;
})();
