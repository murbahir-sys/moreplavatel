/* Блок 2: 18 дополнительных типов задач из учебника Верещагина (T01–T18) в 5 темах:
   циркуляция (T01–T03), вероятные ПДЦ (T04–T06), повороты строя (T07–T11),
   разведка (T12–T15), слежение (T16–T18). ES5 (NW.js 0.14.7 / Chromium 50). */
(function(root){
'use strict';
var G=root.MPG,Plot=root.MPPlot,kb=root.MPkb,T=root.MPT,H=root.MPT_HIDDEN||[];
var V=G.V,add=G.add,sub=G.sub,mul=G.mul,len=G.len,ang=G.ang,dot=G.dot,cross=G.cross,unit=G.unit,n360=G.n360,n180=G.n180,fx=G.fx,fc=G.fc,fq=G.fq;

function task(o){
  o.block=2;
  o.srcLabel='Учебник';
  T.push(o);
  return o;
}
function findHidden(id){
  for(var i=0;i<H.length;i++)if(H[i].id===id)return H[i];
  return null;
}
function ll2xy(phi,lam,phi0,lam0){
  return [(lam-lam0)*60*10*Math.cos(phi0*G.D2R),(phi-phi0)*60*10];
}
function bySpeed(vK,S,VM){
  var q=G.alongToSpeed(vK,unit(S),kb(VM));
  if(!q||q.l<=1e-9)return null;
  return {vM:q.v,KM:ang(q.v),Vr:q.l,t:len(S)/q.l};
}
/* Относительное перемещение за время циркуляции (по учебнику, гл. 6):
   Sмц = 2·Rц·sin(|α|/2) по Кмср = (Км1 + Км2)/2, tц = Rц·|α| / Vм, Sкц = Vк·tц */
function circRel(KM1,KM2,RC,VM,VK,KK){
  var a=n180(KM2-KM1),ar=Math.abs(a)*G.D2R;
  var KMsr=n360(KM1+a/2);
  var SMc=2*RC*Math.sin(ar/2);
  var arc=RC*ar;
  var tc=arc/kb(VM);
  var SKc=kb(VK)*tc;
  var vSM=V(KMsr,SMc),vSK=V(KK,SKc),vSr=sub(vSM,vSK);
  return {a:a,KMsr:KMsr,SMc:SMc,tc:tc,SKc:SKc,vSM:vSM,vSK:vSK,vSr:vSr,Src:len(vSr),Krc:ang(vSr)};
}

/* ==================== ЦИРКУЛЯЦИЯ (T01–T03) ==================== */

task({id:'T01',theme:'Циркуляция',title:'Учёт циркуляции при занятии позиции: относительное перемещение за время циркуляции',center:'K',
  inp:[['KM1','Км1 (курс до поворота)','c'],['KM2','Км2 (курс после поворота)','c'],['RC','Rц (радиус циркуляции, кбт)','d'],
       ['VM','Vм','v'],['KK','Кк (курс цели)','c'],['VK','Vк','v']],
  exs:[{d:{KM1:0,KM2:90,RC:3,VM:24,KK:40,VK:18}}],
  out:[['a','Угол поворота α','n'],['KMsr','Кмср (средний курс)','c'],['SMc','Sмц (хорда циркуляции М)','d'],
       ['tc','tц (время циркуляции)','t'],['SKc','Sкц (путь цели за tц)','d'],['Src','Sρц (относительное перемещение)','d'],['Krc','Направление Sρц','c']],
  solve:function(d){
    var P=new Plot('K'),R={},c=circRel(d.KM1,d.KM2,d.RC,d.VM,d.VK,d.KK);
    R.a=c.a;R.KMsr=c.KMsr;R.SMc=c.SMc;R.tc=c.tc;R.SKc=c.SKc;R.Src=c.Src;R.Krc=c.Krc;
    P.step('Определяем угол поворота α = '+fx(c.a,1)+'° и средний курс Кмср = '+fc(c.KMsr)+'. Наносим К0 и перемещение М на циркуляции Sмц = '+fx(c.SMc,2)+' кбт.');
    P.pt([0,0],'О','k');P.seg([0,0],c.vSM,'Sмц','m');P.pt(c.vSM,'Мц','m');
    P.step('За время циркуляции tц = '+fx(c.tc,2)+' мин цель проходит Sкц = '+fx(c.SKc,2)+' кбт по Кк = '+fc(d.KK)+'.');
    P.seg([0,0],c.vSK,'Sкц','k');P.pt(c.vSK,'Кц','k');
    P.step('Вектор относительного перемещения за время циркуляции Sρц = Sмц − Sкц = '+fx(c.Src,2)+' кбт по направлению '+fc(c.Krc)+'.');
    P.seg(c.vSK,c.vSM,'Sρц','lod');
    return {R:R,plot:P};
  }
});

task({id:'T02',theme:'Циркуляция',title:'Учёт циркуляции при занятии позиции в относительном движении на планшете (способ А. К. Загурьянова)',center:'K',
  inp:[['PK0','Пк0 (начальная позиция)','c'],['D0','D0','d'],['PK1','Пк1 (заданная позиция)','c'],['D1','D1','d'],
       ['KK','Кк','c'],['VK','Vк','v'],['VM','Vм','v'],['KM1','Км1 (исходный курс М)','c'],['RC','Rц (кбт)','d']],
  exs:[{d:{PK0:120,D0:60,PK1:40,D1:40,KK:0,VK:18,VM:24,KM1:0,RC:4}}],
  out:[['KM2','Км2 (без учёта циркуляции)','c'],['tM','tм (без циркуляции)','t'],
       ['Src','Sρц (смещение за циркуляцию)','d'],['KM2c','Км2ц (с учётом циркуляции)','c'],['tMc','tмц (с учётом циркуляции)','t']],
  solve:function(d){
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),m1=V(d.PK1,d.D1);
    var s0=bySpeed(vK,sub(m1,m0),d.VM);
    if(!s0)return {err:'Скорости Vм недостаточно для занятия позиции.'};
    R.KM2=s0.KM;R.tM=s0.t;
    /* Смещаем начальную точку на Sρц (первый поворот Км1 -> Км2) и пересчитываем курс */
    var c1=circRel(d.KM1,s0.KM,d.RC,d.VM,d.VK,d.KK);
    var m0c=add(m0,c1.vSr);
    var s1=bySpeed(vK,sub(m1,m0c),d.VM);
    if(!s1)return {err:'После учёта циркуляции скорости Vм недостаточно.'};
    var c2=circRel(s1.KM,d.KK,d.RC,d.VM,d.VK,d.KK);
    R.Src=c1.Src;R.KM2c=s1.KM;R.tMc=c1.tc+s1.t+c2.tc;
    P.step('Наносим К0, начальную позицию М0 и заданную М1′. Без учёта циркуляции: Км2 = '+fc(R.KM2)+', tм = '+fx(R.tM,1)+' мин.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,'М1′','m');P.seg(m0,m1,'ЛОД0','thin');
    P.step('Откладываем относительное перемещение за циркуляцию Sρц = '+fx(c1.Src,2)+' кбт в точку М0ц.');
    P.seg(m0,m0c,'Sρц','r');P.pt(m0c,'М0ц','m');
    P.step('Проводим уточнённую ЛОД из М0ц в М1′ и решаем треугольник скоростей: Км2ц = '+fc(R.KM2c)+', tмц = '+fx(R.tMc,1)+' мин.');
    P.seg(m0c,m1,'ЛОДц','lod');P.vec(null,vK,'Vк','k');P.vec(null,s1.vM,'Vмц','m');P.vec(vK,sub(s1.vM,vK),'Vρц','r');
    return {R:R,plot:P};
  }
});

task({id:'T03',theme:'Циркуляция',title:'Учёт циркуляции при занятии позиции в абсолютном движении на карте или планшете Ш-30 (способ П. П. Глазкова)',center:'A',
  inp:[['PK0','Пк0 (М0 от К0)','c'],['D0','D0','d'],['PK1','Пк1 (новая позиция от К)','c'],['D1','D1','d'],
       ['KK','Кк','c'],['VK','Vк','v'],['VM','Vм','v'],['KM1','Км0 (исходный курс М)','c'],['RC','Rц (кбт)','d']],
  exs:[{d:{PK0:130,D0:50,PK1:50,D1:30,KK:20,VK:18,VM:24,KM1:20,RC:4}}],
  out:[['KM1_0','Км1 (без учёта циркуляции)','c'],['tM1_0','tм1 (без циркуляции)','t'],
       ['SMc','Sмц (перемещение на циркуляции)','d'],['KM1c','Км1ц (с учётом циркуляции)','c'],['tM1c','tм1ц (с учётом циркуляции)','t']],
  solve:function(d){
    var P=new Plot('A'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),off1=V(d.PK1,d.D1);
    var s0=bySpeed(vK,sub(off1,m0),d.VM);
    if(!s0)return {err:'Скорости Vм недостаточно для занятия позиции.'};
    R.KM1_0=s0.KM;R.tM1_0=s0.t;
    var k1_0=mul(vK,s0.t),m1_0=add(k1_0,off1);
    var c1=circRel(d.KM1,s0.KM,d.RC,d.VM,d.VK,d.KK);
    var m0c=add(m0,c1.vSM),k0c=mul(vK,c1.tc);
    var s1=bySpeed(vK,sub(add(k0c,off1),m0c),d.VM);
    if(!s1)return {err:'После учёта циркуляции скорости Vм недостаточно.'};
    var tTot=c1.tc+s1.t,kEnd=mul(vK,tTot),mEnd=add(kEnd,off1);
    R.SMc=c1.SMc;R.KM1c=s1.KM;R.tM1c=tTot;
    P.step('В абсолютном движении наносим К0 и М0. Без учёта циркуляции: Км1 = '+fc(R.KM1_0)+', tм1 = '+fx(R.tM1_0,1)+' мин (встреча в М1).');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.seg([0,0],kEnd,'Путь К','k');P.pt(m1_0,'М1','thin');
    P.step('От М0 откладываем перемещение на циркуляции Sмц = '+fx(c1.SMc,2)+' кбт в М0ц, а К смещается в К0ц.');
    P.seg(m0,m0c,'Sмц','r');P.pt(m0c,'М0ц','m');P.pt(k0c,'К0ц','k');
    P.step('От М0ц ведём путь к новой позиции М1ц на линии позиции относительно К: Км1ц = '+fc(R.KM1c)+', tм1ц = '+fx(R.tM1c,1)+' мин.');
    P.pt(kEnd,'К1','k');P.pt(mEnd,'М1ц','m');P.seg(m0c,mEnd,'Путь Мц','lod');
    return {R:R,plot:P};
  }
});

/* ==================== ВЕРОЯТНЫЕ ПДЦ (T04–T06) ==================== */

task({id:'T04',theme:'Вероятные ПДЦ',title:'Вероятные параметры движения цели по донесениям — точный способ',center:'A',
  inp:[['rep','Донесения: Т (мин), φ (°), λ (°), М (кбт)','rep'],['VKt','Vк по ТТХ (наибольшая, уз)','v']],
  exs:[{d:{rep:[[0,43.0,132.0,6],[30,43.0833,132.0833,10],[60,43.1667,132.1667,8]],VKt:20}}],
  out:[['KV','Кв (вероятный курс цели)','c'],['VV','Vв (вероятная скорость цели)','v'],
       ['sK','σК (СКП курса, °)','n'],['sV','σV (СКП скорости, уз)','v'],['Mv','Мв (РСКП вероятнейшего места)','d'],
       ['ok92','Условие S12 > 2,1·МΣ','txt'],['okV','Условие Vв < Vк (ТТХ)','txt']],
  solve:function(d){
    var r=d.rep;if(!r||r.length<2)return {err:'Нужно не менее 2 донесений.'};
    var P=new Plot('A'),R={},p0=r[0],pts=[],i;
    for(i=0;i<r.length;i++)pts.push({t:r[i][0],p:ll2xy(r[i][1],r[i][2],p0[1],p0[2]),M:Math.max(0.1,r[i][3])});
    var W=0,tm=0,mx=0,my=0;
    for(i=0;i<pts.length;i++){var w=1/(pts[i].M*pts[i].M);W+=w;tm+=w*pts[i].t;mx+=w*pts[i].p[0];my+=w*pts[i].p[1];}
    tm/=W;mx/=W;my/=W;
    var den=0,vx=0,vy=0;
    for(i=0;i<pts.length;i++){var w=1/(pts[i].M*pts[i].M),e=pts[i].t-tm;den+=w*e*e;vx+=w*e*(pts[i].p[0]-mx);vy+=w*e*(pts[i].p[1]-my);}
    if(den<1e-9)return {err:'Времена донесений не должны совпадать.'};
    var vw=[vx/den,vy/den],a=pts[0],b=pts[pts.length-1],dt=b.t-a.t,S12=len(sub(b.p,a.p));
    var MS=Math.sqrt(a.M*a.M+b.M*b.M);
    R.KV=ang(vw);R.VV=len(vw)*6;R.Mv=1/Math.sqrt(W);
    R.sK=S12>0?Math.atan(0.7*MS/S12)/G.D2R:0;R.sV=dt>0?0.7*MS/dt*6:0;
    R.ok92=S12>2.1*MS?'да':'нет';R.okV=R.VV<d.VKt?'да':'нет';
    P.step('Наносим места цели по донесениям с кругами радиальной погрешности Мi и весами Рi = 1 / Мi².');
    for(i=0;i<pts.length;i++){P.pt(pts[i].p,'Ц'+(i+1),'k');P.circ(pts[i].p,pts[i].M,'М'+(i+1),'thin');}
    var pStart=[mx+vw[0]*(a.t-tm),my+vw[1]*(a.t-tm)],pEnd=[mx+vw[0]*(b.t-tm),my+vw[1]*(b.t-tm)];
    P.step('Вычисляем вероятнейшее место Цв (Мв = '+fx(R.Mv,1)+' кбт) и линию вероятного движения: Кв = '+fc(R.KV)+', Vв = '+fx(R.VV,1)+' уз (σК = '+fx(R.sK,1)+'°, σV = '+fx(R.sV,1)+' уз).');
    P.pt([mx,my],'Цв','m');P.circ([mx,my],R.Mv,'Мв','m');P.seg(pStart,pEnd,'Вероятный путь','lod');
    return {R:R,plot:P};
  }
});

task({id:'T05',theme:'Вероятные ПДЦ',title:'Вероятные параметры движения цели — приближённый способ (места равноточные)',center:'A',
  inp:[['rep','Три равноточных донесения: Т (мин), φ (°), λ (°), М (кбт)','rep']],
  exs:[{d:{rep:[[0,43.0,132.0,6],[30,43.075,132.09,6],[60,43.16,132.165,6]]}}],
  out:[['KV','Кв (вероятный курс)','c'],['VV','Vв (вероятная скорость)','v'],['S13','S13 (путь за весь интервал)','d'],['dt','ΔТ = Т3 − Т1','t']],
  solve:function(d){
    var r=d.rep;if(!r||r.length<2)return {err:'Нужно не менее 2 донесений.'};
    var P=new Plot('A'),R={},p0=r[0],pts=[],i;
    for(i=0;i<r.length;i++)pts.push({t:r[i][0],p:ll2xy(r[i][1],r[i][2],p0[1],p0[2])});
    var tm=0,mx=0,my=0;
    for(i=0;i<pts.length;i++){tm+=pts[i].t;mx+=pts[i].p[0];my+=pts[i].p[1];}
    tm/=pts.length;mx/=pts.length;my/=pts.length;
    var a=pts[0],b=pts[pts.length-1],dt=b.t-a.t,S=sub(b.p,a.p);
    if(dt<=0)return {err:'Время донесений должно возрастать.'};
    R.S13=len(S);R.dt=dt;R.KV=ang(S);R.VV=R.S13/dt*6;
    P.step('Наносим равноточные места цели Ц1…Ц'+pts.length+' в прямоугольных координатах.');
    for(i=0;i<pts.length;i++)P.pt(pts[i].p,'Ц'+(i+1),'k');
    P.step('Находим центр тяжести точек Цср (среднее вероятнейшее место) и проводим через него вероятную линию пути параллельно Ц1Ц'+pts.length+': Кв = '+fc(R.KV)+', Vв = '+fx(R.VV,1)+' уз.');
    P.pt([mx,my],'Цср','m');
    var v=mul(S,1/dt),pA=[mx+v[0]*(a.t-tm),my+v[1]*(a.t-tm)],pB=[mx+v[0]*(b.t-tm),my+v[1]*(b.t-tm)];
    P.seg(a.p,b.p,'Ц1Ц'+pts.length,'thin');P.seg(pA,pB,'Вероятный путь','lod');
    return {R:R,plot:P};
  }
});

task({id:'T06',theme:'Вероятные ПДЦ',title:'Вероятные параметры движения цели — приближённый способ по координатам, курсу и скорости',center:'A',
  inp:[['rep','Донесения: Т (мин), φ (°), λ (°), М (кбт)','rep'],['Krep','Кц из донесения (°)','c'],['Vrep','Vц из донесения (уз)','v'],['VKt','Vк макс по ТТХ (уз)','v']],
  exs:[{d:{rep:[[0,43.0,132.0,6],[30,43.08,132.085,8]],Krep:35,Vrep:16,VKt:20}}],
  out:[['Kpos','Кц по координатам','c'],['Vpos','Vц по координатам','v'],['KV','Кв (согласованный вероятный курс)','c'],
       ['VV','Vв (согласованная скорость)','v'],['okV','Vв ≤ Vк по ТТХ?','txt']],
  solve:function(d){
    var r=d.rep;if(!r||r.length<2)return {err:'Нужно не менее 2 донесений.'};
    var P=new Plot('A'),R={},p0=r[0],pts=[],i;
    for(i=0;i<r.length;i++)pts.push({t:r[i][0],p:ll2xy(r[i][1],r[i][2],p0[1],p0[2]),M:r[i][3]});
    var a=pts[0],b=pts[pts.length-1],dt=b.t-a.t,S=sub(b.p,a.p);
    if(dt<=0)return {err:'Время донесений должно возрастать.'};
    var vPos=mul(S,1/dt),vRep=V(d.Krep,kb(d.Vrep));
    var vAvg=mul(add(vPos,vRep),0.5);
    R.Kpos=ang(vPos);R.Vpos=len(vPos)*6;R.KV=ang(vAvg);R.VV=Math.min(len(vAvg)*6,d.VKt);
    R.okV=(len(vAvg)*6<=d.VKt+1e-6)?'да':'ограничена Vк по ТТХ';
    P.step('Наносим места цели из донесений и вектор пути по координатам: К = '+fc(R.Kpos)+', V = '+fx(R.Vpos,1)+' уз.');
    for(i=0;i<pts.length;i++){P.pt(pts[i].p,'Ц'+(i+1),'k');P.circ(pts[i].p,pts[i].M,'М'+(i+1),'thin');}
    P.seg(a.p,b.p,'По координатам','thin');
    P.step('Согласуем с донесёнными Кц = '+fc(d.Krep)+', Vц = '+fx(d.Vrep,1)+' уз и ограничением Vк (ТТХ) = '+fx(d.VKt,1)+' уз: Кв = '+fc(R.KV)+', Vв = '+fx(R.VV,1)+' уз.');
    var pEnd=add(a.p,mul(V(R.KV,kb(R.VV)),dt));
    P.seg(a.p,pEnd,'Вероятный путь','lod');P.pt(pEnd,'Цв','m');
    return {R:R,plot:P};
  }
});

/* ==================== ПОВОРОТЫ СТРОЯ ФРОНТА (T07–T11) ==================== */

function fleetCommon(d){
  var a=n180(d.K2-d.K1),side=a>=0?1:-1,N=Math.max(2,Math.round(d.N));
  var H=(N-1)*d.Dd,vmx=d.VP/2,vsx=d.VP*0.75,vspx=d.VP+4;
  var f1=V(d.K1,1),f2=V(d.K2,1),e1=V(d.K1-90*side,1),e2=V(d.K2-90*side,1);
  return {a:a,absA:Math.abs(a),side:side,N:N,H:H,vmx:vmx,vsx:vsx,vspx:vspx,f1:f1,f2:f2,e1:e1,e2:e2};
}

task({id:'T07',theme:'Повороты строя',title:'Поворот строя фронта способом захождения',center:'A',
  inp:[['K1','К1 (исходный курс)','c'],['K2','К2 (новый курс)','c'],['VP','Vпх (полный ход, уз)','v'],['N','Число кораблей N','n'],['Dd','Дистанция между кораблями D (кбт)','d'],['T0','Т0','T']],
  exs:[{d:{K1:0,K2:40,VP:16,N:4,Dd:5,T0:600}}],
  out:[['a','Угол поворота α (°)','n'],['VSX','Vсх = 3/4 Vпх','v'],['VMX','Vмх = 1/2 Vпх','v'],['H','Ширина строя Н','d'],['tz','Время манёвра t','t'],['Tend','Т окончания','T']],
  solve:function(d){
    var P=new Plot('A'),R={},c=fleetCommon(d);
    if(c.absA<0.5)return {err:'Курс не изменяется (α = 0°).'};
    var rad=c.absA*G.D2R,arcOuter=c.H*rad,t=arcOuter/kb(d.VP);
    R.a=c.a;R.VSX=c.vsx;R.VMX=c.vmx;R.H=c.H;R.tz=t;R.Tend=d.T0+t;
    P.step('Строй фронта из '+c.N+' кораблей (ширина Н = '+fx(c.H,1)+' кбт) поворачивает захождением с К1 = '+fc(d.K1)+' на К2 = '+fc(d.K2)+' (α = '+fx(c.a,1)+'°).');
    for(var i=0;i<c.N;i++){
      var r=i*d.Dd,p0=mul(c.e1,r),p1=mul(c.e2,r);
      P.pt(p0,'К'+(i+1),'k');P.pt(p1,'К'+(i+1)+'′','m');
      if(i>0)P.seg(p0,p1,'Путь '+(i+1),'lod');
    }
    P.step('Внутренний уравнитель К1 разворачивается на месте, внешний К'+c.N+' идёт полным ходом Vпх = '+fx(d.VP,1)+' уз по дуге S = Н·α = '+fx(arcOuter,1)+' кбт; время манёвра t = '+fx(t,1)+' мин (окончание '+G.hm(R.Tend)+').');
    return {R:R,plot:P};
  }
});

task({id:'T08',theme:'Повороты строя',title:'Поворот строя фронта способом кратчайших расстояний',center:'A',
  inp:[['K1','К1','c'],['K2','К2','c'],['VP','Vпх (уз)','v'],['N','Число кораблей N','n'],['Dd','Дистанция D (кбт)','d'],['T0','Т0','T']],
  exs:[{d:{K1:0,K2:40,VP:16,N:4,Dd:5,T0:600}}],
  out:[['a','Угол поворота α (°)','n'],['VSX','Vсх','v'],['VMX','Vмх','v'],['H','Ширина строя Н','d'],['tk','Время манёвра t','t'],['Tend','Т окончания','T']],
  solve:function(d){
    var P=new Plot('A'),R={},c=fleetCommon(d);
    if(c.absA<0.5)return {err:'Курс не изменяется.'};
    var rad=c.absA*G.D2R;
    /* Уравнитель К1 идёт малым ходом по К2, внешний КN идёт по прямой полным ходом к новой позиции */
    var v1=kb(c.vmx),vN=kb(d.VP);
    var p0N=mul(c.e1,c.H),pEndBase=mul(c.e2,c.H);
    /* |pEndBase + f2*v1*t - p0N| = vN*t */
    var dp=sub(pEndBase,p0N);
    var A=v1*v1-vN*vN,B=2*dot(dp,c.f2)*v1,C=dot(dp,dp);
    var D=B*B-4*A*C,t=(-B-Math.sqrt(Math.max(0,D)))/(2*A);
    R.a=c.a;R.VSX=c.vsx;R.VMX=c.vmx;R.H=c.H;R.tk=t;R.Tend=d.T0+t;
    P.step('Поворот способом кратчайших расстояний: уравнитель К1 ложится на К2 = '+fc(d.K2)+' ходом Vмх = '+fx(c.vmx,1)+' уз, остальные следуют по прямым к новым местам.');
    for(var i=0;i<c.N;i++){
      var r=i*d.Dd,p0=mul(c.e1,r),p1=add(mul(c.f2,v1*t),mul(c.e2,r));
      P.pt(p0,'К'+(i+1),'k');P.pt(p1,'К'+(i+1)+'′','m');P.seg(p0,p1,'Путь '+(i+1),'lod');
    }
    P.step('Внешний корабль К'+c.N+' идёт ходом Vпх = '+fx(d.VP,1)+' уз. Время манёвра t = '+fx(t,1)+' мин (окончание '+G.hm(R.Tend)+').');
    return {R:R,plot:P};
  }
});

task({id:'T09',theme:'Повороты строя',title:'Поворот строя фронта способом двух полуповоротов',center:'A',
  inp:[['K1','К1','c'],['K2','К2','c'],['VP','Vпх (уз)','v'],['N','Число кораблей N','n'],['Dd','Дистанция D (кбт)','d'],['T0','Т0','T']],
  exs:[{d:{K1:0,K2:60,VP:16,N:4,Dd:5,T0:600}}],
  out:[['a','Угол поворота α (°)','n'],['a2','Половинный угол α/2 (°)','n'],['Kmid','Промежуточный курс','c'],
       ['H','Ширина строя Н','d'],['t1','Время 1-го полуповорота','t'],['tTot','Общее время манёвра','t'],['Tend','Т окончания','T']],
  solve:function(d){
    var P=new Plot('A'),R={},c=fleetCommon(d);
    if(c.absA<0.5)return {err:'Курс не изменяется.'};
    var Kmid=n360(d.K1+c.a/2),eMid=V(Kmid-90*c.side,1);
    var ah=c.absA/2*G.D2R,t1=c.H*Math.tan(ah)/kb(d.VP),tTot=2*t1;
    R.a=c.a;R.a2=c.a/2;R.Kmid=Kmid;R.H=c.H;R.t1=t1;R.tTot=tTot;R.Tend=d.T0+tTot;
    P.step('Способ двух полуповоротов: сначала поворот «все вдруг» на α/2 = '+fx(c.a/2,1)+'° (Кпром = '+fc(Kmid)+'), затем последовательный выход на К2 = '+fc(d.K2)+'.');
    for(var i=0;i<c.N;i++){
      var r=i*d.Dd,p0=mul(c.e1,r),pm=add(p0,mul(V(Kmid,1),r*Math.tan(ah)));
      var p2=add(pm,mul(c.f2,(c.H-r)*Math.tan(ah)));
      P.pt(p0,'К'+(i+1),'k');P.seg(p0,pm,'Этап 1','thin');P.seg(pm,p2,'Этап 2','lod');P.pt(p2,'К'+(i+1)+'′','m');
    }
    P.step('Время каждого полуповорота t1 = '+fx(t1,1)+' мин, общее время t = '+fx(tTot,1)+' мин (окончание '+G.hm(R.Tend)+').');
    return {R:R,plot:P};
  }
});

task({id:'T10',theme:'Повороты строя',title:'Поворот строя фронта способом поискового поворота',center:'A',
  inp:[['K1','К1','c'],['K2','К2','c'],['VP','Vпх (уз)','v'],['N','Число кораблей N','n'],['Dd','Дистанция D (кбт)','d'],['T0','Т0','T']],
  exs:[{d:{K1:0,K2:40,VP:16,N:4,Dd:5,T0:600}}],
  out:[['a','Угол поворота α (°)','n'],['H','Ширина строя Н','d'],['Smax','Доп. путь внешнего корабля','d'],['tTot','Время манёвра','t'],['Tend','Т окончания','T']],
  solve:function(d){
    var P=new Plot('A'),R={},c=fleetCommon(d);
    if(c.absA<0.5)return {err:'Курс не изменяется.'};
    var rad=c.absA*G.D2R,Smax=c.H*Math.sin(rad),tTot=Smax/kb(d.VP);
    R.a=c.a;R.H=c.H;R.Smax=Smax;R.tTot=tTot;R.Tend=d.T0+tTot;
    P.step('Поисковый поворот строя фронта с К1 = '+fc(d.K1)+' на К2 = '+fc(d.K2)+': корабли последовательно ложатся на новый курс с выравниванием по линии фронта.');
    for(var i=0;i<c.N;i++){
      var r=i*d.Dd,p0=mul(c.e1,r),dt_i=(r*Math.sin(rad))/kb(d.VP);
      var pTurn=add(p0,mul(c.f1,kb(d.VP)*dt_i)),pEnd=add(pTurn,mul(c.f2,kb(d.VP)*(tTot-dt_i)));
      P.pt(p0,'К'+(i+1),'k');P.seg(p0,pTurn,'К1','thin');P.seg(pTurn,pEnd,'К2','lod');P.pt(pEnd,'К'+(i+1)+'′','m');
    }
    P.step('Дополнительный путь внешнего корабля S = Н·sin|α| = '+fx(Smax,1)+' кбт, время манёвра t = '+fx(tTot,1)+' мин (окончание '+G.hm(R.Tend)+').');
    return {R:R,plot:P};
  }
});

task({id:'T11',theme:'Повороты строя',title:'Поворот строя фронта способом двойного поискового поворота',center:'A',
  inp:[['K1','К1','c'],['K2','К2','c'],['VP','Vпх (уз)','v'],['N','Число кораблей N','n'],['Dd','Дистанция D (кбт)','d'],['T0','Т0','T']],
  exs:[{d:{K1:0,K2:80,VP:16,N:4,Dd:5,T0:600}}],
  out:[['a','Угол поворота α (°)','n'],['Kmid','Промежуточный курс','c'],['H','Ширина строя Н','d'],['t1','Время 1-го поворота','t'],['tTot','Общее время манёвра','t'],['Tend','Т окончания','T']],
  solve:function(d){
    var P=new Plot('A'),R={},c=fleetCommon(d);
    if(c.absA<0.5)return {err:'Курс не изменяется.'};
    var Kmid=n360(d.K1+c.a/2),ah=c.absA/2*G.D2R,t1=c.H*Math.sin(ah)/kb(d.VP),tTot=2*t1;
    R.a=c.a;R.Kmid=Kmid;R.H=c.H;R.t1=t1;R.tTot=tTot;R.Tend=d.T0+tTot;
    P.step('Двойной поисковый поворот выполняется в два приёма по α/2 = '+fx(c.a/2,1)+'° через промежуточный курс Кпром = '+fc(Kmid)+'.');
    var fMid=V(Kmid,1);
    for(var i=0;i<c.N;i++){
      var r=i*d.Dd,p0=mul(c.e1,r),dt1=(r*Math.sin(ah))/kb(d.VP);
      var p1=add(p0,mul(c.f1,kb(d.VP)*dt1)),p2=add(p1,mul(fMid,kb(d.VP)*t1));
      var p3=add(p2,mul(c.f2,kb(d.VP)*(t1-dt1)));
      P.pt(p0,'К'+(i+1),'k');P.seg(p0,p1,'К1','thin');P.seg(p1,p2,'Кпром','r');P.seg(p2,p3,'К2','lod');P.pt(p3,'К'+(i+1)+'′','m');
    }
    P.step('Время одного поискового поворота t1 = '+fx(t1,1)+' мин, общее время манёвра t = '+fx(tTot,1)+' мин (окончание '+G.hm(R.Tend)+').');
    return {R:R,plot:P};
  }
});

/* ==================== РАЗВЕДКА (T12–T15) И СЛЕЖЕНИЕ (T16–T18) ==================== */
/* Используем проверенные решатели учебника Верещагина (сохранённые в MPT_HIDDEN) с чистыми названиями без номеров глав */
function wrapHidden(newId,oldId,theme,title){
  var src=findHidden(oldId);
  if(!src)return;
  task({
    id:newId,theme:theme,title:title,center:src.center,
    inp:src.inp,exs:src.exs,out:src.out,solve:src.solve
  });
}

wrapHidden('T12','11.1','Разведка','Разведка до заданного пункта с возвращением на своё место в строю');
wrapHidden('T13','11.2','Разведка','Разведка по заданному пеленгу в заданный срок');
wrapHidden('T14','11.3','Разведка','Разведка до заданной линии и обратно за заданное время');
wrapHidden('T15','11.4','Разведка','Разведка до заданного пункта в кратчайший срок');
wrapHidden('T16','12.1','Слежение','Скрытное слежение в максимальном диапазоне курсовых углов');
wrapHidden('T17','12.2','Слежение','Скрытное слежение для наибольшего времени контакта');
wrapHidden('T18','12.3','Слежение','Нескрытное слежение для наибольшего времени контакта');

})(typeof window!=='undefined'?window:global);
