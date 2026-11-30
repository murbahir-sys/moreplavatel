/* Планшет Ш-26М (SVG). ES5. Позиции — кбт, векторы скоростей — кбт/мин в своём масштабе. */
(function(root){
'use strict';
var G=root.MPG,R0=420;
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
var NICE=[0.1,0.2,0.25,0.5,1,2,2.5,3,4,5,6,8,10,12,15,20,25,30,40,50,60,80,100,150,200,250,300,500];
function nice(x){for(var i=0;i<NICE.length;i++)if(NICE[i]>=x)return NICE[i];return Math.ceil(x/100)*100;}
function f1(x){return (Math.round(x*100)/100).toFixed(2);}
var COL={k:'#1f4e79',m:'#8b2e32',r:'#1b5e3b',lod:'#1a2330',lod2:'#1a2330',thin:'#7a8796',dkr:'#8b2e32',db:'#8b2e32',sook:'#a06a00',m2:'#8b2e32',spd:'#1b5e3b'};
function style(cls,kind){var c=COL[cls]||'#1a2330',w=kind==='circ'||cls==='thin'?1.3:2.4,da='';
  if(cls==='lod2'||cls==='dkr'||cls==='db'||cls==='m2')da=' stroke-dasharray="10 6"';if(cls==='thin')da=' stroke-dasharray="4 4"';if(cls==='sook')da=' stroke-dasharray="2 5"';
  return 'stroke="'+c+'" stroke-width="'+w+'"'+da;}
/* extent */
function extent(P,center){var m=1,mv=0.1,ms=0;P.items.forEach(function(it){
  if(it.k==='pt')m=Math.max(m,G.len(it.p));else if(it.k==='seg'){ms=Math.max(ms,G.len(it.a),G.len(it.b));}
  else if(it.k==='circ'||it.k==='sector')m=Math.max(m,G.len(it.c)+it.r);
  else if(it.k==='vec'){mv=Math.max(mv,G.len(it.a),G.len(G.add(it.a,it.v)));}});if(m<=1)m=ms;else m=Math.max(m,Math.min(ms,m*1.25));return {m:m,mv:mv};}
function Draw(P,opt){opt=opt||{};this.P=P;var e=extent(P);this.step=nice(e.m/9.5);this.sc=R0/(this.step*10);this.vstep=nice(e.mv/8);this.vsc=R0/(this.vstep*10);
  this.flip=!!opt.flip;this.abs=P.center==='A'||P.center==='none';}
Draw.prototype.xy=function(p,isV){var s=isV?this.vsc:this.sc,f=this.flip&&!isV?-1:1;return [p[0]*s*f,-p[1]*s*f];};
Draw.prototype.board=function(){var o=[],i,a,r;o.push('<g class="board">');
  if(this.abs){for(i=-10;i<=10;i++){r=i*R0/10;o.push('<line x1="'+r+'" y1="'+(-R0)+'" x2="'+r+'" y2="'+R0+'" stroke="#e3e8ee" stroke-width="1"/><line y1="'+r+'" x1="'+(-R0)+'" y2="'+r+'" x2="'+R0+'" stroke="#e3e8ee" stroke-width="1"/>');}
    o.push('<text x="'+(R0-6)+'" y="'+(-R0+18)+'" text-anchor="end" font-size="14" fill="#5a6b7d" data-fs="14">N</text>');}
  else{for(i=1;i<=10;i++)o.push('<circle cx="0" cy="0" r="'+(i*R0/10)+'" fill="none" stroke="'+(i%5?'#e3e8ee':'#c9d3de')+'" stroke-width="1"/>');
    for(a=0;a<360;a+=10){var u=G.V(a,1);o.push('<line x1="0" y1="0" x2="'+f1(u[0]*R0)+'" y2="'+f1(-u[1]*R0)+'" stroke="'+(a%30?'#eef1f5':'#d8dfe7')+'" stroke-width="1"/>');
      if(a%30===0){o.push('<text x="'+f1(u[0]*(R0+24))+'" y="'+f1(-u[1]*(R0+24)+5)+'" text-anchor="middle" font-size="14" data-fs="14" fill="#8b2e32">'+a+'</text>');
        o.push('<text x="'+f1(u[0]*(R0-26))+'" y="'+f1(-u[1]*(R0-26)+4)+'" text-anchor="middle" font-size="11" data-fs="11" fill="#1b5e3b">'+((a+180)%360)+'</text>');}}
    for(i=1;i<10;i++)o.push('<text x="'+(i*R0/10+2)+'" y="-3" font-size="11" data-fs="11" fill="#5a6b7d">'+G.fx(i*this.step,this.step<1?1:0).replace(/,0$/,'')+'</text>');}
  o.push('</g>');return o.join('');};
var HL='#b34700';
Draw.prototype.label=function(x,y,t,c){if(!t)return '';return '<text data-lab="1" data-ax="'+f1(x)+'" data-ay="'+f1(y)+'" x="'+f1(x+8)+'" y="'+f1(y-8)+'" font-size="15" data-fs="15" fill="'+c+'" stroke="#fff" stroke-width="4" paint-order="stroke" font-weight="600">'+esc(t)+'</text>';};
Draw.prototype.item=function(it,hl){var o=[],H=hl==='hl',c=H?HL:(COL[it.cls]||'#1a2330'),op='',a,b,p;
  if(it.k==='pt'){p=this.xy(it.p);o.push('<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+(H?7:5)+'" fill="'+c+'"'+op+'/>');o.push(this.label(p[0],p[1],it.lab,c));}
  else if(it.k==='seg'){a=this.xy(it.a);b=this.xy(it.b);o.push('<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" '+(H?style(it.cls).replace(/stroke="[^"]*"/,'stroke="'+HL+'"').replace(/stroke-width="[^"]*"/,'stroke-width="3.6"'):style(it.cls))+op+'/>');o.push(this.label((a[0]+b[0])/2,(a[1]+b[1])/2,it.lab,c));}
  else if(it.k==='circ'){p=this.xy(it.c);o.push('<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+f1(it.r*this.sc)+'" fill="none" '+(H?'stroke="'+HL+'" stroke-width="3"':style(it.cls,'circ'))+op+'/>');o.push(this.label(p[0]+it.r*this.sc*0.707,p[1]-it.r*this.sc*0.707,it.lab,c));}
  else if(it.k==='sector'){p=this.xy(it.c);var r=it.r*this.sc,a1=this.flip?it.a1+180:it.a1,a2=this.flip?it.a2+180:it.a2,u1=G.V(a1,r),u2=G.V(a2,r),large=G.n360(a2-a1)>180?1:0;
    o.push('<path d="M'+f1(p[0])+' '+f1(p[1])+' L'+f1(p[0]+u1[0])+' '+f1(p[1]-u1[1])+' A'+f1(r)+' '+f1(r)+' 0 '+large+' 1 '+f1(p[0]+u2[0])+' '+f1(p[1]-u2[1])+' Z" fill="'+c+'" fill-opacity="0.12" stroke="'+c+'" stroke-width="1"/>');
    var um=G.V(a1+G.n360(a2-a1)/2,r*0.8);o.push(this.label(p[0]+um[0],p[1]-um[1],it.lab,c));}
  else if(it.k==='vec'){a=this.xy(it.a,true);b=this.xy(G.add(it.a,it.v),true);var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/L,uy=dy/L,h=Math.min(16,L*0.4);
    o.push('<line x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'" stroke="'+c+'" stroke-width="3"'+op+'/>');
    o.push('<path d="M'+f1(b[0])+' '+f1(b[1])+' L'+f1(b[0]-ux*h-uy*h*0.45)+' '+f1(b[1]-uy*h+ux*h*0.45)+' L'+f1(b[0]-ux*h+uy*h*0.45)+' '+f1(b[1]-uy*h-ux*h*0.45)+' Z" fill="'+c+'"/>');
    o.push(this.label((a[0]+b[0])/2,(a[1]+b[1])/2,it.lab,c));}
  return '<g class="it" data-s="'+(it.s||0)+'"'+(H?' data-hl="1"':'')+'>'+o.join('')+'</g>';};
/* upto — номер шага (1..n), все элементы с s ≤ upto; текущий шаг — ярче */
function svg(P,upto,opt){opt=opt||{};var D=new Draw(P,opt),o=[],W=R0+48,n=P.steps.length;if(upto==null)upto=n;
  o.push(D.board());(P.fixed||[]).forEach(function(it){o.push(D.item(it,'').replace('<g class="it"','<g class="fx"'));});P.items.forEach(function(it){if(it.s<=upto)o.push(D.item(it,(!opt.all&&it.s===upto)?'hl':''));});
  var ruler=(D.abs?'1 клетка = ':'1 б. д. = ')+G.fx(D.step,D.step<1?1:0).replace(/,0$/,'')+' кбт; скорости: 1 б. д. = '+G.fx(D.vstep,D.vstep<1?2:0).replace(/,00$/,'').replace(/,0$/,'')+' кбт/мин';
  var title=(opt.title||'Планшет')+(D.abs?'':(D.flip?' — в центре М':' — в центре '+(P.center==='M'?'М':'К')));
  return '<svg class="oms-fig" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="'+(-W)+' '+(-W)+' '+(2*W)+' '+(2*W)+'" data-ruler="'+esc(ruler)+'" data-step="'+esc(opt.all?'Все шаги':('Шаг '+upto+' из '+n))+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+esc(title)+'"><rect x="'+(-W)+'" y="'+(-W)+'" width="'+(2*W)+'" height="'+(2*W)+'" fill="#fff"/>'+o.join('')+'</svg>';}
/* пустой планшет для ученика */
function blank(center,step,vstep){var P=new root.MPPlot(center||'K');var D=new Draw(P);D.step=step||10;D.sc=R0/(D.step*10);D.vstep=vstep||1;D.vsc=R0/(D.vstep*10);return D;}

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
root.MPPlotSVG={svg:svg,Draw:Draw,blank:blank,R0:R0,esc:esc,explode:explode,describe:describe,stepTexts:stepTexts};
})(typeof window!=='undefined'?window:global);
