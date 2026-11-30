/* Геометрия относительного движения. ES5 (NW.js 0.14.7 / Chromium 50, старый WebView).
   Оси: x — на восток, y — на север; направления навигационные (0° — N, по часовой). Скорости в кбт/мин (V уз : 6). */
(function(root){
'use strict';
var D2R=Math.PI/180;
function n360(a){a=a%360;if(a<0)a+=360;if(a>=359.99999995)a=0;return a;}
function n180(a){a=n360(a);return a>180?a-360:a;}             /* курсовой угол: + пр. б., − л. б. */
function V(c,v){return [v*Math.sin(c*D2R),v*Math.cos(c*D2R)];}
function ang(p){return n360(Math.atan2(p[0],p[1])/D2R);}
function len(p){return Math.sqrt(p[0]*p[0]+p[1]*p[1]);}
function add(a,b){return [a[0]+b[0],a[1]+b[1]];}
function sub(a,b){return [a[0]-b[0],a[1]-b[1]];}
function mul(a,k){return [a[0]*k,a[1]*k];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1];}
function cross(a,b){return a[0]*b[1]-a[1]*b[0];}
function unit(a){var l=len(a);return l>0?[a[0]/l,a[1]/l]:[0,0];}
function kbm(kn){return kn/6;}
/* точка по пеленгу и дистанции от центра */
function PD(p,d){return V(p,d);}
/* время, когда |r0 + v t| = R; возвращает корни по возрастанию */
function circleT(r0,v,R){var a=dot(v,v),b=2*dot(r0,v),c=dot(r0,r0)-R*R,D=b*b-4*a*c;if(a<1e-12||D<0)return [];var s=Math.sqrt(D);return [(-b-s)/(2*a),(-b+s)/(2*a)];}
/* время, когда r0 + v t лежит на прямой через начало с направлением u (на луче, если ray) */
function lineT(r0,v,u,ray){var c=cross(v,u);if(Math.abs(c)<1e-12)return null;var t=-cross(r0,u)/c,p=add(r0,mul(v,t));if(ray&&dot(p,u)<0)return null;return t;}
/* кратчайшая дистанция */
function cpaT(r0,v){var a=dot(v,v);return a<1e-12?0:-dot(r0,v)/a;}
/* вектор w = base + λu (λ>0) длиной S: λ = −base·u + √((base·u)² − |base|² + S²) */
function alongToSpeed(base,u,S){var b=dot(base,u),D=b*b-dot(base,base)+S*S;if(D<0)return null;var l1=-b+Math.sqrt(D),l2=-b-Math.sqrt(D);return {l:l1,l2:l2,v:add(base,mul(u,l1))};}
/* решение a·x + b·y = c для векторов (2×2) */
function solve2(a,b,c){var d=cross(a,b);if(Math.abs(d)<1e-12)return null;return [cross(c,b)/d,cross(a,c)/d];}
/* касательные из точки p к окружности радиуса R с центром в начале: направления (град) */
function tangents(p,R){var d=len(p);if(d<=R)return null;var a=Math.asin(R/d)/D2R,b=ang(mul(p,-1));return [n360(b-a),n360(b+a)];}
/* МНК: прямая r = r0 + v·t по точкам [{t,p:[x,y]}] */
function lsq(pts){var n=pts.length,tm=0,mx=0,my=0,i,den=0,vx=0,vy=0;
  for(i=0;i<n;i++){tm+=pts[i].t;mx+=pts[i].p[0];my+=pts[i].p[1];}tm/=n;mx/=n;my/=n;
  for(i=0;i<n;i++){var dt=pts[i].t-tm;den+=dt*dt;vx+=dt*(pts[i].p[0]-mx);vy+=dt*(pts[i].p[1]-my);}
  vx/=den;vy/=den;return {v:[vx,vy],r0:[mx-vx*tm,my-vy*tm]};}
/* форматирование: запятая, борт */
function fx(x,d){if(x==null||isNaN(x))return '—';var s=(Math.abs(x)<Math.pow(10,-d)/2?0:x).toFixed(d);if(s==='-0'||/^-0[.,]0*$/.test(s))s=s.slice(1);return s.replace('.',',').replace('-','−');}
function fc(a,d){return fx(n360(a),d==null?1:d)+'°';}
function fq(q,d){q=n180(q);var b=Math.abs(q)<1e-9||Math.abs(Math.abs(q)-180)<1e-9?'':(q>0?' пр. б.':' л. б.');return fx(Math.abs(q),d==null?1:d)+'°'+b;}
function hm(t,dec){/* минуты от полуночи → 14Ч09М */ var m=((t%1440)+1440)%1440,h=Math.floor(m/60),mm=m-h*60;
  if(dec){var r=Math.round(mm*10)/10;if(r>=60){r-=60;h=(h+1)%24;}return (h<10?'0':'')+h+':'+(r<10?'0':'')+fx(r,1);}
  var r2=Math.round(m)%1440;h=Math.floor(r2/60);mm=r2%60;return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm;}
function hmB(t){var s=hm(t);return s.replace(':','Ч')+'М';}
var G={D2R:D2R,n360:n360,n180:n180,V:V,ang:ang,len:len,add:add,sub:sub,mul:mul,dot:dot,cross:cross,unit:unit,kbm:kbm,PD:PD,
  circleT:circleT,lineT:lineT,cpaT:cpaT,alongToSpeed:alongToSpeed,solve2:solve2,tangents:tangents,lsq:lsq,fx:fx,fc:fc,fq:fq,hm:hm,hmB:hmB};
root.MPG=G;if(typeof module!=='undefined'&&module.exports)module.exports=G;
})(this);
