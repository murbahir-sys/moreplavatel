/* Планшет Ш-26М (SVG). ES5. Позиции — кбт, векторы скоростей — кбт/мин в своём масштабе. */
(function(root){
'use strict';
var G=root.MPG,R0=420;
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
var NICE=[0.1,0.2,0.25,0.5,1,2,2.5,3,4,5,6,8,10,12,15,20,25,30,40,50,60,80,100,150,200,250,300,500];
function nice(x){for(var i=0;i<NICE.length;i++)if(NICE[i]>=x)return NICE[i];return Math.ceil(x/100)*100;}
function f1(x){return (Math.round(x*100)/100).toFixed(2);}
/* 1.1.0: единая легенда — своё судно (синий), цель (красный), относительное движение (зелёный),
   дистанции и зоны (фиолетовый), вспомогательные (серый), новый шаг (оранжевый с жёлтой подсветкой). Контраст ≥ 4,5:1 на белом. */
var CAT={k:'own',m:'tgt',m2:'tgt',lod:'rel',lod2:'rel',r:'rel',lsq:'rel',spd:'rel',dkr:'zone',db:'zone',sook:'zone',thin:'aux'};
var CC={own:'#0b5fa5',tgt:'#b42318',rel:'#17703a',zone:'#6b3fa0',aux:'#5a6b7d',etc:'#152232'};
var LEG=[['own','Своё судно (К, VК)'],['tgt','Цель (М, VМ)'],['rel','Относительное движение (ЛОД, Vρ)'],['zone','Дистанции и зоны (ДКР, Дб)'],['aux','Вспомогательные линии'],['etc','Прочие построения']];
var DASH={m2:'12 7',lod2:'12 7',dkr:'12 7',db:'12 7',thin:'5 5',sook:'2 6',lsq:'3 5'};
function cat(cls){return CAT[cls]||'etc';}
var HL='#c2410c',GLOW='#ffd166';
var COL={};for(var ck in CAT)COL[ck]=CC[CAT[ck]];
function style(cls,kind){var c=CC[cat(cls)],w=kind==='circ'||cls==='thin'?1.6:2.6,da=DASH[cls]?' stroke-dasharray="'+DASH[cls]+'"':'';
  return 'stroke="'+c+'" stroke-width="'+w+'"'+da;}
/* extent */
function extent(P,center){var m=1,mv=0.1,ms=0;P.items.concat(P.fixed||[]).forEach(function(it){
  if(it.k==='pt')m=Math.max(m,G.len(it.p));else if(it.k==='seg'){ms=Math.max(ms,G.len(it.a),G.len(it.b));}
  else if(it.k==='circ'||it.k==='sector')m=Math.max(m,G.len(it.c)+it.r);
  else if(it.k==='vec'){mv=Math.max(mv,G.len(it.a),G.len(G.add(it.a,it.v)));}});if(m<=1)m=ms;else m=Math.max(m,Math.min(ms,m*1.25));return {m:m,mv:mv};}
function Draw(P,opt){opt=opt||{};this.P=P;var e=extent(P);this.step=nice(e.m/9.5);this.sc=R0/(this.step*10);this.vstep=nice(e.mv/8);this.vsc=R0/(this.vstep*10);
  this.flip=!!opt.flip;this.abs=P.center==='A'||P.center==='none';}
Draw.prototype.xy=function(p,isV){var s=isV?this.vsc:this.sc,f=this.flip&&!isV?-1:1;return [p[0]*s*f,-p[1]*s*f];};
function bt(x,y,t,fs,c,w,anc){return '<text class="blab" x="'+f1(x)+'" y="'+f1(y)+'" text-anchor="'+(anc||'middle')+'" font-size="'+fs+'" data-fs="'+fs+'" fill="'+c+'"'+(w?' font-weight="600"':'')+' stroke="#fff" stroke-width="3" paint-order="stroke">'+t+'</text>';}
function fnum(x){return G.fx(x,x<1?2:(x<10&&Math.round(x)!==x?1:0)).replace(/,00$/,'').replace(/,0$/,'');}
Draw.prototype.board=function(){var o=[],i,a,r,u;o.push('<g class="board">');
  if(this.abs){for(i=-10;i<=10;i++){r=i*R0/10;var cg=i===0?'#7d8b9a':(i%5?'#e3e8ee':'#b8c4d1'),wg=i===0?1.6:1;
      o.push('<line x1="'+r+'" y1="'+(-R0)+'" x2="'+r+'" y2="'+R0+'" stroke="'+cg+'" stroke-width="'+wg+'"/><line y1="'+r+'" x1="'+(-R0)+'" y2="'+r+'" x2="'+R0+'" stroke="'+cg+'" stroke-width="'+wg+'"/>');}
    o.push('<rect x="'+(-R0)+'" y="'+(-R0)+'" width="'+(2*R0)+'" height="'+(2*R0)+'" fill="none" stroke="#47586b" stroke-width="2"/>');
    for(i=-10;i<=10;i+=2){if(!i)continue;r=i*R0/10;o.push(bt(r,R0+24,fnum(Math.abs(i)*this.step),13,'#47586b'));o.push(bt(-R0-8,-r+5,fnum(Math.abs(i)*this.step),13,'#47586b',0,'end'));}
    o.push('<path d="M'+(R0-22)+' '+(-R0+44)+' L'+(R0-14)+' '+(-R0+20)+' L'+(R0-6)+' '+(-R0+44)+' Z" fill="#152232"/>');o.push(bt(R0-14,-R0+62,'N',16,'#152232',1));}
  else{for(i=1;i<=10;i++)o.push('<circle cx="0" cy="0" r="'+(i*R0/10)+'" fill="none" stroke="'+(i===10?'#47586b':(i%5?'#d5dde6':'#9fb0c2'))+'" stroke-width="'+(i===10?2:(i%5?1:1.4))+'"/>');
    for(a=0;a<360;a+=10){u=G.V(a,1);o.push('<line x1="0" y1="0" x2="'+f1(u[0]*R0)+'" y2="'+f1(-u[1]*R0)+'" stroke="'+(a%30?'#edf1f5':'#d5dde6')+'" stroke-width="1"/>');}
    for(a=0;a<360;a+=5){u=G.V(a,1);var tl=a%10?6:12;o.push('<line x1="'+f1(u[0]*R0)+'" y1="'+f1(-u[1]*R0)+'" x2="'+f1(u[0]*(R0+tl))+'" y2="'+f1(-u[1]*(R0+tl))+'" stroke="#47586b" stroke-width="'+(a%30?1:1.6)+'"/>');}
    for(a=0;a<360;a+=10){u=G.V(a,1);var big=a%30===0;o.push(bt(u[0]*(R0+(big?30:26)),-u[1]*(R0+(big?30:26))+5,a,big?17:12,big?'#152232':'#47586b',big));
      if(big)o.push(bt(u[0]*(R0-16),-u[1]*(R0-16)+4,(a+180)%360,11,'#5a6b7d'));}
    var ud=G.V(45,1),uv=G.V(135,1);
    for(i=1;i<=10;i++){if(i===10)continue;o.push(bt(ud[0]*i*R0/10+3,-ud[1]*i*R0/10+4,fnum(i*this.step),12,'#47586b',0,'start'));
      if(i%2===0)o.push(bt(uv[0]*i*R0/10+3,-uv[1]*i*R0/10+4,fnum(i*this.vstep*6)+' уз',12,'#17703a',0,'start'));}
    o.push(bt(ud[0]*R0*0.98+6,-ud[1]*R0*0.98-6,fnum(10*this.step)+' кбт',12,'#47586b',1,'start'));}
  o.push('</g>');return o.join('');};
Draw.prototype.label=function(x,y,t,c){if(!t)return '';return '<text data-lab="1" data-ax="'+f1(x)+'" data-ay="'+f1(y)+'" x="'+f1(x+9)+'" y="'+f1(y-9)+'" font-size="16" data-fs="16" fill="'+c+'" stroke="#fff" stroke-width="4" paint-order="stroke" font-weight="600">'+esc(t)+'</text>';};
function head(b,ux,uy,h,c){return '<path d="M'+f1(b[0])+' '+f1(b[1])+' L'+f1(b[0]-ux*h-uy*h*0.42)+' '+f1(b[1]-uy*h+ux*h*0.42)+' L'+f1(b[0]-ux*h*0.72)+' '+f1(b[1]-uy*h*0.72)+' L'+f1(b[0]-ux*h+uy*h*0.42)+' '+f1(b[1]-uy*h-ux*h*0.42)+' Z" fill="'+c+'"/>';}
var MIDARROW={lod:1,lod2:1,lsq:1,k:1,m:1,m2:1};
Draw.prototype.item=function(it,hl){var o=[],H=hl==='hl',c=H?HL:CC[cat(it.cls)],a,b,p,gl=H?' stroke="'+GLOW+'" stroke-opacity="0.75" stroke-linecap="round" fill="none"':'';
  if(it.k==='pt'){p=this.xy(it.p);if(H)o.push('<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="15" fill="'+GLOW+'" fill-opacity="0.75"/>');
    o.push('<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+(H?7.5:6)+'" fill="'+c+'" stroke="#fff" stroke-width="2"/>');o.push(this.label(p[0],p[1],it.lab,c));}
  else if(it.k==='seg'){a=this.xy(it.a);b=this.xy(it.b);var sd=style(it.cls);
    if(H){o.push('<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke-width="13"'+gl+'/>');sd=sd.replace(/stroke="[^"]*"/,'stroke="'+HL+'"').replace(/stroke-width="[^"]*"/,'stroke-width="3.6"');}
    o.push('<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" '+sd+'/>');
    var sx=b[0]-a[0],sy=b[1]-a[1],sl=Math.sqrt(sx*sx+sy*sy);if(MIDARROW[it.cls]&&sl>40){var mx=a[0]+sx*0.58,my=a[1]+sy*0.58;o.push(head([mx,my],sx/sl,sy/sl,15,c));}
    o.push(this.label((a[0]+b[0])/2,(a[1]+b[1])/2,it.lab,c));}
  else if(it.k==='circ'){p=this.xy(it.c);var rr=f1(it.r*this.sc);if(H)o.push('<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+rr+'" stroke-width="11"'+gl+'/>');
    o.push('<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+rr+'" fill="none" '+(H?'stroke="'+HL+'" stroke-width="3"':style(it.cls,'circ'))+'/>');o.push(this.label(p[0]+it.r*this.sc*0.707,p[1]-it.r*this.sc*0.707,it.lab,c));}
  else if(it.k==='sector'){p=this.xy(it.c);var r=it.r*this.sc,a1=this.flip?it.a1+180:it.a1,a2=this.flip?it.a2+180:it.a2,u1=G.V(a1,r),u2=G.V(a2,r),large=G.n360(a2-a1)>180?1:0;
    o.push('<path d="M'+f1(p[0])+' '+f1(p[1])+' L'+f1(p[0]+u1[0])+' '+f1(p[1]-u1[1])+' A'+f1(r)+' '+f1(r)+' 0 '+large+' 1 '+f1(p[0]+u2[0])+' '+f1(p[1]-u2[1])+' Z" fill="'+(H?GLOW:c)+'" fill-opacity="'+(H?0.45:0.12)+'" stroke="'+c+'" stroke-width="'+(H?2.6:1.2)+'"/>');
    var um=G.V(a1+G.n360(a2-a1)/2,r*0.8);o.push(this.label(p[0]+um[0],p[1]-um[1],it.lab,c));}
  else if(it.k==='vec'){a=this.xy(it.a,true);b=this.xy(G.add(it.a,it.v),true);var dx=b[0]-a[0],dy=b[1]-a[1],Lv=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/Lv,uy=dy/Lv,h=Math.min(20,Lv*0.45);
    if(H)o.push('<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke-width="14"'+gl+'/>');
    o.push('<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0]-ux*h*0.7)+'" y2="'+f1(b[1]-uy*h*0.7)+'" stroke="'+c+'" stroke-width="'+(H?4:3.2)+'"'+(DASH[it.cls]?' stroke-dasharray="'+DASH[it.cls]+'"':'')+'/>');
    o.push(head(b,ux,uy,h,c));
    o.push(this.label(a[0]+dx*0.62,a[1]+dy*0.62,it.lab,c));}
  return '<g class="it" data-s="'+(it.s||0)+'"'+(H?' data-hl="1"':'')+' data-cat="'+cat(it.cls)+'">'+o.join('')+'</g>';};
/* upto — номер шага (1..n), все элементы с s ≤ upto; текущий шаг выделен (кроме режима «Все шаги») */
function svg(P,upto,opt){opt=opt||{};var D=new Draw(P,opt),o=[],W=R0+58,n=P.steps.length;if(upto==null)upto=n;
  o.push(D.board());(P.fixed||[]).forEach(function(it){o.push(D.item(it,'').replace('<g class="it"','<g class="fx"'));});P.items.forEach(function(it){if(it.s<=upto)o.push(D.item(it,(!opt.all&&it.s===upto)?'hl':''));});
  var ruler=(D.abs?'1 клетка = ':'1 круг = ')+fnum(D.step)+' кбт; скорости: 1 круг = '+fnum(D.vstep)+' кбт/мин ('+fnum(D.vstep*6)+' уз)';
  var title=(opt.title||'Планшет')+(D.abs?'':(D.flip?' — в центре М':' — в центре '+(P.center==='M'?'М':'К')));
  return '<svg class="oms-fig" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="'+(-W)+' '+(-W)+' '+(2*W)+' '+(2*W)+'" data-ruler="'+esc(ruler)+'" data-step="'+esc(opt.all?'Все шаги':('Шаг '+upto+' из '+n))+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+esc(title)+'" font-family="IBM Plex Sans, Segoe UI, Tahoma, Arial, sans-serif"><rect x="'+(-W)+'" y="'+(-W)+'" width="'+(2*W)+'" height="'+(2*W)+'" fill="#fff"/>'+o.join('')+'</svg>';}
/* легенда: только категории, которые есть в построении, плюс «Новый шаг» */
function legend(P){var has={},out=[];P.items.concat(P.fixed||[]).forEach(function(it){has[cat(it.cls)]=1;});
  LEG.forEach(function(l){if(has[l[0]])out.push({key:l[0],label:l[1],color:CC[l[0]]});});out.push({key:'new',label:'Новый шаг',color:HL,glow:GLOW});return out;}

/* ---------- 1.0.1: «один шаг — один элемент» ----------
   explode(P): каждый элемент построения — отдельный шаг (повторы одного и того же элемента убираются);
   тексты расчёта исходных шагов сохраняются как пояснения к группам шагов (groups). */
function key(it){function r(v){return v?[Math.round(v[0]*1000),Math.round(v[1]*1000)].join(','):'';}
  return [it.k,it.lab||'',it.cls||'',r(it.p),r(it.a),r(it.b),r(it.v),r(it.c),it.r!=null?Math.round(it.r*1000):'',it.a1!=null?Math.round(it.a1*10):'',it.a2!=null?Math.round(it.a2*10):''].join('|');}
function near(a,b,e){return Math.abs(a[0]-b[0])<(e||1e-6)&&Math.abs(a[1]-b[1])<(e||1e-6);}
function vend(it){return G.add(it.a,it.v);}
function isZero(p){return Math.abs(p[0])<1e-9&&Math.abs(p[1])<1e-9;}
function orderGroup(items){/* результирующий вектор из центра (VМ = VК + Vρ) — после слагаемого, которое кончается там же */
  var out=items.slice(),moved=true,guard=0;
  while(moved&&guard++<50){moved=false;for(var i=0;i<out.length;i++){var x=out[i];if(x.k!=='vec'||!isZero(x.a))continue;
    for(var j=i+1;j<out.length;j++){var y=out[j];if(y.k==='vec'&&!isZero(y.a)&&near(vend(y),vend(x),1e-6)){out.splice(i,1);out.splice(j,0,x);moved=true;break;}}if(moved)break;}}
  return out;}
function explode(P){var groups=[],i;for(i=0;i<P.steps.length;i++)groups.push({text:P.steps[i],items:[]});if(!groups.length)groups.push({text:'',items:[]});
  var seen={},fixed=[];P.items.forEach(function(it){if(it.k==='pt'&&(P.center==='K'||P.center==='M')&&G.len(it.p)<1e-6){if(!seen['c'+it.lab]){seen['c'+it.lab]=1;fixed.push(it);}return;}var g=Math.max(1,Math.min(it.s||1,groups.length))-1,k=key(it);if(seen[k])return;seen[k]=1;groups[g].items.push(it);});
  var out={center:P.center,items:[],steps:[],groups:[],fixed:fixed},pend=[];
  groups.forEach(function(g){if(!g.items.length){if(g.text)pend.push(g.text);return;}var from=out.items.length+1;
    orderGroup(g.items).forEach(function(it){var c={};for(var k in it)c[k]=it[k];c.s=out.items.length+1;out.items.push(c);});
    out.groups.push({text:pend.concat(g.text?[g.text]:[]).join(' '),from:from,to:out.items.length});pend=[];});
  if(pend.length){if(out.groups.length)out.groups[out.groups.length-1].text+=' '+pend.join(' ');else out.groups.push({text:pend.join(' '),from:1,to:0});}
  out.steps=out.items.map(function(it,k){return describe(it,out.items.slice(0,k),P.center,false);});
  return out;}
function cname(center){return center==='K'?'К (центр)':center==='M'?'М (центр)':'начала отсчёта';}
function nm(it){return it&&it.lab?String(it.lab).split(/[ ,]/)[0]:'';}
function oname(prev){for(var i=0;i<prev.length;i++)if(prev[i].k==='pt'&&prev[i].lab&&G.len(prev[i].p)<1e-6)return nm(prev[i]);return '';}
function ptName(p,prev){for(var i=prev.length-1;i>=0;i--){var q=prev[i];if(q.k==='pt'&&q.lab&&near(q.p,p,0.05))return nm(q);}return '';}
var ON='';
function pos(p,center,flip){var q=flip?[-p[0],-p[1]]:p;if(G.len(q)<1e-6)return 'центра планшета';return 'П = '+G.fc(G.ang(q))+', Д = '+G.fx(G.len(q),1)+' кбт от '+(center==='K'||center==='M'?cname(flip?(center==='K'?'M':'K'):center):(ON?ON+' (центр)':'центра планшета'));}
function parallelTo(dir,prev){for(var i=prev.length-1;i>=0;i--){var q=prev[i],d=null;if(q.k==='seg')d=G.sub(q.b,q.a);else if(q.k==='vec')d=q.v;if(!d||G.len(d)<1e-9||!q.lab)continue;
  var x=Math.abs(G.n180(G.ang(d)-G.ang(dir)));if(x<0.05||x>179.95)return nm(q);}return '';}
function describe(it,prev,center,flip){var L=it.lab&&it.lab!=='линия'?it.lab:'',N=nm(it),f=flip?-1:1,rel=center==='K'||center==='M';ON=oname(prev);
  if(it.k==='pt')return G.len(it.p)<1e-6?'Точка '+(L||'')+' — центр планшета.':'Наносим точку '+(L||'')+': '+pos(it.p,center,flip)+'.';
  if(it.k==='seg'){var A=ptName(it.a,prev),B=ptName(it.b,prev),d=G.mul(G.sub(it.b,it.a),f),par=parallelTo(G.sub(it.b,it.a),prev);
    return 'Проводим '+(L?'линию '+L:'вспомогательную линию')+(A&&B?' '+A+'–'+B:A?' из '+A:'')+(A?'':(G.len(it.a)<1e-6?' из центра планшета':' от точки '+pos(it.a,center,flip)))+(B&&!A?' до '+B:'')+': '+(rel&&/^lod/.test(it.cls)?'Кρ = '+G.fc(G.ang(d))+', Sρ = '+G.fx(G.len(d),1)+' кбт':'направление '+G.fc(G.ang(d))+', длина '+G.fx(G.len(d),1)+' кбт')+(par?', параллельно '+par:'')+'.';}
  if(it.k==='vec'){var v=G.mul(it.v,1),from='из центра',i,sum='';if(!isZero(it.a)){from='';for(i=prev.length-1;i>=0;i--)if(prev[i].k==='vec'&&near(vend(prev[i]),it.a,1e-6)){from='из конца '+nm(prev[i]);break;}if(!from)from='из точки '+G.fc(G.ang(it.a))+', '+G.fx(G.len(it.a),2)+' кбт/мин';}
    else for(i=prev.length-1;i>=0;i--){var y=prev[i];if(y.k==='vec'&&!isZero(y.a)&&near(vend(y),vend(it),1e-6)){var x=null;for(var j=0;j<prev.length;j++)if(prev[j].k==='vec'&&isZero(prev[j].a)&&near(vend(prev[j]),y.a,1e-6))x=prev[j];if(x){sum=' = '+nm(x)+' + '+nm(y)+' (замыкает треугольник скоростей)';break;}}}
    var par=parallelTo(it.v,prev.filter(function(q){return q.k==='seg';}));
    return 'Откладываем вектор '+(L||'скорости')+sum+' '+from+': направление '+G.fc(G.ang(v))+', '+G.fx(G.len(v),2)+' кбт/мин ('+G.fx(G.len(v)*6,1)+' уз)'+(par?', параллельно '+par:'')+'.';}
  if(it.k==='circ'){var C=ptName(it.c,prev);return 'Проводим окружность '+(L||'')+' радиусом '+G.fx(it.r,1)+' кбт с центром '+(G.len(it.c)<1e-6?'в центре планшета':(C?'в '+C:pos(it.c,center,flip)))+'.';}
  if(it.k==='sector')return 'Отмечаем сектор '+(L||'')+': от '+G.fc(it.a1+(flip?180:0))+' до '+G.fc(it.a2+(flip?180:0))+', радиус '+G.fx(it.r,1)+' кбт.';
  return L;}
function stepTexts(E,flip){return E.items.map(function(it,k){return describe(it,E.items.slice(0,k),E.center,flip);});}
root.MPPlotSVG={svg:svg,Draw:Draw,legend:legend,colors:CC,HL:HL,R0:R0,esc:esc,explode:explode,describe:describe,stepTexts:stepTexts};
})(typeof window!=='undefined'?window:global);
