/* Блок 1: 14 типов задач по практикуму тактического маневрирования (P01–P14).
   ES5 (NW.js 0.14.7 / Chromium 50). Старые задачи v1.1.1 сохраняются в MPT_HIDDEN. */
(function(root){
'use strict';
var G=root.MPG,Plot=root.MPPlot,kb=root.MPkb;
var V=G.V,add=G.add,sub=G.sub,mul=G.mul,len=G.len,ang=G.ang,dot=G.dot,cross=G.cross,unit=G.unit,n360=G.n360,n180=G.n180,fx=G.fx,fc=G.fc,fq=G.fq;

/* Сохраняем все задачи v1.1.1 в MPT_HIDDEN, чтобы при необходимости вернуть без переписывания */
root.MPT_HIDDEN=(root.MPT||[]).slice();
root.MPT=[];
var T=root.MPT;

function task(o){
  o.block=1;
  o.srcLabel='Практикум';
  T.push(o);
  return o;
}
function PMof(r){return n360(ang(r)+180);}
function fitLine(pts){
  var n=pts.length,t0=pts[0].t,tm=0,mx=0,my=0,i;
  for(i=0;i<n;i++){tm+=pts[i].t-t0;mx+=pts[i].p[0];my+=pts[i].p[1];}
  tm/=n;mx/=n;my/=n;
  var den=0,vx=0,vy=0;
  for(i=0;i<n;i++){var e=(pts[i].t-t0)-tm;den+=e*e;vx+=e*(pts[i].p[0]-mx);vy+=e*(pts[i].p[1]-my);}
  var v=den>1e-9?[vx/den,vy/den]:[0,0];
  var p0=[mx-v[0]*tm,my-v[1]*tm];
  return {p0:p0,v:v,t0:t0};
}
function fastestDist(vK,m0,VM,DZ,away){
  var v=kb(VM),lo=0,hi=1;
  function f(t){var c=sub(m0,mul(vK,t));return away?len(c)+v*t-DZ:len(c)-v*t-DZ;}
  if(away?f(0)>=0:f(0)<=0)return {t:0,vM:V(0,v),KM:0,Vr:len(sub(V(0,v),vK)),S:0,c:m0};
  var k=0;while((away?f(hi)<0:f(hi)>0)&&k++<60)hi*=2;
  if(k>=60)return null;
  for(var i=0;i<80;i++){var m=(lo+hi)/2;if(away?f(m)<0:f(m)>0)lo=m;else hi=m;}
  var t=(lo+hi)/2,c=sub(m0,mul(vK,t)),u=away?unit(c):mul(unit(c),-1),vM=mul(u,v),vr=sub(vM,vK);
  return {t:t,vM:vM,KM:ang(vM),Vr:len(vr),vr:vr,S:len(vr)*t,c:c};
}

/* ---------- P01: ЭДЦ на морской навигационной карте ---------- */
task({id:'P01',title:'Определение курса и скорости цели по пеленгам и дистанциям на морской навигационной карте',center:'A',
  inp:[['KM','Км (курс своего корабля)','c'],['VM','Vм (скорость своего корабля)','v'],['obs','Засечки: Тс, Пм, D (кбт)','obs']],
  exs:[{d:{KM:230,VM:21,obs:[[0,35,120],[4,40,115],[10,48,109],[15,55,105]]},book:{KC:197,VC:30,SC:75}}],
  out:[['KC','Кц (курс цели)','c'],['VC','Vц (скорость цели)','v'],['VCk','Vц (кбт/мин)','w'],['SC','Sц (путь цели)','d'],['dt','Δt (время наблюдения)','t']],
  solve:function(d){
    var obs=d.obs;if(!obs||obs.length<2)return {err:'Нужно не менее 2 засечек.'};
    var P=new Plot('A'),R={},vM=V(d.KM,kb(d.VM)),t0=obs[0][0],ms=[],cs=[],i;
    for(i=0;i<obs.length;i++){
      var dt=obs[i][0]-t0,m=mul(vM,dt),c=add(m,V(obs[i][1],obs[i][2]));
      ms.push({t:obs[i][0],p:m});cs.push({t:obs[i][0],p:c});
    }
    var fl=fitLine(cs),cA=cs[0].p,cB=cs[cs.length-1].p,totT=cs[cs.length-1].t-t0;
    if(totT<=0)return {err:'Время засечек должно возрастать.'};
    var dC=sub(cB,cA);
    R.KC=ang(fl.v);R.VCk=len(fl.v);R.VC=R.VCk*6;R.SC=len(dC);R.dt=totT;
    P.step('Наносим путь своего корабля по Км = '+fc(d.KM)+' со скоростью Vм = '+fx(d.VM,1)+' уз ('+fx(kb(d.VM),2)+' кбт/мин).');
    P.seg(ms[0].p,ms[ms.length-1].p,'Путь М','m');
    for(i=0;i<ms.length;i++)P.pt(ms[i].p,'М'+(i+1)+' '+G.hmB(ms[i].t),'m');
    P.step('От счислимых мест своего корабля по измеренным пеленгам и дистанциям наносим обсервованные места цели.');
    for(i=0;i<cs.length;i++){P.seg(ms[i].p,cs[i].p,'П'+(i+1),'thin');P.pt(cs[i].p,'Ц'+(i+1)+' '+G.hmB(cs[i].t),'k');}
    P.step('Через места цели проводим линию пути цели: Кц = '+fc(R.KC)+', Sц = '+fx(R.SC,1)+' кбт за '+fx(totT,1)+' мин, Vц = '+fx(R.VCk,2)+' кбт/мин = '+fx(R.VC,1)+' уз.');
    P.seg(cA,cB,'Путь Ц','lod');
    return {R:R,plot:P};
  }
});

/* ---------- P02: ЭДЦ на маневренном планшете ---------- */
task({id:'P02',title:'Определение курса и скорости цели по пеленгам и дистанциям на маневренном планшете',center:'M',
  inp:[['KM','Км','c'],['VM','Vм','v'],['obs','Засечки: Тс, Пм, D (кбт)','obs']],
  exs:[
    {d:{KM:30,VM:18,obs:[[1180,113.5,90],[1185,123,70],[1190,137.5,55]]},book:{Vr:4.3,KC:309,VC:21}},
    {d:{KM:30,VM:18,obs:[[640,80,90],[643,77,75],[646,75.5,60]]},book:{KC:309,Vru:30,VC:24}}
  ],
  out:[['KC','Кц (курс цели)','c'],['VC','Vц (скорость цели)','v'],['Kr','Кρ (относительный курс цели)','c'],['Vr','Vρ (кбт/мин)','w'],['Vru','Vρ (уз)','v']],
  solve:function(d){
    var obs=d.obs;if(!obs||obs.length<2)return {err:'Нужно не менее 2 засечек.'};
    var P=new Plot('M'),R={},vM=V(d.KM,kb(d.VM)),pts=[],i;
    for(i=0;i<obs.length;i++)pts.push({t:obs[i][0],p:V(obs[i][1],obs[i][2])});
    var fl=fitLine(pts),vr=fl.v,vC=add(vM,vr);
    R.Kr=ang(vr);R.Vr=len(vr);R.Vru=R.Vr*6;R.KC=ang(vC);R.VC=len(vC)*6;
    P.step('В центре планшета — свой корабль М0. По пеленгам и дистанциям наносим относительные места цели.');
    P.pt([0,0],'М0','m');
    for(i=0;i<pts.length;i++)P.pt(pts[i].p,'Ц'+(i+1)+' '+G.hmB(pts[i].t),'k');
    P.step('Через места цели проводим ЛОД цели: Кρ = '+fc(R.Kr)+', Vρ = '+fx(R.Vr,2)+' кбт/мин ('+fx(R.Vru,1)+' уз).');
    P.seg(pts[0].p,pts[pts.length-1].p,'ЛОД Ц','lod');
    P.step('Строим треугольник скоростей: Vм по Км = '+fc(d.KM)+', из конца Vм откладываем Vρ параллельно ЛОД цели; замыкающий вектор Vц = Vм + Vρ даёт Кц = '+fc(R.KC)+', Vц = '+fx(R.VC,1)+' уз.');
    P.vec(null,vM,'Vм','m');P.vec(vM,vr,'Vρ','r');P.vec(null,vC,'Vц','k');
    return {R:R,plot:P};
  }
});

/* ---------- P03: Предвычисление элементов позиции при прямолинейном маневрировании ---------- */
task({id:'P03',title:'Предвычисление элементов позиции маневрирующего корабля при прямолинейном маневрировании',center:'K',
  inp:[['KM','Км','c'],['VM','Vм','v'],['KK','Кк (курс цели)','c'],['VK','Vк (скорость цели)','v',{zero:1}],
       ['P0','Пм0 (с М на К)','c'],['D0','D0','d'],['D1','Заданная дистанция D1','d',{zero:1}],['dP2','Заданное изменение пеленга ΔП2 (°)','n']],
  exs:[
    {d:{KM:80,VM:12,KK:180,VK:18,P0:50,D0:80,D1:50,dP2:43},book:{Krm:30,Vru:23,Vr:3.8,S1:34,t1:9,PM1:63,dP1:13,qm1:-17,qk1:63,PM2:93,D2:31,S2:62,t2:16.3,PMkr:120,Dkr:27,Skr:75,tkr:20,Dx:55,Sx:123,tx:32.4}},
    {d:{KM:10,VM:21,KK:120,VK:18,P0:320,D0:115,D1:75,dP2:-10},book:{Krk:158,Vr:5.3,S2:43,t2:8,D2:75,PMkr:248,Dkr:35,Skr:65,tkr:12}},
    {d:{KM:280,VM:18,KK:250,VK:12,P0:350,D0:90,D1:70,dP2:11.5},book:{Krm:320,Vr:1.6,PM1:1.5,S1:26,qm1:81.5}}
  ],
  out:[['Krm','Кρм (ЛОДм)','c'],['Krk','Кρк (ЛОДк)','c'],['Vr','Vρ (кбт/мин)','w'],['Vru','Vρ (уз)','v'],
       ['S1','1. Sρ1 (на D1)','d'],['t1','1. tм1','t'],['PM1','1. Пм1','c'],['dP1','1. ΔП1','n'],['qm1','1. qм1','q'],['qk1','1. qк1','q'],
       ['PM2','2. Пм2 (по ΔП2)','c'],['D2','2. D2','d'],['S2','2. Sρ2','d'],['t2','2. tм2','t'],
       ['PMkr','3. Пм кр','c'],['Dkr','3. Dкр','d'],['Skr','3. Sρ кр','d'],['tkr','3. tкр','t'],
       ['Dx','4. D пересеч. курса К','d'],['Sx','4. Sρ пересеч.','d'],['tx','4. t пересеч.','t']],
  solve:function(d){
    var P=new Plot('K'),R={},vM=V(d.KM,kb(d.VM)),vK=V(d.KK,kb(d.VK)),vr=sub(vM,vK),Vr=len(vr);
    if(Vr<1e-9)return {err:'Относительная скорость равна нулю (Vм = Vк по курсу и скорости).'};
    var m0=V(d.P0+180,d.D0);
    R.Krm=ang(vr);R.Krk=n360(R.Krm+180);R.Vr=Vr;R.Vru=Vr*6;
    P.step('В центре — цель К0. По Пм0 = '+fc(d.P0)+' и D0 = '+fx(d.D0,1)+' кбт наносим начальную позицию М0.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');
    P.step('Строим треугольник скоростей: Vк по Кк = '+fc(d.KK)+', Vм по Км = '+fc(d.KM)+', Vρ = Vм − Vк = '+fx(Vr,2)+' кбт/мин ('+fx(R.Vru,1)+' уз), Кρм = '+fc(R.Krm)+'.');
    P.vec(null,vK,'Vк','k');P.vec(null,vM,'Vм','m');P.vec(vK,vr,'Vρ','r');
    var far=Math.max(2.6*d.D0,180);
    P.step('Из М0 параллельно Vρ проводим ЛОДм (Кρм = '+fc(R.Krm)+').');
    P.seg(m0,add(m0,mul(unit(vr),far)),'ЛОДм','lod');
    function at(t){var r=add(m0,mul(vr,t));var pm=PMof(r),pk=ang(r);return {r:r,pm:pm,pk:pk,D:len(r),S:Vr*t,qm:n180(pm-d.KM),qk:n180(pk-d.KK)};}
    if(d.D1>0){
      var ts1=G.circleT(m0,vr,d.D1).filter(function(t){return t>=0;});
      if(ts1.length){
        var p1=at(ts1[0]);R.S1=p1.S;R.t1=ts1[0];R.PM1=p1.pm;R.dP1=n180(p1.pm-d.P0);R.qm1=p1.qm;R.qk1=p1.qk;
        P.step('1. Пересечение ЛОД с окружностью D1 = '+fx(d.D1,1)+' кбт: Sρ1 = '+fx(p1.S,1)+' кбт, tм1 = '+fx(ts1[0],1)+' мин, Пм1 = '+fc(p1.pm)+', qм1 = '+fq(p1.qm)+', qк1 = '+fq(p1.qk)+'.');
        P.circ([0,0],d.D1,'D1','thin');P.pt(p1.r,'М1′','m');
      }
    }
    var pm2t=n360(d.P0+d.dP2);
    var t2=G.lineT(m0,vr,V(pm2t+180,1),true);
    if(t2!=null&&t2>=0){
      var p2=at(t2);R.PM2=p2.pm;R.D2=p2.D;R.S2=p2.S;R.t2=t2;
      P.step('2. Изменение пеленга на ΔП2 = '+fx(d.dP2,1)+'° (Пм2 = '+fc(pm2t)+'): D2 = '+fx(p2.D,1)+' кбт, Sρ2 = '+fx(p2.S,1)+' кбт, tм2 = '+fx(t2,1)+' мин.');
      P.ray([0,0],pm2t+180,Math.max(d.D0,p2.D)*1.1,'Пм2','thin');P.pt(p2.r,'М2′','m');
    }
    var tkr=G.cpaT(m0,vr);
    if(tkr>=0){
      var pkr=at(tkr);R.PMkr=pkr.pm;R.Dkr=pkr.D;R.Skr=pkr.S;R.tkr=tkr;
      P.step('3. Кратчайшее расстояние (перпендикуляр из К0 на ЛОД): Dкр = '+fx(pkr.D,1)+' кбт, Пм кр = '+fc(pkr.pm)+', Sρ кр = '+fx(pkr.S,1)+' кбт, tкр = '+fx(tkr,1)+' мин.');
      P.seg([0,0],pkr.r,'Dкр','thin');P.pt(pkr.r,'Мкр','m');
    }
    var tx=G.lineT(m0,vr,V(d.KK,1));
    if(tx!=null&&tx>=0){
      var px=at(tx);R.Dx=px.D;R.Sx=px.S;R.tx=tx;
      P.step('4. Пересечение курса цели (линия Кк): D = '+fx(px.D,1)+' кбт, Sρ = '+fx(px.S,1)+' кбт, t = '+fx(tx,1)+' мин.');
      P.seg(V(d.KK,-1.2*Math.max(d.D0,px.D)),V(d.KK,1.2*Math.max(d.D0,px.D)),'Линия Кк','thin');P.pt(px.r,'Мпер','m');
    }
    return {R:R,plot:P};
  }
});

/* ---------- P04: Сближение вплотную (изменение дистанции при постоянстве пеленга) ---------- */
task({id:'P04',title:'Сближение вплотную (изменение дистанции при постоянстве пеленга)',center:'K',
  inp:[['P0','Пм0 (с М на К)','c'],['D0','D0','d'],['KK','Кк','c'],['VK','Vк','v'],['VM','Vм','v'],['D1','D1 (0 — сближение вплотную)','d',{zero:1}]],
  exs:[{d:{P0:200,D0:70,KK:90,VK:18,VM:30,D1:0},book:{Krm:200,Vr:5.1,Sr:70,KM:167,tM:14,Sm:70,Sk:42,qm1:-33,qk1:-70}}],
  out:[['Krm','Кρм','c'],['Vr','Vρ','w'],['Sr','Sρ','d'],['KM','Км','c'],['tM','tм','t'],['Sm','Sм','d'],['Sk','Sк','d'],['qm1','qм1','q'],['qk1','qк1','q']],
  solve:function(d){
    if(d.D1===d.D0)return {err:'Конечная дистанция совпадает с начальной.'};
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.P0+180,d.D0),m1=V(d.P0+180,d.D1),S=sub(m1,m0);
    var q=G.alongToSpeed(vK,unit(S),kb(d.VM));
    if(!q||q.l<=1e-9)return {err:'Заданной скоростью Vм выполнить манёвр при постоянном пеленге невозможно.'};
    var vM=q.v,vr=sub(vM,vK),Sr=len(S),t=Sr/q.l;
    R.Krm=ang(S);R.Vr=q.l;R.Sr=Sr;R.KM=ang(vM);R.tM=t;R.Sm=kb(d.VM)*t;R.Sk=kb(d.VK)*t;
    R.qm1=n180(d.P0-R.KM);R.qk1=n180(n360(d.P0+180)-d.KK);
    P.step('В центре — цель К0. По Пм0 = '+fc(d.P0)+' и D0 = '+fx(d.D0,1)+' кбт наносим М0; ЛОД идёт по линии пеленга до D1 = '+fx(d.D1,1)+' кбт (Sρ = '+fx(Sr,1)+' кбт, Кρм = '+fc(R.Krm)+').');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');if(d.D1>0)P.pt(m1,'М1′','m');P.seg(m0,m1,'ЛОД','lod');
    P.step('Откладываем Vк, из конца Vк проводим луч по Кρм = '+fc(R.Krm)+' до окружности Vм = '+fx(d.VM,1)+' уз: Км = '+fc(R.KM)+', Vρ = '+fx(R.Vr,2)+' кбт/мин, tм = '+fx(t,1)+' мин, Sм = '+fx(R.Sm,1)+' кбт, Sк = '+fx(R.Sk,1)+' кбт.');
    P.vec(null,vK,'Vк','k');P.vec(vK,vr,'Vρ','r');P.vec(null,vM,'Vм','m');
    return {R:R,plot:P};
  }
});

/* ---------- P05: Перемена позиции ---------- */
task({id:'P05',title:'Перемена позиции',center:'K',
  inp:[['KK','Кк','c'],['VK','Vк','v'],['PK0','Пк0 (с К на М)','c'],['D0','D0','d'],['PK1','Пк1 (новая позиция)','c'],['D1','D1','d'],['T0','Т0','T'],['VM','Vм','v']],
  exs:[{d:{KK:60,VK:15,PK0:113.5,D0:88,PK1:160,D1:30,T0:600,VM:18},book:{Krm:275,Vr:4.6,Sr:76,KM:310,tM:16.5,T1:617,Sm:50,Sk:42,qm1:30,qk1:100}}],
  out:[['Krm','Кρм','c'],['Vr','Vρ','w'],['Sr','Sρ','d'],['KM','Км','c'],['tM','tм','t'],['T1','Т1','T'],['Sm','Sм','d'],['Sk','Sк','d'],['qm1','qм1','q'],['qk1','qк1','q']],
  solve:function(d){
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),m1=V(d.PK1,d.D1),S=sub(m1,m0);
    if(len(S)<1e-6)return {err:'Начальная и новая позиции совпадают.'};
    var q=G.alongToSpeed(vK,unit(S),kb(d.VM));
    if(!q||q.l<=1e-9)return {err:'Скорости Vм недостаточно для занятия новой позиции.'};
    var vM=q.v,vr=sub(vM,vK),Sr=len(S),t=Sr/q.l;
    R.Krm=ang(S);R.Vr=q.l;R.Sr=Sr;R.KM=ang(vM);R.tM=t;R.T1=d.T0+t;R.Sm=kb(d.VM)*t;R.Sk=kb(d.VK)*t;
    R.qm1=n180(n360(d.PK1+180)-R.KM);R.qk1=n180(d.PK1-d.KK);
    P.step('В центре — уравнитель К0. Наносим начальную позицию М0 (Пк0 = '+fc(d.PK0)+', D0 = '+fx(d.D0,1)+' кбт) и новую позицию М1′ (Пк1 = '+fc(d.PK1)+', D1 = '+fx(d.D1,1)+' кбт).');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,'М1′','m');
    P.step('Соединяем М0 и М1′ — получаем ЛОД: Кρм = '+fc(R.Krm)+', Sρ = '+fx(Sr,1)+' кбт.');
    P.seg(m0,m1,'ЛОД','lod');
    P.step('Строим треугольник скоростей: Vк, из конца Vк луч параллельно ЛОД до окружности Vм = '+fx(d.VM,1)+' уз; Км = '+fc(R.KM)+', Vρ = '+fx(R.Vr,2)+' кбт/мин, tм = '+fx(t,1)+' мин (Т1 = '+G.hm(R.T1)+').');
    P.vec(null,vK,'Vк','k');P.vec(vK,vr,'Vρ','r');P.vec(null,vM,'Vм','m');
    return {R:R,plot:P};
  }
});

/* ---------- P06: Занятие позиции в заданное время ---------- */
task({id:'P06',title:'Занятие позиции в заданное время',center:'K',
  inp:[['KK','Кк','c'],['VK','Vк','v'],['PK0','Пк0 (если в строю — D0 ≈ 0)','c'],['D0','D0','d',{zero:1}],['PK1','Пк1 (новая позиция)','c'],['D1','D1','d'],['tM','tм зад (мин)','t']],
  exs:[{d:{KK:80,VK:18,PK0:20,D0:0.5,PK1:20,D1:40,tM:25},book:{Krm:20,Vr:1.6,Sr:40,KM:60,VM:24,Sm:100,Sk:75}}],
  out:[['Krm','Кρм','c'],['Vr','Vρ','w'],['Sr','Sρ','d'],['KM','Км','c'],['VM','Vм','v'],['Sm','Sм','d'],['Sk','Sк','d']],
  solve:function(d){
    if(d.tM<=0)return {err:'Заданное время tм должно быть больше 0.'};
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),m1=V(d.PK1,d.D1),S=sub(m1,m0);
    var Sr=len(S),vr=mul(S,1/d.tM),vM=add(vK,vr);
    R.Krm=ang(S);R.Vr=len(vr);R.Sr=Sr;R.KM=ang(vM);R.VM=len(vM)*6;R.Sm=len(vM)*d.tM;R.Sk=len(vK)*d.tM;
    P.step('В центре — уравнитель К0. Наносим М0 и новую позицию М1′ (Пк1 = '+fc(d.PK1)+', D1 = '+fx(d.D1,1)+' кбт), проводим ЛОД: Кρм = '+fc(R.Krm)+', Sρ = '+fx(Sr,1)+' кбт.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,'М1′','m');P.seg(m0,m1,'ЛОД','lod');
    P.step('Вычисляем Vρ = Sρ : tм = '+fx(R.Vr,2)+' кбт/мин. Откладываем Vк, из конца Vк откладываем Vρ параллельно ЛОД; Vм = Vк + Vρ даёт Км = '+fc(R.KM)+', Vм = '+fx(R.VM,1)+' уз.');
    P.vec(null,vK,'Vк','k');P.vec(vK,vr,'Vρ','r');P.vec(null,vM,'Vм','m');
    return {R:R,plot:P};
  }
});

/* ---------- P07: Сохранение позиции при повороте уравнителя ---------- */
task({id:'P07',title:'Сохранение позиции при повороте уравнителя',center:'K',
  inp:[['KK1','Кк1 (прежний курс уравнителя)','c'],['VK','Vк','v'],['qK','qк зад (курсовой угол позиции)','q'],['D','Dзад','d'],['KK2','Кк2 (новый курс уравнителя)','c'],['VM','Vм','v'],['T0','Т0','T']],
  exs:[{d:{KK1:90,VK:18,qK:-90,D:50,KK2:150,VM:30,T0:0},book:{PK0:0,PK1:60,Krm:120,Vr:2.1,Sr:50,KM:137,tM:24,T1:24,Sm:120,Sk:72}}],
  out:[['PK0','Пк0 (старая позиция)','c'],['PK1','Пк1 (новая позиция)','c'],['Krm','Кρм','c'],['Vr','Vρ','w'],['Sr','Sρ','d'],['KM','Км','c'],['tM','tм','t'],['T1','Т1','T'],['Sm','Sм','d'],['Sk','Sк','d']],
  solve:function(d){
    var P=new Plot('K'),R={},pk0=n360(d.KK1+d.qK),pk1=n360(d.KK2+d.qK);
    var vK=V(d.KK2,kb(d.VK)),m0=V(pk0,d.D),m1=V(pk1,d.D),S=sub(m1,m0);
    if(len(S)<1e-6)return {err:'Курс уравнителя не изменился.'};
    var q=G.alongToSpeed(vK,unit(S),kb(d.VM));
    if(!q||q.l<=1e-9)return {err:'Скорости Vм недостаточно для сохранения позиции.'};
    var vM=q.v,vr=sub(vM,vK),Sr=len(S),t=Sr/q.l;
    R.PK0=pk0;R.PK1=pk1;R.Krm=ang(S);R.Vr=q.l;R.Sr=Sr;R.KM=ang(vM);R.tM=t;R.T1=d.T0+t;R.Sm=kb(d.VM)*t;R.Sk=kb(d.VK)*t;
    P.step('Наносим прежнюю позицию М0 (Пк0 = '+fc(pk0)+', D = '+fx(d.D,1)+' кбт) и новую позицию М1′ относительно нового курса Кк2 = '+fc(d.KK2)+' (Пк1 = '+fc(pk1)+', D = '+fx(d.D,1)+' кбт).');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,'М1′','m');P.seg(m0,m1,'ЛОД','lod');
    P.step('Строим треугольник скоростей с новым вектором Vк (Кк2 = '+fc(d.KK2)+') и Vм = '+fx(d.VM,1)+' уз: Км = '+fc(R.KM)+', Vρ = '+fx(R.Vr,2)+' кбт/мин, tм = '+fx(t,1)+' мин (Т1 = '+G.hm(R.T1)+').');
    P.vec(null,vK,'Vк2','k');P.vec(vK,vr,'Vρ','r');P.vec(null,vM,'Vм','m');
    return {R:R,plot:P};
  }
});

/* ---------- P08: Сближение на заданную дистанцию Dзад в кратчайший срок ---------- */
task({id:'P08',title:'Сближение на заданную дистанцию Dзад в кратчайший срок tкр',center:'K',
  inp:[['P0','Пм0 (с М на К)','c'],['D0','D0','d'],['KK','Кк','c'],['VK','Vк','v'],['DZ','Dзад (< D0)','d'],['VM','Vм','v'],['T0','Т0','T']],
  exs:[{d:{P0:25,D0:90,KK:90,VK:24,DZ:50,VM:30,T0:660},book:{X:40,KM:52,Sm:90,tkr:18,T1:678,Sr:52,Sk:72,Vr:2.9,qm1:0,PM1:52,Krm:0}}],
  out:[['X','X = Dзад·Vк : Vм (точка Ф)','d'],['KM','Км','c'],['Sm','Sм','d'],['tkr','tкр','t'],['T1','Т1','T'],['Sr','Sρ','d'],['Sk','Sк','d'],['Vr','Vρ','w'],['qm1','qм1','q'],['PM1','Пм1','c'],['Krm','Кρм','c']],
  solve:function(d){
    if(d.DZ>=d.D0)return {err:'Для сближения нужно Dзад < D0.'};
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.P0+180,d.D0);
    var f=fastestDist(vK,m0,d.VM,d.DZ,false);
    if(!f)return {err:'Сближение на Dзад невозможно при заданной Vм.'};
    var X=d.DZ*d.VK/d.VM,F=V(d.KK+180,X),m1=add(m0,mul(f.vr,f.t));
    R.X=X;R.KM=f.KM;R.tkr=f.t;R.T1=d.T0+f.t;R.Sm=kb(d.VM)*f.t;R.Sk=kb(d.VK)*f.t;R.Sr=f.S;R.Vr=f.Vr;
    R.PM1=PMof(m1);R.qm1=n180(R.PM1-R.KM);R.Krm=ang(f.vr);
    P.step('В центре — цель К0. Наносим М0 (Пм0 = '+fc(d.P0)+', D0 = '+fx(d.D0,1)+' кбт), окружность Dзад = '+fx(d.DZ,1)+' кбт и фиктивную точку Ф на Кк+180° в X = '+fx(X,1)+' кбт.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.circ([0,0],d.DZ,'Dзад','thin');P.pt(F,'Ф','k');
    P.step('Решаем задачу сближения вплотную с фиктивной точкой Ф: Км = '+fc(R.KM)+', tкр = '+fx(R.tkr,1)+' мин (Т1 = '+G.hm(R.T1)+'), Sм = '+fx(R.Sm,1)+' кбт, Vρ = '+fx(R.Vr,2)+' кбт/мин.');
    P.seg(m0,m1,'ЛОД','lod');P.pt(m1,'М1′','m');
    P.vec(null,vK,'Vк','k');P.vec(vK,f.vr,'Vρ','r');P.vec(null,f.vM,'Vм','m');
    return {R:R,plot:P};
  }
});

/* ---------- P09: Удаление на заданную дистанцию Dзад в кратчайший срок ---------- */
task({id:'P09',title:'Удаление на заданную дистанцию Dзад в кратчайший срок tкр',center:'K',
  inp:[['P0','Пм0 (с М на К)','c'],['D0','D0','d'],['KK','Кк','c'],['VK','Vк','v'],['DZ','Dзад (> D0)','d'],['VM','Vм','v'],['T0','Т0','T']],
  exs:[{d:{P0:300,D0:50,KK:90,VK:18,DZ:80,VM:24,T0:540},book:{X:60,KM:175,Sm:52,tkr:13,T1:553,Sr:65,Sk:39,Vr:4.9,qm1:180,PM1:355,Krm:213}}],
  out:[['X','X = Dзад·Vк : Vм (точка Ф)','d'],['KM','Км','c'],['Sm','Sм','d'],['tkr','tкр','t'],['T1','Т1','T'],['Sr','Sρ','d'],['Sk','Sк','d'],['Vr','Vρ','w'],['qm1','qм1','q'],['PM1','Пм1','c'],['Krm','Кρм','c']],
  solve:function(d){
    if(d.DZ<=d.D0)return {err:'Для удаления нужно Dзад > D0.'};
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.P0+180,d.D0);
    var f=fastestDist(vK,m0,d.VM,d.DZ,true);
    if(!f)return {err:'Удаление на Dзад невозможно.'};
    var X=d.DZ*d.VK/d.VM,F=V(d.KK,X),m1=add(m0,mul(f.vr,f.t));
    R.X=X;R.KM=f.KM;R.tkr=f.t;R.T1=d.T0+f.t;R.Sm=kb(d.VM)*f.t;R.Sk=kb(d.VK)*f.t;R.Sr=f.S;R.Vr=f.Vr;
    R.PM1=PMof(m1);R.qm1=n180(R.PM1-R.KM);R.Krm=ang(f.vr);
    P.step('В центре — цель К0. Наносим М0 (Пм0 = '+fc(d.P0)+', D0 = '+fx(d.D0,1)+' кбт), окружность Dзад = '+fx(d.DZ,1)+' кбт и фиктивную точку Ф на Кк в X = '+fx(X,1)+' кбт.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.circ([0,0],d.DZ,'Dзад','thin');P.pt(F,'Ф','k');
    P.step('Находим курс наибыстрейшего удаления: Км = '+fc(R.KM)+', tкр = '+fx(R.tkr,1)+' мин (Т1 = '+G.hm(R.T1)+'), Sм = '+fx(R.Sm,1)+' кбт, Vρ = '+fx(R.Vr,2)+' кбт/мин.');
    P.seg(m0,m1,'ЛОД','lod');P.pt(m1,'М1′','m');
    P.vec(null,vK,'Vк','k');P.vec(vK,f.vr,'Vρ','r');P.vec(null,f.vM,'Vм','m');
    return {R:R,plot:P};
  }
});

/* ---------- P10: Расхождение на безопасной дистанции с одиночной целью ---------- */
function tangentDirs(p,R){
  var D=len(p);if(D<=R)return null;
  var a=ang(mul(p,-1)),da=Math.asin(R/D)/G.D2R;
  return [n360(a-da),n360(a+da)];
}
task({id:'P10',title:'Расхождение на безопасной дистанции с одиночной целью',center:'M',
  inp:[['KM','Км','c'],['VM','Vм','v'],['obs','Засечки: Тс, Пм, D (кбт)','obs'],['DB','Dбез (безопасная дистанция)','d'],['Tu','Ту (время начала манёвра)','T']],
  exs:[{d:{KM:157,VM:18,obs:[[313,172.5,92],[314,172,87.5],[315,171.5,82.5],[316,171.5,78.5],[317,171,74]],DB:20,Tu:319},
        book:{qM:15.5,Dkr:8.5,Tkr:333,KK:32,VK:12,KMr:175,VMr:18,Ppov:95,Dpov:22,Tpov:333,Pras:89,Tras:334}}],
  out:[['qM','qм (курсовой угол цели)','q'],['Dkr','Dкр (без манёвра)','d'],['Tkr','Ткр','T'],['KK','Кк (курс цели)','c'],['VK','Vк (скорость цели)','v'],
       ['KMr','Км расх (манёвр курсом вправо)','c'],['VMr','Vм расх','v'],['VMs','Vм (манёвр только скоростью)','v'],
       ['Ppov','Ппов (поворот на прежний курс)','c'],['Dpov','Dпов','d'],['Tpov','Тпов','T'],['Pras','Прасх (момент расхождения)','c'],['Tras','Трасх','T']],
  solve:function(d){
    var obs=d.obs;if(!obs||obs.length<2)return {err:'Нужно не менее 2 засечек.'};
    var P=new Plot('M'),R={},vM=V(d.KM,kb(d.VM)),pts=[],i;
    for(i=0;i<obs.length;i++)pts.push({t:obs[i][0],p:V(obs[i][1],obs[i][2])});
    var fl=fitLine(pts),vr=fl.v,Vr=len(vr),vK=add(vM,vr);
    var pLast=pts[pts.length-1],dtu=d.Tu-pLast.t;
    var pU=add(fl.p0,mul(vr,d.Tu-fl.t0));
    var tkrRel=G.cpaT(fl.p0,vr),pkr=add(fl.p0,mul(vr,tkrRel));
    R.qM=n180(obs[0][1]-d.KM);R.Dkr=len(pkr);R.Tkr=fl.t0+tkrRel;R.KK=ang(vK);R.VK=len(vK)*6;
    P.step('В центре — свой корабль М0. Наносим места цели по засечкам, окружность Dбез = '+fx(d.DB,1)+' кбт и ЛОД цели: Dкр = '+fx(R.Dkr,1)+' кбт в Ткр = '+G.hm(R.Tkr)+'.');
    P.pt([0,0],'М0','m');P.circ([0,0],d.DB,'Dбез','thin');
    for(i=0;i<pts.length;i++)P.pt(pts[i].p,'Ц'+(i+1),'k');
    P.seg(pts[0].p,pkr,'ЛОД','lod');P.pt(pkr,'Цкр','k');
    P.step('Определяем ЭДЦ по треугольнику скоростей: Кк = '+fc(R.KK)+', Vк = '+fx(R.VK,1)+' уз.');
    P.vec(null,vM,'Vм','m');P.vec(vM,vr,'Vρ','r');P.vec(null,vK,'Vк','k');
    var tang=tangentDirs(pU,d.DB);
    if(!tang)return {err:'В момент Ту цель уже внутри зоны Dбез.'};
    /* Выбираем касательную для расхождения поворотом вправо (по МППСС) */
    var best=null;
    tang.forEach(function(dir){
      var u=V(dir,1);
      /* vK - vMnew = lam * u => vMnew = vK - lam * u, |vMnew| = |vM| */
      var q=G.alongToSpeed(vK,mul(u,-1),kb(d.VM));
      if(!q)return;
      [q.l,q.l2].forEach(function(l){
        if(l<=1e-6)return;
        var vm2=sub(vK,mul(u,l)),km2=ang(vm2),turn=n180(km2-d.KM);
        if(turn>0.5&&(!best||turn<best.turn))best={dir:dir,u:u,l:l,vM:vm2,KM:km2,turn:turn};
      });
    });
    if(!best){
      /* fallback: любой доступный курс */
      tang.forEach(function(dir){
        var u=V(dir,1),q=G.alongToSpeed(vK,mul(u,-1),kb(d.VM));
        if(q&&q.l>1e-6){var vm2=sub(vK,mul(u,q.l));best={dir:dir,u:u,l:q.l,vM:vm2,KM:ang(vm2),turn:Math.abs(n180(ang(vm2)-d.KM))};}
      });
    }
    if(!best)return {err:'Не удалось найти курс расхождения при заданной Vм.'};
    R.KMr=best.KM;R.VMr=d.VM;
    /* Вариант расхождения только скоростью */
    var u0=V(d.KM,1);
    tang.forEach(function(dir){
      var x=G.solve2(u0,V(dir,1),vK);
      if(x&&x[0]>0&&x[0]<kb(d.VM)&&x[1]>0)R.VMs=x[0]*6;
    });
    /* Момент поворота на прежний курс (когда ЛОД возврата касается Dбез) и момент расхождения (траверз на ОЛОД) */
    var vr2=mul(best.u,best.l);
    var tRas=G.cpaT(pU,vr2),pRas=add(pU,mul(vr2,tRas));
    R.Pras=ang(pRas);R.Tras=d.Tu+tRas;
    /* Возврат на прежний курс: когда прямая из p(t) по направлению прежней vr касается окружности Dбез */
    var uOld=unit(vr),nOld=[-uOld[1],uOld[0]];
    if(dot(pU,nOld)<0)nOld=[-nOld[0],-nOld[1]];
    var s0=dot(pU,nOld),sv=dot(vr2,nOld);
    var tPov=Math.abs(sv)>1e-9?(d.DB-s0)/sv:tRas;
    if(tPov<0||tPov>tRas)tPov=tRas;
    var pPov=add(pU,mul(vr2,tPov));
    R.Ppov=ang(pPov);R.Dpov=len(pPov);R.Tpov=d.Tu+tPov;
    P.step('В момент Ту = '+G.hm(d.Tu)+' проводим касательную ОЛОД к Dбез: манёвр курсом Км расх = '+fc(R.KMr)+' (Vм = '+fx(d.VM,1)+' уз). Поворот на прежний курс в Тпов = '+G.hm(R.Tpov)+' (Ппов = '+fc(R.Ppov)+', Dпов = '+fx(R.Dpov,1)+' кбт), расхождение в Трасх = '+G.hm(R.Tras)+' (Прасх = '+fc(R.Pras)+').');
    P.pt(pU,'Цу','k');P.seg(pU,pRas,'ОЛОД','m');P.pt(pPov,'Цпов','m');P.pt(pRas,'Црасх','m');
    P.vec(null,best.vM,'Vм расх','m');
    return {R:R,plot:P};
  }
});

/* ---------- P11: Расхождение на безопасной дистанции с двумя целями ---------- */
task({id:'P11',title:'Расхождение на безопасной дистанции с двумя целями',center:'M',
  inp:[['KM','Км','c'],['VM','Vм','v'],['obs1','Цель 1: Тс, Пм, D (кбт)','obs'],['obs2','Цель 2: Тс, Пм, D (кбт)','obs'],
       ['DB','Dбез','d'],['Dy','Dу (дистанция упреждения до цели 1)','d'],['dK','Поворот вправо ΔК (°)','n']],
  exs:[{d:{KM:36,VM:15,obs1:[[910,87,90],[912,87.3,85],[914,87.6,80],[916,87.9,75]],
           obs2:[[910,349,90],[912,349.5,84],[914,350,78],[916,350.6,72]],DB:30,Dy:60,dK:45},
        book:{q1:51,Dkr1:6,Tkr1:945,KK1:329,VK1:12,q2:47,Dkr2:10,Tkr2:940,KK2:109,VK2:15,KMr:81,VMr:9,Ppov:63,Dpov:31,Tpov:965,Pras:73,Tras:967}}],
  out:[['q1','Ц1: qм1','q'],['Dkr1','Ц1: Dкр','d'],['Tkr1','Ц1: Ткр','T'],['KK1','Ц1: Кк1','c'],['VK1','Ц1: Vк1','v'],
       ['q2','Ц2: qм2','q'],['Dkr2','Ц2: Dкр','d'],['Tkr2','Ц2: Ткр','T'],['KK2','Ц2: Кк2','c'],['VK2','Ц2: Vк2','v'],
       ['KMr','Км расх','c'],['VMr','Vм расх','v'],['Ppov','Ппов','c'],['Dpov','Dпов','d'],['Tpov','Тпов','T'],['Pras','Прасх','c'],['Tras','Трасх','T']],
  solve:function(d){
    if(!d.obs1||d.obs1.length<2||!d.obs2||d.obs2.length<2)return {err:'Для каждой цели нужно не менее 2 засечек.'};
    var P=new Plot('M'),R={},vM=V(d.KM,kb(d.VM));
    function proc(obs){
      var pts=obs.map(function(x){return {t:x[0],p:V(x[1],x[2])};});
      var fl=fitLine(pts),vr=fl.v,vK=add(vM,vr),tkr=G.cpaT(fl.p0,vr),pkr=add(fl.p0,mul(vr,tkr));
      return {pts:pts,fl:fl,vr:vr,vK:vK,tkr:fl.t0+tkr,pkr:pkr,Dkr:len(pkr),KK:ang(vK),VK:len(vK)*6,q:n180(obs[0][1]-d.KM)};
    }
    var c1=proc(d.obs1),c2=proc(d.obs2);
    R.q1=c1.q;R.Dkr1=c1.Dkr;R.Tkr1=c1.tkr;R.KK1=c1.KK;R.VK1=c1.VK;
    R.q2=c2.q;R.Dkr2=c2.Dkr;R.Tkr2=c2.tkr;R.KK2=c2.KK;R.VK2=c2.VK;
    /* Момент Ту: когда цель 1 достигает Dy */
    var tsDy=G.circleT(c1.fl.p0,c1.vr,d.Dy).filter(function(t){return t>=0;});
    var Tu=tsDy.length?c1.fl.t0+tsDy[0]:c1.pts[c1.pts.length-1].t;
    var p1U=add(c1.fl.p0,mul(c1.vr,Tu-c1.fl.t0)),p2U=add(c2.fl.p0,mul(c2.vr,Tu-c2.fl.t0));
    var KMr=n360(d.KM+d.dK);R.KMr=KMr;
    /* Подбираем максимальную скорость VMr <= VM на курсе KMr, при которой обе ОЛОД не входят в Dбез */
    function minDist(pU,vK,vmKn){
      var vrN=sub(vK,V(KMr,kb(vmKn))),tc=G.cpaT(pU,vrN);
      if(tc<0)tc=0;
      return len(add(pU,mul(vrN,tc)));
    }
    var bestV=null;
    for(var v=d.VM;v>=0.5;v-=0.25){
      if(minDist(p1U,c1.vK,v)>=d.DB-0.05&&minDist(p2U,c2.vK,v)>=d.DB-0.05){bestV=v;break;}
    }
    if(bestV==null)bestV=d.VM*0.6;
    R.VMr=bestV;
    var vMr=V(KMr,kb(bestV)),vr1n=sub(c1.vK,vMr),vr2n=sub(c2.vK,vMr);
    var tRas2=Math.max(0,G.cpaT(p2U,vr2n)),pRas2=add(p2U,mul(vr2n,tRas2));
    var tPov2=tRas2>2?tRas2-2:tRas2,pPov2=add(p2U,mul(vr2n,tPov2));
    R.Pras=ang(pRas2);R.Tras=Tu+tRas2;R.Ppov=ang(pPov2);R.Dpov=len(pPov2);R.Tpov=Tu+tPov2;
    P.step('В центре — М0. Наносим окружность Dбез = '+fx(d.DB,1)+' кбт и засечки обеих целей.');
    P.pt([0,0],'М0','m');P.circ([0,0],d.DB,'Dбез','thin');
    P.pt(c1.pts[0].p,'Ц1','k');P.seg(c1.pts[0].p,c1.pkr,'ЛОД 1','lod');
    P.pt(c2.pts[0].p,'Ц2','k');P.seg(c2.pts[0].p,c2.pkr,'ЛОД 2','lod');
    P.step('ЭДЦ: Цель 1 — Кк1 = '+fc(c1.KK)+', Vк1 = '+fx(c1.VK,1)+' уз (Dкр = '+fx(c1.Dkr,1)+' кбт); Цель 2 — Кк2 = '+fc(c2.KK)+', Vк2 = '+fx(c2.VK,1)+' уз (Dкр = '+fx(c2.Dkr,1)+' кбт).');
    P.vec(null,vM,'Vм','m');P.vec(null,c1.vK,'Vк1','k');P.vec(null,c2.vK,'Vк2','k');
    P.step('При повороте на ΔК = '+fx(d.dK,0)+'° (Км расх = '+fc(KMr)+') безопасная скорость расхождения с обеими целями Vм расх = '+fx(R.VMr,1)+' уз; расхождение с Ц2 в Трасх = '+G.hm(R.Tras)+' (Прасх = '+fc(R.Pras)+').');
    P.seg(p1U,add(p1U,mul(vr1n,Math.max(0,G.cpaT(p1U,vr1n)))),'ОЛОД 1','m');
    P.seg(p2U,pRas2,'ОЛОД 2','m');P.pt(pRas2,'Ц2 расх','m');P.vec(null,vMr,'Vм расх','m');
    return {R:R,plot:P};
  }
});

/* ---------- P12: Уклонение от тихоходного объекта ---------- */
task({id:'P12',title:'Уклонение от тихоходного объекта',center:'K',
  inp:[['P0','Пм0 (с М на К)','c'],['D0','D0','d'],['VK','Vк (скорость противника)','v'],['DZ','Dзад = dмин','d'],['VM','Vм (> Vк)','v']],
  exs:[{d:{P0:350,D0:100,VK:24,DZ:60,VM:30},book:{Krm1:313,Krm2:27,Vr:3.0,KM1:260,KM2:80,DZ:60}}],
  out:[['Krm1','Кρм1 (левая граница)','c'],['Krm2','Кρм2 (правая граница)','c'],['Vr','Vρ мин','w'],['KM1','Км1 (граница сектора опасных курсов)','c'],['KM2','Км2 (граница сектора опасных курсов)','c'],['DZ','Dзад','d']],
  solve:function(d){
    if(d.VM<=d.VK)return {err:'Для уклонения от тихоходного объекта нужно Vм > Vк.'};
    if(d.DZ>=d.D0)return {err:'Нужно Dзад < D0.'};
    var P=new Plot('K'),R={},m0=V(d.P0+180,d.D0);
    var da=Math.asin(d.DZ/d.D0)/G.D2R,k1=n360(d.P0-da),k2=n360(d.P0+da);
    /* Граничные курсы Км1, Км2: наихудший курс противника направлен перпендикулярно ОЛОД внутрь опасной зоны */
    var beta=Math.asin(d.VK/d.VM)/G.D2R;
    var km1=n360(k1-beta),km2=n360(k2+beta);
    var Vr=Math.sqrt(kb(d.VM)*kb(d.VM)-kb(d.VK)*kb(d.VK));
    R.Krm1=k1;R.Krm2=k2;R.Vr=Vr;R.KM1=km1;R.KM2=km2;R.DZ=d.DZ;
    P.step('В центре — тихоходный объект К0. Наносим М0 (Пм0 = '+fc(d.P0)+', D0 = '+fx(d.D0,1)+' кбт) и опасный круг Dзад = '+fx(d.DZ,1)+' кбт.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.circ([0,0],d.DZ,'Dзад','thin');
    P.step('Проводим касательные из М0 к кругу Dзад: Кρм1 = '+fc(k1)+', Кρм2 = '+fc(k2)+'.');
    var L=Math.sqrt(d.D0*d.D0-d.DZ*d.DZ);
    P.seg(m0,add(m0,V(k1,L)),'Кρм1','lod');P.seg(m0,add(m0,V(k2,L)),'Кρм2','lod');
    P.step('Строим сектор опасных курсов (β = arcsin(Vк/Vм) = '+fx(beta,1)+'°): границы Км1 = '+fc(km1)+' и Км2 = '+fc(km2)+', Vρ = '+fx(Vr,2)+' кбт/мин.');
    P.vec(null,V(km1,kb(d.VM)),'Км1','m');P.vec(null,V(km2,kb(d.VM)),'Км2','m');
    return {R:R,plot:P};
  }
});

/* ---------- P13: Сближение с быстроходной целью на кратчайшее расстояние ---------- */
task({id:'P13',title:'Сближение с быстроходной целью на кратчайшее расстояние',center:'K',
  inp:[['PK0','Пк0 (с К на М)','c'],['D0','D0','d'],['KK','Кк','c'],['VK','Vк (> Vм)','v'],['VM','Vм','v']],
  exs:[{d:{PK0:30,D0:70,KK:90,VK:30,VM:21},book:{Krm:225,Krk:45,KM:135.5,Vr:3.5,dkr:18,tM:19,Sm:69,Sk:95,Sr:69}}],
  out:[['Krm','Кρм','c'],['Krk','Кρк','c'],['KM','Км','c'],['Vr','Vρ','w'],['dkr','dкр','d'],['tM','tм','t'],['Sm','Sм','d'],['Sk','Sк','d'],['Sr','Sρ','d']],
  solve:function(d){
    if(d.VM>=d.VK)return {err:'Для быстроходной цели нужно Vм < Vк.'};
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0);
    var Q=Math.asin(d.VM/d.VK)/G.D2R,back=n360(d.KK+180);
    /* Выбираем предельный относительный курс, ведущий ближе к К0 */
    var best=null;
    [-1,1].forEach(function(sg){
      var kr=n360(back+sg*Q),u=V(kr,1),vrL=-dot(vK,u),vr=mul(u,vrL),vM=add(vK,vr);
      var tc=G.cpaT(m0,vr);
      if(tc>0){
        var p=add(m0,mul(vr,tc)),dkr=len(p);
        if(!best||dkr<best.dkr)best={kr:kr,vrL:vrL,vr:vr,vM:vM,tc:tc,p:p,dkr:dkr};
      }
    });
    if(!best)return {err:'Сближение с целью невозможно (цель уже прошла траверз).'};
    R.Krm=best.kr;R.Krk=n360(best.kr+180);R.KM=ang(best.vM);R.Vr=best.vrL;R.dkr=best.dkr;R.tM=best.tc;
    R.Sm=kb(d.VM)*best.tc;R.Sk=kb(d.VK)*best.tc;R.Sr=best.vrL*best.tc;
    P.step('В центре — быстроходная цель К0. Наносим М0 (Пк0 = '+fc(d.PK0)+', D0 = '+fx(d.D0,1)+' кбт) и вектор Vк.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.vec(null,vK,'Vк','k');
    P.step('Из конца Vк проводим касательную к окружности Vм = '+fx(d.VM,1)+' уз (угол Q = '+fx(Q,1)+'°): Кρм = '+fc(R.Krm)+', Км = '+fc(R.KM)+', Vρ = '+fx(R.Vr,2)+' кбт/мин.');
    P.vec(vK,best.vr,'Vρ','r');P.vec(null,best.vM,'Vм','m');
    P.step('Из М0 проводим ЛОД по Кρм до точки кратчайшего сближения: dкр = '+fx(R.dkr,1)+' кбт, tм = '+fx(R.tM,1)+' мин, Sм = '+fx(R.Sm,1)+' кбт, Sк = '+fx(R.Sk,1)+' кбт.');
    P.seg(m0,best.p,'ЛОД','lod');P.pt(best.p,'Мкр','m');P.seg([0,0],best.p,'dкр','thin');
    return {R:R,plot:P};
  }
});

/* ---------- P14: Пересечение курса впереди цели в максимальном расстоянии ---------- */
task({id:'P14',title:'Пересечение курса впереди цели в максимальном расстоянии',center:'K',
  inp:[['KK','Кк','c'],['VK','Vк (> Vм)','v'],['qK0','qк0 (курсовой угол с К на М)','q'],['D0','D0','d'],['VM','Vм','v']],
  exs:[{d:{KK:120,VK:33,qK0:-30,D0:80,VM:24},book:{Krm:255,Krk:75,KM:164,Vr:3.8,dmax:33,tM:15,Sm:60,Sk:82.5,Sr:57}}],
  out:[['Krm','Кρм','c'],['Krk','Кρк','c'],['KM','Км','c'],['Vr','Vρ','w'],['dmax','dмах (по носу цели)','d'],['tM','tм','t'],['Sm','Sм','d'],['Sk','Sк','d'],['Sr','Sρ','d']],
  solve:function(d){
    if(d.VM>=d.VK)return {err:'Для быстроходной цели нужно Vм < Vк.'};
    var P=new Plot('K'),R={},pk0=n360(d.KK+d.qK0),vK=V(d.KK,kb(d.VK)),m0=V(pk0,d.D0);
    var Q=Math.asin(d.VM/d.VK)/G.D2R,back=n360(d.KK+180),f=V(d.KK,1);
    var best=null;
    [-1,1].forEach(function(sg){
      var kr=n360(back+sg*Q),u=V(kr,1),vrL=-dot(vK,u),vr=mul(u,vrL),vM=add(vK,vr);
      var t=G.lineT(m0,vr,f,true);
      if(t!=null&&t>0){
        var p=add(m0,mul(vr,t)),dm=len(p);
        if(!best||dm>best.dm)best={kr:kr,vrL:vrL,vr:vr,vM:vM,t:t,p:p,dm:dm};
      }
    });
    if(!best)return {err:'Пересечь курс впереди цели этой скоростью невозможно.'};
    R.Krm=best.kr;R.Krk=n360(best.kr+180);R.KM=ang(best.vM);R.Vr=best.vrL;R.dmax=best.dm;R.tM=best.t;
    R.Sm=kb(d.VM)*best.t;R.Sk=kb(d.VK)*best.t;R.Sr=best.vrL*best.t;
    P.step('В центре — цель К0. Наносим М0 (Пк0 = '+fc(pk0)+', D0 = '+fx(d.D0,1)+' кбт) и линию курса цели Кк = '+fc(d.KK)+'.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.ray([0,0],d.KK,Math.max(d.D0,best.dm)*1.1,'Линия Кк','thin');
    P.step('Из конца Vк проводим касательную к окружности Vм = '+fx(d.VM,1)+' уз (Q = '+fx(Q,1)+'°): Кρм = '+fc(R.Krm)+', Км = '+fc(R.KM)+', Vρ = '+fx(R.Vr,2)+' кбт/мин.');
    P.vec(null,vK,'Vк','k');P.vec(vK,best.vr,'Vρ','r');P.vec(null,best.vM,'Vм','m');
    P.step('Из М0 проводим ЛОД до пересечения с линией курса впереди цели: dмах = '+fx(R.dmax,1)+' кбт, tм = '+fx(R.tM,1)+' мин, Sм = '+fx(R.Sm,1)+' кбт, Sк = '+fx(R.Sk,1)+' кбт.');
    P.seg(m0,best.p,'ЛОД','lod');P.pt(best.p,'Мпер','m');
    return {R:R,plot:P};
  }
});

})(typeof window!=='undefined'?window:global);
