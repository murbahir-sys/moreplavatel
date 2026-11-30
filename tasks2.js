/* Задачи гл. 3–4: ЭДЦ, оценка точности, ПДЦ, расхождение. */
(function(root){
'use strict';
var G=root.MPG,Plot=root.MPPlot,kb=root.MPkb,T=root.MPT;
var V=G.V,add=G.add,sub=G.sub,mul=G.mul,len=G.len,ang=G.ang,dot=G.dot,cross=G.cross,unit=G.unit,n360=G.n360,n180=G.n180,fx=G.fx,fc=G.fc,fq=G.fq;
function task(o){T.push(o);return o;}
/* ---------- ЭДЦ по засечкам (К относительно М) ---------- */
function edc(d,mode){/* d.obs: [[t,П,Д],...], d.KM, d.VM. mode 'lsq' | 'book' (по крайним засечкам) */
  var pts=d.obs.map(function(o){return {t:o[0],p:V(o[1],o[2])};}),f;
  if(mode==='book'){var a=pts[0],b=pts[pts.length-1],v=mul(sub(b.p,a.p),1/(b.t-a.t));f={v:v,r0:sub(a.p,mul(v,a.t))};}else f=G.lsq(pts);
  var vM=V(d.KM,kb(d.VM)),vK=add(vM,f.v),tl=pts[pts.length-1].t,tk=G.cpaT(f.r0,f.v),rk=add(f.r0,mul(f.v,tk));
  var o={pts:pts,vr:f.v,r0:f.r0,Vr:len(f.v),Kr:ang(f.v),vM:vM,vK:vK,KK:ang(vK),VK:len(vK)*6,tKR:tk,DKR:len(rk),PKR:ang(rk),rk:rk,tl:tl};
  var tp=G.lineT(f.r0,f.v,V(d.KM,1),true);if(tp!=null){o.tPER=tp;o.DPER=len(add(f.r0,mul(f.v,tp)));o.rp=add(f.r0,mul(f.v,tp));}
  return o;}
function obsTxt(obs){return obs.map(function(o){return fx(o[0],0)+' мин: '+fc(o[1])+' / '+fx(o[2],1)+' кбт';}).join('; ');}
/* таблица 3.2 (стр. 63): КУК 0/30/60/90; t 3/5/7; Д 50/100/150/200 → [σК°, σV уз] */
var T32={0:{3:[[3.5,1.4],[7.0,1.4],[10.5,1.4],[13.9,2.8]],5:[[2.1,.8],[4.2,.8],[6.3,.8],[8.4,1.6]],7:[[1.5,.6],[3.0,.6],[4.5,.6],[6.0,1.2]]},
 30:{3:[[3.7,1.4],[6.4,1.7],[9.3,2.2],[12.7,3.5]],5:[[2.2,.8],[3.9,1.0],[5.6,1.3],[7.7,2.1]],7:[[1.6,.6],[2.8,.7],[4.0,1.0],[5.5,1.5]]},
 60:{3:[[3.9,1.3],[5.0,2.3],[6.3,3.3],[9.9,4.5]],5:[[2.4,.8],[3.0,1.3],[3.8,2.0],[6.0,2.7]],7:[[1.7,.5],[2.1,1.0],[2.7,1.4],[4.3,1.9]]},
 90:{3:[[4.0,1.2],[4.0,2.5],[4.0,3.7],[8.1,4.9]],5:[[2.4,.7],[2.4,1.5],[2.4,2.2],[4.8,3.0]],7:[[1.7,.5],[1.7,1.1],[1.7,1.6],[3.5,2.1]]}};
function lerp(xs,ys,x){if(x<=xs[0])return ys[0];for(var i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);return ys[ys.length-1];}
function skp(qk,t,D){var q=Math.abs(n180(qk));if(q>90)q=180-q;var Q=[0,30,60,90],TT=[3,5,7],DD=[50,100,150,200];
  function at(qq,tt){return [lerp(DD,T32[qq][tt].map(function(x){return x[0];}),D),lerp(DD,T32[qq][tt].map(function(x){return x[1];}),D)];}
  function atq(qq){var a=TT.map(function(tt){return at(qq,tt);});return [lerp(TT,a.map(function(x){return x[0];}),t),lerp(TT,a.map(function(x){return x[1];}),t)];}
  var b=Q.map(atq);return {K:lerp(Q,b.map(function(x){return x[0];}),q),V:lerp(Q,b.map(function(x){return x[1];}),q),q:q};}
var T31=[['Расчёт ЭДЦ по пеленгам и дистанциям',1.0,1.5,2.0],['Расчёт манёвра расхождения с целью (включая ЭДЦ)',1.0,1.5,2.0],
  ['Предвычисление элементов заданной позиции при ЭДЦ',1.5,2.0,3.0],['Расчёт манёвра занятия, перемены, сохранения позиции',2.5,3.0,4.0]];
function edcPlot(d,o,P,center){
  var c=center==='K';
  function pos(r){return c?mul(r,-1):r;}/* в центре К рисуем М относительно К */
  P.step(c?'В центре — К. Засечки переводим в места М относительно К: ПК = ПМ ± 180°: '+obsTxt(d.obs)+'.':'В центре — М. Наносим засечки цели: '+obsTxt(d.obs)+'.');
  P.pt([0,0],c?'К0':'М0',c?'k':'m');o.pts.forEach(function(p){P.pt(pos(p.p),(c?'М':'К')+' '+fx(p.t,0)+'М',c?'m':'k');});
  P.step('Осредняющая линия (ЛОД) по всем засечкам — методом наименьших квадратов; Vρ = '+fx(o.Vr,2)+' кбт/мин, Кρ = '+fc(c?o.Kr+180:o.Kr)+'.');
  var a=pos(o.r0),b=pos(add(o.r0,mul(o.vr,Math.max(o.tKR,o.tl)*1.4+10)));P.seg(a,b,'ЛОД','lod');
  P.step('Перпендикуляр из центра на ЛОД: ДКР = '+fx(o.DKR,1)+' кбт; tКР = '+fx(o.tKR,1)+' мин от первой засечки ('+fx(o.tKR-o.tl,1)+' мин от последней).'+(o.DPER!=null?' ЛОД пересекает курс М: ДПЕР = '+fx(o.DPER,1)+' кбт, tПЕР = '+fx(o.tPER,1)+' мин.':''));
  P.seg([0,0],pos(o.rk),'ДКР','dkr');if(o.rp)P.pt(pos(o.rp),'В','k');
  if(c){P.step('Треугольник скоростей при К: VМ по КМ = '+fx(kb(d.VM),2)+' кбт/мин; из конца VМ против ЛОД откладываем Vρ; VК = VМ − Vρ: КК = '+fc(o.KK)+', VК = '+fx(o.VK,1)+' уз. Контроль: VМ = VК + Vρ.');
    P.vec(null,o.vM,'VМ','m');P.vec(null,o.vK,'VК','k');P.vec(o.vK,mul(o.vr,-1),'Vρ','r');}
  else{P.step('Треугольник скоростей при М: VК = VМ + Vρ: КК = '+fc(o.KK)+', VК = '+fx(o.VK,1)+' уз. Контроль: VК = VМ + Vρ, Vρ ∥ ЛОД.');
    P.vec(null,o.vM,'VМ','m');P.vec(o.vM,o.vr,'Vρ','r');P.vec(null,o.vK,'VК','k');}
}
var EX_EDC={KM:300,VM:21,obs:[[0,315,121.6],[3,313.5,104.9],[6,312.5,88.5]]};
task({id:'3.2',ch:3,title:'ЭДЦ по пеленгам и дистанциям в абсолютном движении (на карте)',page:'55–56',center:'A',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['obs','Засечки цели: t (мин), П, Д','obs']],ex:EX_EDC,
  out:[['KK','КК','c'],['VK','VК','v'],['SK','SК = К1Кn','d']],book:{KK:174.5,VK:15.5},
  bookNote:'Ответ учебника — графический, со стр. 61–62 (тот же пример в относительном движении).',
  solve:function(d){var P=new Plot('A'),R={},o=edc(d,'lsq'),vM=o.vM,i;
    P.step('Наносим места своего корабля М1…Мn по КМ = '+fc(d.KM)+' и SМ = VМ·t, из них — пеленги и дистанции, получаем места цели К1…Кn.');
    var ks=o.pts.map(function(p){var m=mul(vM,p.t);P.pt(m,'М '+fx(p.t,0)+'М','m');return {t:p.t,p:add(m,p.p)};});
    ks.forEach(function(k){P.pt(k.p,'К '+fx(k.t,0)+'М','k');});
    var f=G.lsq(ks);R.KK=ang(f.v);R.VK=len(f.v)*6;R.SK=len(f.v)*(ks[ks.length-1].t-ks[0].t);
    P.step('Осредняющая линия через места цели — курс цели КК = '+fc(R.KK)+'; SК = '+fx(R.SK,1)+' кбт за '+fx(ks[ks.length-1].t-ks[0].t,0)+' мин; VК = SК : Δt = '+fx(R.VK,1)+' уз.');
    P.seg(add(f.r0,mul(f.v,ks[0].t)),add(f.r0,mul(f.v,ks[ks.length-1].t)),'КК','lod');P.seg([0,0],mul(vM,ks[ks.length-1].t),'КМ','thin');
    return {R:R,plot:P};}});
task({id:'3.3',ch:3,title:'ЭДЦ на Ш-26М в относительном движении (в центре М или К)',page:'56–62',center:'K',centerSel:1,
  inp:[['KM','КМ','c'],['VM','VМ','v'],['obs','Засечки цели: t (мин), П, Д','obs'],['mode','Осредняющая линия','sel',[['lsq','МНК по всем засечкам'],['book','по крайним засечкам (как в учебнике)']]]],
  ex:{KM:300,VM:21,obs:EX_EDC.obs,mode:'lsq'},
  out:[['Vr','Vρ','w'],['Kr','Кρ (К относительно М)','c'],['KK','КК','c'],['VK','VК','v'],['DKR','ДКР','d'],['tKR','tКР от последней засечки','t'],['DPER','ДПЕР','d'],['tPER','tПЕР от последней засечки','t'],['qK0','КУ цели qК0','q'],['sK','СКП КК (табл. 3.2)','n'],['sV','СКП VК (табл. 3.2)','n']],
  book:{Vr:5.5,KK:174.5,VK:15.5,DKR:15,tKR:17,DPER:39,tPER:9},
  solve:function(d,opt){var P=new Plot((opt&&opt.center)||'K'),R={},o=edc(d,d.mode||'lsq'),ob=edc(d,d.mode==='book'?'lsq':'book');
    R.Vr=o.Vr;R.Kr=o.Kr;R.KK=o.KK;R.VK=o.VK;R.DKR=o.DKR;R.tKR=o.tKR-o.tl;R.DPER=o.DPER;R.tPER=o.tPER!=null?o.tPER-o.tl:null;
    R.qK0=n180(d.obs[0][1]+180-o.KK);var sk=skp(R.qK0,d.obs[d.obs.length-1][0]-d.obs[0][0],d.obs[0][2]);R.sK=sk.K;R.sV=sk.V;
    edcPlot(d,o,P,P.center);
    P.step('Другой способ осреднения ('+(d.mode==='book'?'МНК':'по крайним засечкам')+'): КК = '+fc(ob.KK)+', VК = '+fx(ob.VK,1)+' уз, ДКР = '+fx(ob.DKR,1)+' кбт. Точность по табл. 3.2 (КУ цели '+fx(sk.q,0)+'°, '+fx(d.obs[d.obs.length-1][0]-d.obs[0][0],0)+' мин, Д '+fx(d.obs[0][2],0)+' кбт): σКК ≈ '+fx(sk.K,1)+'°, σVК ≈ '+fx(sk.V,1)+' уз.');
    return {R:R,plot:P};}});
task({id:'3.4',ch:3,title:'Оценка точности и времени решения задачи ЭДЦ (табл. 3.1–3.3)',page:'62–64',center:'none',
  inp:[['QK','КУ цели','q'],['tn','Время наблюдения','t'],['D','Дистанция','d'],['type','Тип задачи (табл. 3.1)','sel',T31.map(function(r,i){return [String(i),r[0]];})],['tr','Время решения','t'],
       ['dK','Ошибка КК по КВНП, °','n'],['dV','Ошибка VК по КВНП, уз','n']],
  ex:{QK:60,tn:5,D:100,type:'0',tr:1.2,dK:7,dV:3},
  out:[['sK','σКК (табл. 3.2), °','n'],['sV','σVК (табл. 3.2), уз','n'],['mark','Оценка за время (табл. 3.1)','txt'],['kvnp','Оценка по КВНП (табл. 3.3)','txt']],
  book:{sK:3.0,sV:1.3},
  solve:function(d){var R={},s=skp(d.QK,d.tn,d.D),r=T31[+d.type||0];R.sK=s.K;R.sV=s.V;
    R.mark=d.tr<=r[1]?'отлично':d.tr<=r[2]?'хорошо':d.tr<=r[3]?'удовлетворительно':'неудовлетворительно';
    var K3={3:[[8,4],[11,6],[15,8]],5:[[6,3],[8,4],[10,6]],7:[[3,2],[4,3],[6,4]]},tt=d.tn<=3?3:d.tn<=5?5:7,row=K3[tt],nm=['отлично','хорошо','удовлетворительно'],k='неудовлетворительно';
    for(var i=0;i<3;i++)if(Math.abs(d.dK)<=row[i][0]&&Math.abs(d.dV)<=row[i][1]){k=nm[i];break;}R.kvnp=k;
    var P=new Plot('none');P.step('Табл. 3.2: КУ '+fx(s.q,0)+'°, t '+fx(d.tn,0)+' мин, Д '+fx(d.D,0)+' кбт (линейная интерполяция между столбцами): σКК = '+fx(s.K,1)+'°, σVК = '+fx(s.V,1)+' уз.');
    P.step('Табл. 3.1, «'+r[0]+'»: отлично ≤ '+fx(r[1],1)+', хорошо ≤ '+fx(r[2],1)+', удовл. ≤ '+fx(r[3],1)+' мин; время '+fx(d.tr,1)+' мин — «'+R.mark+'».');
    P.step('Табл. 3.3 (КВНП, '+tt+' мин): ошибки '+fx(d.dK,1)+'° и '+fx(d.dV,1)+' уз — «'+k+'».');
    return {R:R,plot:P};}});
/* ---------- ПДЦ по пеленгам (абсолютное движение, свой корабль может поворачивать) ---------- */
function ownPos(legs,t){/* legs: [[tn, КМ, VМ уз], ...] от t = 0 */ var p=[0,0],i;
  for(i=0;i<legs.length;i++){var t0=legs[i][0],t1=i+1<legs.length?legs[i+1][0]:Infinity;if(t<=t0)break;p=add(p,mul(V(legs[i][1],kb(legs[i][2])),Math.min(t,t1)-t0));}return p;}
function lsqSolve(A,b){/* нормальные уравнения, Гаусс */ var n=A[0].length,M=[],i,j,k;
  for(i=0;i<n;i++){M.push([]);for(j=0;j<=n;j++){var s=0;for(k=0;k<A.length;k++)s+=A[k][i]*(j<n?A[k][j]:b[k]);M[i].push(s);}}
  for(i=0;i<n;i++){var p=i;for(j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;var tmp=M[i];M[i]=M[p];M[p]=tmp;if(Math.abs(M[i][i])<1e-10)return null;
    for(j=0;j<n;j++)if(j!==i){var f=M[j][i]/M[i][i];for(k=i;k<=n;k++)M[j][k]-=f*M[i][k];}}
  return M.map(function(r,i){return r[n]/r[i];});}
function tma(d,kind){/* неизвестные: x0,y0 (К на t=0), vx,vy (кбт/мин) */
  var legs=d.legs,obs=d.obs,A=[],b=[],i;
  function brg(o){var u=V(o[1],1),m=ownPos(legs,o[0]);A.push([u[1],-u[0],o[0]*u[1],-o[0]*u[0]]);b.push(cross(m,u));}
  /* cross(K0 + t v − M, u) = 0 → K0x·uy − K0y·ux + t(vx·uy − vy·ux) = cross(M,u) */
  obs.forEach(brg);
  if(kind==='D'){var o=obs[d.iD],m=ownPos(legs,o[0]),k=add(m,V(o[1],d.D));A.push([1,0,o[0],0]);b.push(k[0]);A.push([0,1,0,o[0]]);b.push(k[1]);
    A.forEach(function(r,j){if(j>=obs.length){r.forEach(function(_,c){r[c]*=1000;});b[j]*=1000;}});}
  var x;
  if(kind==='KK'){var e=V(d.KK,1),A3=A.map(function(r){return [r[0],r[1],r[2]*e[0]+r[3]*e[1]];});var y=lsqSolve(A3,b);if(!y)return null;x=[y[0],y[1],y[2]*e[0],y[2]*e[1]];}
  else if(kind==='VK'){/* семейство решений по Д1: K0 = M(t1) + D1·u1 */
    var o1=obs[0],u1=V(o1[1],1),m1=ownPos(legs,o1[0]),best=null;
    function solveV(D1){var K1=add(m1,mul(u1,D1)),AA=[],bb=[];for(var j=1;j<obs.length;j++){var u=V(obs[j][1],1),m=ownPos(legs,obs[j][0]),dt=obs[j][0]-o1[0];
        AA.push([dt*u[1],-dt*u[0]]);bb.push(cross(sub(m,K1),u));}var v=lsqSolve(AA,bb);return v?{K1:K1,v:v}:null;}
    var vk=kb(d.VK),prev=null,sols=[];for(var D1=0.5;D1<=400;D1+=0.5){var s=solveV(D1);if(!s)continue;var g=len(s.v)-vk;if(prev&&prev.g*g<=0){var lo=D1-0.5,hi=D1;for(var it=0;it<60;it++){var mid=(lo+hi)/2,sm=solveV(mid),gm=len(sm.v)-vk;if((gm<=0)===(prev.g<=0))lo=mid;else hi=mid;}sols.push((lo+hi)/2);}prev={g:g};}
    if(!sols.length)return null;var D1s=sols[0],s1=solveV(D1s);x=[s1.K1[0]-s1.v[0]*o1[0],s1.K1[1]-s1.v[1]*o1[0],s1.v[0],s1.v[1]];var r=finish(x);r.alt=sols.slice(1);return r;}
  else x=lsqSolve(A,b);
  return x?finish(x):null;
  function finish(x){var k0=[x[0],x[1]],v=[x[2],x[3]],res={k0:k0,v:v,KK:ang(v),VK:len(v)*6,D:[],legs:legs};
    obs.forEach(function(o){var k=add(k0,mul(v,o[0])),m=ownPos(legs,o[0]);res.D.push(len(sub(k,m)));});return res;}
}
function tmaPlot(d,r,P,txt){
  P.step('Прокладка в абсолютном движении (карта, Ш-30): места ПЛ М1…Мn по курсам и скоростям ('+d.legs.map(function(l){return 'с '+fx(l[0],0)+' мин КМ '+fc(l[1])+', '+fx(l[2],1)+' уз';}).join('; ')+'), из них пеленги на цель.');
  d.obs.forEach(function(o,i){var m=ownPos(d.legs,o[0]);P.pt(m,'М'+(i+1),'m');P.ray(m,o[1],Math.max(r.D[i]*1.25,20),'П'+(i+1),'thin');});
  P.step(txt);
  d.obs.forEach(function(o,i){P.pt(add(r.k0,mul(r.v,o[0])),'К'+(i+1),'k');});
  var t1=d.obs[0][0],tn=d.obs[d.obs.length-1][0];P.seg(add(r.k0,mul(r.v,t1-2)),add(r.k0,mul(r.v,tn+2)),'КК','lod');
  P.step('КК = '+fc(r.KK)+', VК = SК : (Тn − Т1) = '+fx(r.VK,1)+' уз; дистанции: '+r.D.map(function(x,i){return 'Д'+(i+1)+' = '+fx(x,1);}).join(', ')+' кбт.');
}
/* примеры для ПДЦ составлены программой (в учебнике числовых примеров нет): прямая задача → пеленги, округлённые до 0,1° */
function makeObs(legs,k0,KK,VK,ts){var v=V(KK,kb(VK));return ts.map(function(t){var k=add(k0,mul(v,t)),m=ownPos(legs,t),r=sub(k,m);return [t,Math.round(ang(r)*10)/10,Math.round(len(r)*10)/10];});}
var L1=[[0,30,6]],K0=V(60,60);
function bOnly(obs){return obs.map(function(o){return [o[0],o[1]];});}
var OB3=makeObs(L1,K0,280,12,[0,3,6]);
var tmaOut=[['KK','КК','c'],['VK','VК','v'],['D1','Д1','d'],['D2','Д2','d'],['D3','Д3','d']];
var GEN='Пример составлен программой: в учебнике задачи этого раздела даны в общем виде, без чисел.';
function tmaTask(id,title,page,kind,extra,ex,book,txt){
  task({id:id,ch:3,title:title,page:page,center:'A',gen:1,
    inp:[['legs','Свой корабль: с t (мин) — КМ, VМ','legs'],['obs','Пеленги: t (мин), П','brg']].concat(extra),ex:ex,
    out:kind==='4'||kind==='const'||kind==='2rel'?[['KK','КК','c'],['VK','VК','v'],['Dn','Д на последний пеленг','d']]:tmaOut,book:book,bookNote:GEN,
    solve:function(d){var dd={legs:d.legs,obs:d.obs,D:d.D,iD:d.iD!=null?(+d.iD):0,KK:d.KK,VK:d.VK},r=tma(dd,kind==='4'||kind==='const'||kind==='2rel'?'B':kind);
      if(!r)return {err:'Задача не решается: проверьте пеленги (при одних пеленгах без дистанции свой корабль должен изменить курс или скорость).'};
      var R={KK:r.KK,VK:r.VK,D1:r.D[0],D2:r.D[1],D3:r.D[2],Dn:r.D[r.D.length-1]},P=new Plot('A');tmaPlot(dd,r,P,txt(dd,r));
      if(r.alt&&r.alt.length)P.step('Есть второе решение с Д1 = '+fx(r.alt[0],1)+' кбт — выбирают по данным наблюдения.');
      return {R:R,plot:P};}});}
tmaTask('3.5.1','ПДЦ по трём пеленгам и дистанции (3П + Д1, Д2 или Д3)','65–75','D',[['iD','Дистанция измерена на пеленге','sel',[['0','Д1'],['1','Д2'],['2','Д3']]],['D','Д','d']],
  {legs:L1,obs:bOnly(OB3),iD:'0',D:OB3[0][2]},{},function(d){return 'На пеленге П'+(d.iD+1)+' откладываем Д = '+fx(d.D,1)+' кбт — истинное место цели; курс цели проводим так, чтобы отрезки между пеленгами были пропорциональны интервалам времени (АВ = К1А·(Т3 − Т2)/(Т2 − Т1)). Аналитически — решение системы уравнений пеленгов.';});
tmaTask('3.5.2','ПДЦ по трём пеленгам и скорости цели (3П + VК)','75–78','VK',[['VK','VК','v']],{legs:L1,obs:bOnly(OB3),VK:12},{},function(){return 'Подбираем место цели на первом пеленге так, чтобы её путь по пеленгам П2, П3 соответствовал скорости VК.';});
tmaTask('3.5.3','ПДЦ по трём пеленгам и курсу цели (3П + КК)','78–80','KK',[['KK','КК','c']],{legs:L1,obs:bOnly(OB3),KK:280},{},function(){return 'Проводим линию курса цели КК так, чтобы отрезки между пеленгами были пропорциональны интервалам времени.';});
var L2=[[0,30,6],[6,120,8]],OB4=makeObs(L2,K0,280,12,[0,3,6,12]);
tmaTask('3.5.4','ПДЦ по четырём пеленгам (способ фиктивного пеленга)','80–82','4',[],{legs:L2,obs:bOnly(OB4)},{},function(){return 'После третьего пеленга ПЛ меняет курс; четвёртый пеленг пересекаем с фиктивным пеленгом П4Ф (из фиктивной точки на прежнем курсе) — получаем место цели К4. Аналитически — совместное решение уравнений всех пеленгов.';});
var L3=[[0,60,4],[9,150,8]],OB5=makeObs(L3,K0,280,12,[0,3,6,9,12,15]);
tmaTask('3.5.5','ПДЦ способом постоянства пеленга','82–85','const',[],{legs:L3,obs:bOnly(OB5)},{},function(){return 'На курсе КМ1 подбором скорости добиваемся постоянства пеленга, затем значительно меняем курс; места цели — в пересечении истинных и фиктивных пеленгов. Аналитически — совместное решение уравнений всех пеленгов.';});
var L4=[[0,60,4],[9,150,8]],OB6=makeObs(L4,K0,280,12,[0,3,6,9,12,15]);
tmaTask('3.5.6','ПДЦ способом двух относительных курсов (Ш-26М)','85–87','2rel',[],{legs:L4,obs:bOnly(OB6)},{},function(){return 'По трём пеленгам на каждом курсе получаем два относительных курса; точка пересечения линий, проведённых из концов VМ1 и VМ2 параллельно относительным курсам, даёт конец вектора VК. Аналитически — совместное решение уравнений всех пеленгов.';});
task({id:'3.6',ch:3,title:'Планшет Ш-30: путь, время, скорость в абсолютном движении',page:'87–90',center:'none',
  inp:[['V','V','v'],['t','t','t'],['S','S (для расчёта t)','d']],ex:{V:18,t:5,S:16},
  out:[['St','S = V·t','d'],['tS','t = S : V','t']],book:{St:15},
  solve:function(d){var R={St:kb(d.V)*d.t,tS:d.S/kb(d.V)},P=new Plot('none');P.step('V = '+fx(d.V,1)+' уз = '+fx(kb(d.V),2)+' кбт/мин; S = V·t = '+fx(R.St,1)+' кбт; t = S : V = '+fx(R.tS,1)+' мин.');return {R:R,plot:P};}});
/* ---------- гл. 4: расхождение ---------- */
function cpa(r0,v){var t=Math.max(0,G.cpaT(r0,v));return {t:t,D:len(add(r0,mul(v,t))),r:add(r0,mul(v,t))};}
function avoid(d,targets){/* targets: [{obs}] ; d: KM,VM,DB,TU; варианты: KM1; VM2; KM3,VM3 */
  var res=targets.map(function(tg){var o=edc({KM:d.KM,VM:d.VM,obs:tg.obs},'lsq');o.ru=add(o.r0,mul(o.vr,d.TU));return o;});
  function trial(KM,VM){var vM=V(KM,kb(VM));return res.map(function(o){var vr=sub(o.vK,vM),c=cpa(o.ru,vr);return {vr:vr,D:c.D,t:d.TU+c.t,r:c.r,Vr:len(vr)};});}
  function safe(KM,VM){return trial(KM,VM).every(function(x){return x.D>=d.DB-1e-9;});}
  var crit={};/* минимальный отворот вправо */
  for(var a=0;a<=180;a+=0.5){if(safe(d.KM+a,d.VM)){var lo=Math.max(0,a-0.5),hi=a;for(var i=0;i<50;i++){var m=(lo+hi)/2;if(safe(d.KM+m,d.VM))hi=m;else lo=m;}crit.KM1=n360(d.KM+hi);break;}}
  for(var v=d.VM;v>=0;v-=0.25){if(safe(d.KM,v)){var lo2=v,hi2=Math.min(d.VM,v+0.25);for(var j=0;j<50;j++){var m2=(lo2+hi2)/2;if(safe(d.KM,m2))lo2=m2;else hi2=m2;}crit.VM2=lo2;break;}}
  if(d.KM3!=null)for(var w=d.VM;w>=0;w-=0.25){if(safe(d.KM3,w)){var lo3=w,hi3=Math.min(d.VM,w+0.25);for(var k=0;k<50;k++){var m3=(lo3+hi3)/2;if(safe(d.KM3,m3))lo3=m3;else hi3=m3;}crit.VM3=lo3;break;}}
  return {res:res,trial:trial,safe:safe,crit:crit};
}
function retT(r,vr,vr0,DB){/* можно вернуться на прежний курс: прежняя ЛОД из текущей точки не входит в окружность ДБЕЗ */
  function ok(t){var p=add(r,mul(vr,t)),u=unit(vr0);return dot(p,u)>=0?len(p)>=DB:Math.abs(cross(p,u))>=DB;}
  for(var t=0;t<300;t+=0.25)if(ok(t)){var lo=Math.max(0,t-0.25),hi=t;for(var i=0;i<40;i++){var m=(lo+hi)/2;if(ok(m))hi=m;else lo=m;}return hi;}return null;}
var OBS45=[[0,45,130],[2,44.5,122],[4,44,114],[6,43,106]];
function avoidTask(id,title,page,ex,book,method,note){
  task({id:id,ch:4,title:title,page:page,center:'M',bookNote:note,
    inp:[['KM','КМ','c'],['VM','VМ','v'],['obs','Засечки цели: t (мин), П, Д','obs'],['DB','ДБЕЗ','d'],['TU','ТУПР (от первой засечки)','t'],
      ['KM1','Вариант 1: курс КМ1','c'],['VM2','Вариант 2: скорость VМ2','v',{zero:1}],['KM3','Вариант 3: курс КМ3','c'],['VM3','Вариант 3: скорость VМ3','v',{zero:1}]],
    ex:ex,
    out:[['KK','КК','c'],['VK','VК','v'],['Vr','Vρ','w'],['DKR','ДКР','d'],['tKR','tКР','t'],['DPER','ДПЕР','d'],['tPER','tПЕР','t'],['danger','Цель опасна?','txt'],
      ['DKR1','ДКР1 (курсом КМ1)','d'],['t1','Окончание расхождения t1','t'],['DKR2','ДКР2 (скоростью VМ2)','d'],['t2','Окончание t2','t'],['DKR3','ДКР3 (КМ3 и VМ3)','d'],['t3','Окончание t3','t'],
      ['cKM1','Наименьший отворот вправо: КМ1 для ДБЕЗ','c'],['cVM2','Наибольшая скорость VМ2 для ДБЕЗ','v']],
    book:book,
    solve:function(d){var A=avoid(d,[{obs:d.obs}]),o=A.res[0],R={},P=new Plot('M');
      R.KK=o.KK;R.VK=o.VK;R.Vr=o.Vr;R.DKR=o.DKR;R.tKR=o.tKR;R.DPER=o.DPER;R.tPER=o.tPER;R.danger=o.DKR<d.DB?'да':'нет';
      edcPlot({KM:d.KM,VM:d.VM,obs:d.obs},o,P,'M');
      P.step('ДБЕЗ = '+fx(d.DB,1)+' кбт: ДКР '+(o.DKR<d.DB?'< ДБЕЗ — цель опасна, нужен манёвр.':'≥ ДБЕЗ — цель не опасна.')+' Упреждённая точка на ТУПР = '+fx(d.TU,1)+' мин: SρУПР = Vρ·ТУПР.');
      P.circ([0,0],d.DB,'ДБЕЗ','db');P.pt(o.ru,'КУПР '+fx(d.TU,0)+'М','k');
      var tg=G.tangents(o.ru,d.DB);if(tg){P.step('Касательные из КУПР к окружности ДБЕЗ — границы СООК (сектор опасных относительных курсов): '+fc(tg[0])+' … '+fc(tg[1])+'.');
        P.ray(o.ru,tg[0],len(o.ru)*1.3,'','sook');P.ray(o.ru,tg[1],len(o.ru)*1.3,'СООК','sook');}
      var v=[['1',d.KM1,d.VM],['2',d.KM,d.VM2],['3',d.KM3,d.VM3]];
      v.forEach(function(x){if(x[1]==null||x[2]==null||isNaN(x[1])||isNaN(x[2]))return;var tr=A.trial(x[1],x[2])[0];R['DKR'+x[0]]=tr.D;R['t'+x[0]]=tr.t;
        var vm=V(x[1],kb(x[2])),back=retT(o.ru,tr.vr,o.vr,d.DB);R['ret'+x[0]]=back!=null?d.TU+back:null;
        P.step('Вариант '+x[0]+': КМ = '+fc(x[1])+', VМ = '+fx(x[2],1)+' уз; Vρ'+x[0]+' = VК − VМ = '+fx(tr.Vr,2)+' кбт/мин; из КУПР проводим ЛОД'+x[0]+': ДКР'+x[0]+' = '+fx(tr.D,1)+' кбт '+(tr.D>=d.DB?'(безопасно)':'(меньше ДБЕЗ — опасно!)')+'; окончание t'+x[0]+' = ТУПР + Sρ'+x[0]+' : Vρ'+x[0]+' = '+fx(tr.t,1)+' мин.'+(back!=null?' На прежний курс и скорость можно вернуться не раньше '+fx(d.TU+back,1)+' мин.':''));
        P.vec(null,vm,'VМ'+x[0],'m2');P.seg(o.ru,add(o.ru,mul(tr.vr,(tr.t-d.TU)*1.3+5)),'ЛОД'+x[0],'lod2');});
      R.cKM1=A.crit.KM1;R.cVM2=A.crit.VM2;
      P.step('Точно для ДКР = ДБЕЗ: наименьший отворот вправо — КМ1 = '+(A.crit.KM1!=null?fc(A.crit.KM1):'нет')+'; наибольшая скорость на прежнем курсе — VМ2 = '+(A.crit.VM2!=null?fx(A.crit.VM2,1)+' уз':'нет (М0 в СООК — расхождение скоростью невозможно)')+'.'+(A.crit.VM3!=null&&d.KM3!=null?' На курсе КМ3 — VМ3 не больше '+fx(A.crit.VM3,1)+' уз.':''));
      if(method==='mmf')P.step('Метод ММФ: треугольник скоростей строят в точке цели (из конца Vρ за 10 мин откладывают −VМ), результат тот же.');
      return {R:R,plot:P};}});}
avoidTask('4.2','Расхождение с одиночной целью: курсом, скоростью, курсом и скоростью (метод секторов)','95–101, 122–127',
  {KM:0,VM:18,obs:OBS45,DB:30,TU:11,KM1:40,VM2:6,KM3:30,VM3:9},
  {KK:280,VK:18,DKR:10,tKR:27,DPER:14,tPER:24,DKR1:38,t1:24,DKR2:52,t2:30,DKR3:48,t3:28},'sec',
  'Ответы учебника — графические (рис. 4.15, стр. 124); в тексте стр. 123–124 другие: ДКР 11 кбт, tКР 25 мин, tПЕР 22 мин, КК 275°, VК 19,8 уз.');
avoidTask('4.3.3','Расхождение методом ММФ','115–121, 130–134',
  {KM:0,VM:18,obs:OBS45,DB:30,TU:11,KM1:40,VM2:6,KM3:20,VM3:9},
  {KK:280,VK:18,DKR:11,tKR:27,DPER:14,tPER:24,DKR1:30,t1:30,DKR2:52,t2:38,DKR3:48,t3:34},'mmf','Ответы учебника — с рис. 4.17 (стр. 131).');
/* несколько целей, метод секторов (Морев) */
var OBS2=[[0,330,100],[2,331,94.4],[4,332.1,88.8],[6,333.2,83.3]];
task({id:'4.3.1',ch:4,title:'Расхождение с несколькими целями (метод секторов, И. П. Морев)',page:'102–108',center:'M',gen:1,
  bookNote:'Цель № 1 — данные табл. 4.5; цель № 2 добавлена программой: в учебнике задачи с несколькими целями даны в общем виде.',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['obs','Цель № 1: t, П, Д','obs'],['obs2','Цель № 2: t, П, Д','obs'],['DB','ДБЕЗ','d'],['TU','ТУПР','t'],['KM3','Курс КМ3 (вариант 3)','c']],
  ex:{KM:0,VM:18,obs:OBS45,obs2:OBS2,DB:30,TU:11,KM3:40},
  out:[['KK1','КК цели 1','c'],['VK1','VК цели 1','v'],['DKR1','ДКР цели 1','d'],['KK2','КК цели 2','c'],['VK2','VК цели 2','v'],['DKR2','ДКР цели 2','d'],
       ['cKM1','КМ1 для расхождения с обеими целями','c'],['cVM2','VМ2 для обеих целей','v'],['cVM3','VМ3 на курсе КМ3','v'],['tr','tрасх = tр1 + tр2','t']],
  book:{},
  solve:function(d){var A=avoid(d,[{obs:d.obs},{obs:d.obs2}]),R={},P=new Plot('M'),o1=A.res[0],o2=A.res[1];
    R.KK1=o1.KK;R.VK1=o1.VK;R.DKR1=o1.DKR;R.KK2=o2.KK;R.VK2=o2.VK;R.DKR2=o2.DKR;R.cKM1=A.crit.KM1;R.cVM2=A.crit.VM2;R.cVM3=A.crit.VM3;
    P.step('Для каждой цели — ЭДЦ по засечкам и параметры расхождения: цель 1 — КК '+fc(o1.KK)+', VК '+fx(o1.VK,1)+' уз, ДКР '+fx(o1.DKR,1)+' кбт; цель 2 — КК '+fc(o2.KK)+', VК '+fx(o2.VK,1)+' уз, ДКР '+fx(o2.DKR,1)+' кбт.');
    P.pt([0,0],'М0','m');[o1,o2].forEach(function(o,i){o.pts.forEach(function(p){P.pt(p.p,'№'+(i+1)+' '+fx(p.t,0)+'М','k');});P.seg(o.r0,add(o.r0,mul(o.vr,o.tKR*1.4+10)),'ЛОД'+(i+1),'lod');P.pt(o.ru,'КУПР'+(i+1),'k');
      var tg=G.tangents(o.ru,d.DB);if(tg){P.ray(o.ru,tg[0],len(o.ru)*1.3,'','sook');P.ray(o.ru,tg[1],len(o.ru)*1.3,'СООК'+(i+1),'sook');}});
    P.circ([0,0],d.DB,'ДБЕЗ','db');P.vec(null,V(d.KM,kb(d.VM)),'VМ','m');
    P.step('Расхождение курсом: из двух курсов, выводящих VМ за СООК каждой цели, выбираем больший отворот вправо — КМ1 = '+(A.crit.KM1!=null?fc(A.crit.KM1):'нет')+'. Скоростью — меньшая из двух скоростей: VМ2 = '+(A.crit.VM2!=null?fx(A.crit.VM2,1)+' уз':'нет')+'. На курсе КМ3 = '+fc(d.KM3)+' — VМ3 ≤ '+(A.crit.VM3!=null?fx(A.crit.VM3,1)+' уз':'нет')+'.');
    if(A.crit.KM1!=null){var tr=A.trial(A.crit.KM1,d.VM);R.tr=Math.max(tr[0].t,tr[1].t);P.vec(null,V(A.crit.KM1,kb(d.VM)),'VМ1','m2');tr.forEach(function(x,i){P.seg(A.res[i].ru,add(A.res[i].ru,mul(x.vr,(x.t-d.TU)*1.3+5)),'ЛОД'+(i+1)+'′','lod2');});
      P.step('Время расхождения с обеими целями tрасх = tр1 + tр2 = '+fx(R.tr,1)+' мин (до прохода кратчайшей дистанции последней целью).');}
    return {R:R,plot:P};}});
/* метод относительных смещений (Деменцов) */
task({id:'4.3.2',ch:4,title:'Расхождение методом относительных смещений (В. П. Деменцов)',page:'108–115, 127–130',center:'M',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['obs','Засечки цели: t (мин), П, Д','obs'],['DB','ДБЕЗ','d'],['TU','ТУПР','t'],['PS','Направление смещения ПМ (КУМ 110…160°)','c']],
  ex:{KM:0,VM:18,obs:OBS45,DB:30,TU:11,PS:120},
  out:[['DKR','ДКР','d'],['tKR','tКР','t'],['SM','SМ = М0М1′','d'],['KM1','КМ1','c'],['dV','ΔVМ','w'],['tM','tМ = SМ : ΔVМ','t'],['safe','tМ < tКР?','txt'],['tr','tрасх','t']],
  book:{DKR:11,tKR:26,SM:20,KM1:60,dV:3,tM:7,tr:30},
  bookNote:'На рис. 4.16 подписано SМ = 22 кбт, в тексте — 20 кбт.',
  solve:function(d){var o=edc({KM:d.KM,VM:d.VM,obs:d.obs},'lsq'),R={},P=new Plot('M');o.ru=add(o.r0,mul(o.vr,d.TU));R.DKR=o.DKR;R.tKR=o.tKR;
    edcPlot({KM:d.KM,VM:d.VM,obs:d.obs},o,P,'M');P.circ([0,0],d.DB,'ДБЕЗ','db');
    var u=V(d.PS,1),uh=unit(o.vr),c=cross(u,uh),s0=cross(o.r0,uh),side=-s0>=0?1:-1,best=null;
    [d.DB,-d.DB].forEach(function(DB){var s=(DB+s0)/c;var p=mul(u,s);if(s>0&&cross(sub(p,o.r0),uh)*side>0&&(best==null||s<best))best=s;});
    if(best==null)return {err:'Смещение в этом направлении не уводит от ЛОД: выберите другое направление (КУМ 110…160° на борт, противоположный цели).'};
    R.SM=best;var M1=mul(u,best),vM=V(d.KM,kb(d.VM)),q=G.alongToSpeed(vM,u,kb(d.VM));
    if(!q||q.l<=0)return {err:'Нельзя получить смещение в этом направлении той же скоростью.'};
    R.dV=q.l;R.KM1=ang(q.v);R.tM=best/q.l;R.safe=R.tM<o.tKR-d.TU?'да':'нет';
    P.step('Точка относительного смещения М1′ по ПМ = '+fc(d.PS)+' на ДБЕЗ от ЛОД: SМ = М0М1′ = '+fx(best,1)+' кбт.');P.pt(M1,'М1′','m');P.seg([0,0],M1,'SМ','m2');
    P.step('Из конца VМ параллельно SМ — до окружности VМ: ΔVМ = '+fx(q.l,2)+' кбт/мин, КМ1 = '+fc(R.KM1)+'; tМ = SМ : ΔVМ = '+fx(R.tM,1)+' мин; '+(R.safe==='да'?'tМ < tКР — манёвр безопасен по времени.':'tМ ≥ tКР — манёвр не успеть!'));
    P.vec(null,vM,'VМ','m');P.vec(vM,mul(u,q.l),'ΔVМ','r');P.vec(null,q.v,'VМ1','m2');
    var vr1=sub(o.vK,q.v),A=add(o.ru,mul(vr1,R.tM)),c2=cpa(A,o.vr);R.tr=d.TU+R.tM+c2.t;R.DKRn=c2.D;
    P.step('Контроль: из КУПР по ЛОД′ (Vρ′ = '+fx(len(vr1),2)+' кбт/мин) за tМ — точка поворота на прежний курс ('+fx(d.TU+R.tM,1)+' мин); дальше по прежней ЛОД: ДКР = '+fx(c2.D,1)+' кбт; tрасх = '+fx(R.tr,1)+' мин.');
    P.seg(o.ru,A,'ЛОД′','lod2');P.seg(A,add(A,mul(o.vr,c2.t*1.3+5)),'ЛОМ','lod2');P.pt(A,'А','k');
    return {R:R,plot:P};}});
root.MPedc=edc;root.MPtma=tma;root.MPavoid=avoid;root.MPown=ownPos;
})(typeof window!=='undefined'?window:global);
