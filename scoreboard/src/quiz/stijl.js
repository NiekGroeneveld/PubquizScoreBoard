// Visual building blocks of The Boys Quiz 2026: signature names, round
// portraits and the particle canvas. Taken over from the Kerstnacht and
// Vuurwerknacht design files, so the scoreboard and the quiz look the same.
import { naamplaat } from './naamplaat'
import { eigenLijst, SPELERS, wieIs } from './spelers'

const van = (id) => wieIs(id) || { id, naam: id, kleur: '#999999', licht: '#999999' }
const stil = matchMedia('(prefers-reduced-motion: reduce)')

const FONTS = [
  '400 40px "Press Start 2P"', '400 40px "Holtwood One SC"', '400 40px "Alfa Slab One"',
  '400 40px "Titan One"', 'italic 900 40px "Kanit"', '400 40px "Anton"',
  '900 40px "Cinzel Decorative"', '400 40px "Chango"', '400 40px "Playwrite NL"',
  'italic 800 40px "Bodoni Moda"', '400 40px "Jersey 10"', '400 40px "Limelight"', '900 40px "Orbitron"', '400 40px "Tilt Neon"', '700 40px "Familjen Grotesk"',
]

// Names are measured while drawing, so every font has to be in first.
export function laadLetters() {
  return Promise.race([
    Promise.all(FONTS.map((f) => document.fonts.load(f, 'Niek AZ09'))),
    new Promise((klaar) => setTimeout(klaar, 4000)),
  ])
}

// K: true for the Christmas edition (snow on the names, glass baubles).
// A: picture URLs by player id. kaal: no pictures, a name is a plate.
export function maakStijl(K, A, kaal) {
var ctx=document.createElement('canvas').getContext('2d');
function mt(t,font){ctx.font=font;return ctx.measureText(t).width}
var uid=0;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- signature names ---------- */
function txt(t,x,y,f,sz,at){return '<text x="'+x+'" y="'+y+'" font-family="'+f+'" font-size="'+sz+'" '+(at||'')+'>'+t+'</text>'}
function diep(n,stap,fn){var s='';for(var i=n;i>0;i--)s+='<g transform="translate(0 '+(i*stap)+')">'+fn+'</g>';return s}
function sneeuw(inner,u){return K?'<g filter="url(#sn'+u+')">'+inner+'</g>':''}
var N={
 niek:function(u){ // gamer: pixel letters, three lives, blinking cursor
  var f="'Press Start 2P'",w=mt('NIEK','400 150px "Press Start 2P"'),t=txt('NIEK',0,200,f,150),hart='';
  for(var i=0;i<3;i++)hart+='<path transform="translate('+(w-150+i*50)+' 0) scale(6)" fill="'+(i<2?'#FFF3E2':'#7E0710')+'" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/>';
  return{w:w+70,h:226,b:'<g fill="#FFF3E2" stroke="#FFF3E2" stroke-width="20" stroke-linejoin="round">'+t+'<g transform="translate(0 16)">'+t+'</g></g><g fill="#7E0710">'+diep(8,2,t)+'</g><g fill="#FF2D3A">'+t+'</g><g fill="#FF7B82" clip-path="url(#nk'+u+')">'+t+'</g><clipPath id="nk'+u+'"><rect x="0" y="40" width="999" height="66"/></clipPath>'+hart+'<rect class="cursor" x="'+(w-4)+'" y="176" width="62" height="24" fill="#FFF3E2"/>'+sneeuw(t,u)}},
 ivan:function(u){ // outdoor: painted trail sign
  var f="'Holtwood One SC'",w=mt('Ivan','400 132px "Holtwood One SC"'),W=w+190;
  var bord='<path d="M14 34 L'+(W-96)+' 26 L'+W+' 118 L'+(W-90)+' 212 L10 206 L20 160 L6 120 Z"/>',t=txt('Ivan',52,166,f,132);
  return{w:W+6,h:250,b:'<rect x="'+(W/2-60)+'" y="4" width="34" height="250" rx="6" fill="#6B4526"/><g fill="#8FB0FF" stroke="#8FB0FF" stroke-width="12" stroke-linejoin="round">'+bord+'</g><g fill="#0C1D4A">'+diep(5,2.2,bord)+'</g><g fill="#1F3F8F">'+bord+'</g><g fill="none" stroke="#3A5DB5" stroke-width="5" stroke-linecap="round"><path d="M34 62 Q200 50 '+(W-130)+' 60M26 184 Q240 196 '+(W-110)+' 186M'+(W-150)+' 92q46 26 0 54"/></g><g fill="#0A1738" transform="translate(0 6)">'+t+'</g><g fill="#FFF7E6">'+t+'</g><circle cx="'+(W-62)+'" cy="118" r="10" fill="#FFF7E6"/><circle cx="32" cy="120" r="7" fill="#0A1738"/>'+sneeuw(bord,u)}},
 thijs:function(u){ // football: club letters, swoosh, ball
  var f="'Alfa Slab One'",w=mt('THIJS','400 176px "Alfa Slab One"')+88,at='letter-spacing="10" stroke-linejoin="round"',t=function(s){return txt('THIJS',18,176,f,176,at+' '+s)};
  return{w:w+100,h:252,b:'<g>'+diep(5,2.4,t('stroke="#0C5A24" fill="#0C5A24" stroke-width="26"'))+t('stroke="#FFF7EE" fill="#FFF7EE" stroke-width="26"')+t('fill="#2FD15B"')+'</g><path d="M10 222 Q'+w/2+' 196 '+(w-6)+' 212 Q'+w/2+' 222 40 246 Z" fill="#2FD15B" stroke="#FFF7EE" stroke-width="7" paint-order="stroke"/><g transform="translate('+(w+44)+' 196)"><g stroke="#FFF7EE" stroke-width="7" stroke-linecap="round" opacity=".85"><path d="M-66 -96L-46 -66M-34 -112L-22 -76M-88 -66L-62 -46"/></g><circle r="50" fill="#0C5A24" cy="5"/><circle r="47" fill="#fff"/><g fill="#14251a"><path d="M0 -19L18 -6L11 15H-11L-18 -6Z"/><path d="M-14 -45Q0 -50 14 -45L8 -34H-8Z"/><path d="M45 -12Q49 4 41 22L31 12L33 -4Z"/><path d="M-45 -12Q-49 4 -41 22L-31 12L-33 -4Z"/><path d="M27 38Q18 46 6 47L8 34L20 29Z"/><path d="M-27 38Q-18 46 -6 47L-8 34L-20 29Z"/></g><path d="M0 -19V-34M18 -6L33 -4M11 15L20 29M-11 15L-20 29M-18 -6L-33 -4" stroke="#14251a" stroke-width="3.5"/></g>'+sneeuw(t('stroke="#fff" stroke-width="26"'),u),x:12}},
 jente:function(u){ // teacher who crafts: paper bunting
  var L='Jente'.split(''),s='<path d="M0 26 Q310 84 640 22" stroke="#FFE9C9" stroke-width="7" fill="none"/>',c=['#FF7FC0','#F25CA8'],vl='';
  L.forEach(function(l,i){var x=66+i*126,y=[42,54,58,54,40][i],r=[5,2,0,-3,-5][i],d='<path d="M-56 0 H56 V128 L0 172 L-56 128Z"/>';
   vl+='<g transform="translate('+x+' '+y+') rotate('+r+')"><g fill="#9b2766" transform="translate(4 7)">'+d+'</g><g fill="'+c[i%2]+'">'+d+'</g><path d="M-46 10H46" stroke="#fff" stroke-width="4" stroke-dasharray="9 8" opacity=".8"/><text text-anchor="middle" y="116" font-family="\'Titan One\'" font-size="122" fill="#FFF9F0">'+l+'</text>'+(K?'<path d="M-58 2q0-14 16-13 8-10 22-4 12-8 24 0 12-8 24 1 24-6 30 14 -8 12-20 3-10 12-22 2-10 10-22 0-12 10-24 1-16 8-28-4z" fill="#fff"/>':'')+'</g>'});
  return{w:640,h:236,b:s+vl}},
 levi:function(u){ // police: striping, siren light
  var f="'Kanit'",w=mt('LEVI','italic 900 196px "Kanit"'),t=txt('LEVI',34,186,f,196,'font-style="italic" font-weight="900"'),W=w+70;
  return{w:W,h:250,b:'<defs><pattern id="ls'+u+'" width="44" height="40" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="44" height="40" fill="#E9F53B"/><rect width="22" height="40" fill="#10264F"/></pattern></defs><g transform="translate('+(W-104)+' 0)"><rect x="-6" y="36" width="76" height="14" rx="5" fill="#10264F"/><path class="sirene" d="M2 36 V26 Q2 2 32 2 Q62 2 62 26 V36Z" fill="#E9F53B"/><path d="M14 28 Q14 12 28 11" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></g><g stroke="#0B1A3A" stroke-width="34" stroke-linejoin="round" fill="#0B1A3A">'+diep(4,2.5,t)+t+'</g><g stroke="#fff" stroke-width="20" stroke-linejoin="round" fill="#fff">'+t+'</g><g fill="#2F7BFF">'+t+'</g><path d="M12 204 H'+(W-4)+' L'+(W-20)+' 240 H-4Z" fill="url(#ls'+u+')" stroke="#10264F" stroke-width="6"/>'+sneeuw('<g stroke="#fff" stroke-width="30" stroke-linejoin="round">'+t+'</g>',u),x:8}},
 bart:function(u){ // finance: letters rise like a bar chart
  var x=8,s='',pts=[],h=[.62,.78,.94,1.16],F='400 210px "Anton"',top='';
  'BART'.split('').forEach(function(l,i){var w=mt(l,F),g='<g transform="translate('+x+' 262) scale(1 '+h[i]+')">'+txt(l,0,0,"'Anton'",210)+'</g>';
   s+='<g fill="#8a6200">'+diep(6,2.4,g)+'</g><g fill="#FFD21F">'+g+'</g>';top+=g;pts.push([x+w/2,262-178*h[i]-26]);x+=w+12});
  var e=pts[3],d='M-4 '+(pts[0][1]+16)+' L'+pts[0].join(' ')+' L'+pts[1].join(' ')+' L'+(pts[1][0]+42)+' '+(pts[1][1]+6)+' L'+(e[0]+34)+' '+(e[1]-6);
  return{w:x+44,h:282,y:-4,b:s+sneeuw(top,u)+'<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'" stroke="#0E3B2A" stroke-width="22"/><path d="'+d+'" stroke="#FFF7E6" stroke-width="11"/></g><path transform="translate('+(e[0]+44)+' '+(e[1]-14)+') rotate(38)" d="M0 -26 L26 20 H-26Z" fill="#FFF7E6" stroke="#0E3B2A" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/>'}},
 mattias:function(u){ // rich: cut gem in a gold setting, diamond
  var f="'Cinzel Decorative'",w=mt('Mattias','900 170px "Cinzel Decorative"'),t=txt('Mattias',20,184,f,170,'font-weight="900"');
  return{w:w+44,h:226,b:'<defs><linearGradient id="mg'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE0B0"/><stop offset=".45" stop-color="#FF8A1F"/><stop offset=".55" stop-color="#DB5E00"/><stop offset="1" stop-color="#FFB05C"/></linearGradient><linearGradient id="mo'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".5" stop-color="#E2A93B"/><stop offset="1" stop-color="#9A6414"/></linearGradient></defs><g stroke="#5a3806" fill="#5a3806" stroke-width="22" stroke-linejoin="round" transform="translate(0 9)">'+t+'</g><g stroke="url(#mo'+u+')" fill="#E2A93B" stroke-width="20" stroke-linejoin="round">'+t+'</g><g fill="url(#mg'+u+')">'+t+'</g>'+sneeuw('<g stroke="#fff" stroke-width="20" stroke-linejoin="round">'+t+'</g>',u)+'<g class="diamant" transform="translate('+(w*.745)+' 34)"><path d="M-34 -10 L-18 -30 H18 L34 -10 L0 30Z" fill="#FFF3E0" stroke="#E2A93B" stroke-width="5" stroke-linejoin="round"/><path d="M-34 -10H34M-18 -30L-10 -10L0 30L10 -10L18 -30" stroke="#E79A4A" stroke-width="3" fill="none"/></g>'}},
 folker:function(u){ // safari: giraffe print and leaves
  var f="'Chango'",w=mt('Folker','400 160px "Chango"'),t=txt('Folker',26,184,f,160),bl='<path d="M0 0 C10 -46 60 -62 104 -44 C92 -4 44 18 0 0Z"/><path d="M6 -3 Q50 -14 92 -40" stroke="#0F4A1C" stroke-width="4" fill="none"/>';
  return{w:w+70,h:226,b:'<defs><pattern id="fg'+u+'" width="74" height="66" patternUnits="userSpaceOnUse"><rect width="74" height="66" fill="#EBD5A6"/><g fill="#B98645"><path d="M4 6 L28 2 L34 22 L16 32 L2 24Z"/><path d="M42 4 L66 8 L70 26 L50 32 L40 20Z"/><path d="M22 40 L46 38 L52 56 L34 64 L20 56Z"/><path d="M60 40 L74 38 V60 L60 58Z"/><path d="M0 38 L12 40 L10 58 L0 60Z"/></g></pattern></defs><g transform="translate('+(w-26)+' 66) rotate(-14)" fill="#2F9E3C">'+bl+'</g><g transform="translate(34 74) scale(-1 1) rotate(20) scale(.7)" fill="#2F9E3C">'+bl+'</g><g stroke="#3F260F" stroke-width="24" stroke-linejoin="round" fill="#3F260F">'+diep(4,2.5,t)+t+'</g><g fill="url(#fg'+u+')">'+t+'</g>'+sneeuw('<g stroke="#fff" stroke-width="24" stroke-linejoin="round">'+t+'</g>',u)}},
 elise:function(u){ // teacher: Dutch school handwriting on a blackboard
  var f="'Playwrite NL'",w=mt('Elise','400 112px "Playwrite NL"'),W=w+110,r='<rect x="6" y="14" width="'+(W-12)+'" height="208" rx="14"/>',t=txt('Elise',52,150,f,112,'stroke-width="2.4" stroke="#C49AFF"');
  return{w:W,h:246,b:'<g fill="#5d3a1c">'+diep(5,2.4,r)+'</g><g fill="#B9803F">'+r+'</g><rect x="24" y="32" width="'+(W-48)+'" height="172" rx="5" fill="#17352B"/><g stroke="#fff" stroke-opacity=".2" stroke-width="2.5"><path d="M34 84H'+(W-34)+'M34 150H'+(W-34)+'"/></g><g fill="#C49AFF">'+t+'</g><path d="M'+(W-78)+' 50l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#FFD66B"/><rect x="46" y="200" width="52" height="13" rx="4" fill="#fff"/><rect x="106" y="201" width="34" height="12" rx="4" fill="#C49AFF"/>'+sneeuw(r,u)}}
};
/* Names of other players: the same thick letters, each in one of these fonts. */
var L=[['Titan One','','400',0],['Alfa Slab One','','400',4],['Kanit','italic','900',0],['Chango','','400',0],['Anton','','400',6],['Holtwood One SC','','400',2]];
function los(id,u){
 // A long name gets the narrowest letters, and two lines when it has a space.
 var p=van(id),i=Math.max(0,SPELERS.indexOf(p)),tekst=p.naam||'?',lang=tekst.length>8,l=L[lang?4:i%L.length],m=lang?tekst.indexOf(' ',2):-1,R=m>0?[tekst.slice(0,m),tekst.slice(m+1)]:[tekst],H=(R.length-1)*164,at='letter-spacing="'+l[3]+'"'+(l[1]?' font-style="'+l[1]+'"':'')+' font-weight="'+l[2]+'"';
 var B=R.map(function(r){return mt(r,(l[1]+' '+l[2]+' 160px "'+l[0]+'"').trim())+l[3]*r.length}),w=Math.max.apply(null,B),t=R.map(function(r,n){return txt(esc(r),24+(w-B[n])/2,176+n*164,"'"+l[0]+"'",160,at)}).join(''),dik='color-mix(in srgb,'+p.kleur+' 30%,#05060d)';
 return{w:w+48,h:226+H,b:'<g fill="'+dik+'" stroke="'+dik+'" stroke-width="30" stroke-linejoin="round">'+diep(4,2.6,t)+t+'</g><g fill="#FFF9F0" stroke="#FFF9F0" stroke-width="15" stroke-linejoin="round">'+t+'</g><g fill="'+p.kleur+'">'+t+'</g><g fill="#fff" opacity=".26" clip-path="url(#lb'+u+')">'+t+'</g><clipPath id="lb'+u+'"><rect x="0" y="0" width="'+(w+60)+'" height="116"/>'+(H?'<rect x="0" y="188" width="'+(w+60)+'" height="92"/>':'')+'</clipPath>'+sneeuw('<g stroke="#fff" stroke-width="28" stroke-linejoin="round">'+t+'</g>',u)}}
function vorm(id,u){return !eigenLijst()&&N[id]?N[id](u):los(id,u)}
function naam(id,h,cls){
 var u=++uid,n=vorm(id,u),pad=26,x=(n.x?-n.x:0)-pad,y=(n.y||0)-pad,W=n.w+pad*2+(n.x||0),H=n.h+pad*2;
 var fl=K?'<filter id="sn'+u+'" x="-5%" y="-15%" width="110%" height="130%"><feOffset in="SourceAlpha" dy="15" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="r"/><feOffset in="r" dy="-4"/><feGaussianBlur stdDeviation="3.4"/><feComponentTransfer result="v"><feFuncA type="linear" slope="7" intercept="-2.1"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="v" operator="in" result="wit"/><feOffset in="v" dy="4" result="vs"/><feFlood flood-color="#9FC4D8"/><feComposite in2="vs" operator="in" result="sch"/><feMerge><feMergeNode in="sch"/><feMergeNode in="wit"/></feMerge></filter>':'';
 return '<svg class="naam '+(cls||'')+'" role="img" aria-label="'+esc(van(id).naam)+'" style="height:'+h+'px;width:'+(h*W/H).toFixed(1)+'px;--pk:'+van(id).licht+'" viewBox="'+[x,y,W,H].join(' ')+'">'+(fl?'<defs>'+fl+'</defs>':'')+n.b+'</svg>'}
/* fit a name in a box: width is capped, so a long name never outgrows a short one */
function naamIn(id,maxW,maxH,cls){if(kaal)return naamplaat(van(id),maxW,maxH,cls);var n=vorm(id,0),r=(n.w+52+(n.x||0))/(n.h+52);return naam(id,Math.min(maxH,maxW/r),cls)}
/* round portrait: glass bauble at Christmas, neon ring at New Year */
function kop(id,sz){return '<div class="kop" style="--s:'+sz+'px;--pk:'+van(id).licht+'">'+(K?'<i class="dop"></i>':'')+'<div class="bol"><img alt="'+esc(van(id).naam)+'" src="'+A[id]+'"></div></div>'}

/* ---------- particles ---------- */
function Vuur(host,cls){
 var c=document.createElement('canvas');c.className='vuur '+(cls||'');c.width=960;c.height=540;host.appendChild(c);
 var g=c.getContext('2d'),D=[],F=[],t=0,run=true,self={sfeer:null,vonk:null};
 function stip(x,y,vx,vy,l,k,r,gr,dr,v){D.push({x:x,y:y,px:x,py:y,vx:vx,vy:vy,l:l,m:l,k:k,r:r,g:gr,d:dr,v:v,a:Math.random()*6})}
 self.knal=function(x,y,k,n,kracht){x/=2;y/=2;n=n||110;kracht=kracht||5.4;for(var i=0;i<n;i++){var a=Math.random()*6.283,s=kracht*(i%3?Math.sqrt(Math.random()):1)*(.75+Math.random()*.3);stip(x,y,Math.cos(a)*s,Math.sin(a)*s,55+Math.random()*40,i%5?k:'#FFF4D2',1.5,.045,.962,K&&i%2?'c':'v')}};
 self.pijl=function(x,y,k,n,kr){F.push({x:x/2,y:545,ty:y/2,k:k,n:n,kr:kr,v:-(8+Math.random()*2)})};
 self.spat=function(x,y,k,n){for(var i=0;i<n;i++){var a=Math.random()*6.283,s=Math.random()*2.6;stip(x/2,y/2,Math.cos(a)*s,Math.sin(a)*s-.6,14+Math.random()*22,k,1.1,.06,.96,'v')}};
 function stap(){t++;
  if(self.sfeer)self.sfeer(self,t,stip);if(self.vonk)self.vonk(self);
  g.globalCompositeOperation='source-over';g.clearRect(0,0,960,540);g.globalCompositeOperation=K?'source-over':'lighter';g.lineCap='round';
  for(var j=F.length;j--;){var f=F[j];f.y+=f.v;f.v*=.988;stip(f.x,f.y,(Math.random()-.5)*.5,.6,20,'#FFD98A',1.2,.02,.97,'v');if(f.y<=f.ty||f.v>-1.2){self.knal(f.x*2,f.y*2,f.k,f.n,f.kr);F.splice(j,1)}}
  for(var i=D.length;i--;){var p=D[i];p.l--;if(p.l<=0||p.y>560){D.splice(i,1);continue}
   p.px=p.x;p.py=p.y;p.vx*=p.d;p.vy=p.vy*p.d+p.g;p.x+=p.vx;p.y+=p.vy;var q=Math.min(1,p.l/p.m*1.7);
   g.globalAlpha=q;g.fillStyle=g.strokeStyle=p.k;
   if(p.v==='v'){g.lineWidth=p.r;g.beginPath();g.moveTo(p.x-p.vx*4,p.y-p.vy*4);g.lineTo(p.x,p.y);g.stroke();g.globalAlpha=q*.18;g.lineWidth=p.r*4;g.stroke()}
   else if(p.v==='c'){p.a+=.16;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(1,Math.cos(p.a*1.7));g.fillRect(-2.6,-1.6,5.2,3.2);g.restore()}
   else{g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}}
 }
 self.stap=stap;
 function loop(){if(!host.isConnected)return;if(run&&!stil.matches)stap();requestAnimationFrame(loop)}requestAnimationFrame(loop);
 return self}

var goudstof=function(s,t,stip){if(t%5===0)stip(Math.random()*960,-6,(Math.random()-.5)*.3,.45+Math.random()*.5,900,Math.random()<.5?'#FFE6A1':'#D9A441',.8,0,1,Math.random()<.4?'c':'s')};
var sneeuwval=function(s,t,stip){if(t%3===0){var r=.8+Math.random()*1.9;stip(Math.random()*1000-20,-6,(Math.random()-.4)*.35,.5+r*.35,900,'#FFFFFF',r,0,1,'s')}};
/* starts with the air already full of snow or gold dust */
function vol(soort){return function(s,t,stip){if(t===1)for(var k=0;k<420;k++)s.stap();else soort(s,t,stip)}}
return { naamIn: naamIn, kop: kop, Vuur: Vuur, sfeer: K ? goudstof : null, goud: vol(goudstof), sneeuw: vol(sneeuwval) }
}
