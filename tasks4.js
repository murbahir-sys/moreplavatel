/* Задачи гл. 7–8: быстроходный объект маневра, уклонение от противника. */
(function(root){
'use strict';
var G=root.MPG,Plot=root.MPPlot,kb=root.MPkb,T=root.MPT,O=root.MPocc;
var V=G.V,add=G.add,sub=G.sub,mul=G.mul,len=G.len,ang=G.ang,dot=G.dot,cross=G.cross,unit=G.unit,n360=G.n360,n180=G.n180,fx=G.fx,fc=G.fc,fq=G.fq;
function task(o){T.push(o);return o;}
function lineHit(p,u,dir){/* точка пересечения луча p + s·u (s ≥ 0) с прямой через начало по dir */ var e=V(dir,1),c=cross(u,e);if(Math.abs(c)<1e-12)return null;var s=-cross(p,e)/c;return s>=0?{s:s,q:add(p,mul(u,s))}:null;}
function lim(vK,VM){/* предельные относительные курсы (касательные из конца VК к окружности VМ) */
  var vk=len(vK),vm=kb(VM),Q=Math.asin(vm/vk)/G.D2R,back=n360(ang(vK)+180),r=[];
  [-1,1].forEach(function(sg){var c=n360(back+sg*Q),u=V(c,1),l=-dot(vK,u),vM=add(vK,mul(u,l));r.push({Kr:c,u:u,Vr:l,vM:vM,KM:ang(vM)});});return {Q:Q,K:r};}
function fastPos(vK,m0,m1,VM){/* занятие позиции при VМ < VК: два курса (Тmin и Тmax) */ var S=sub(m1,m0),u=unit(S),b=dot(vK,u),D=b*b-dot(vK,vK)+kb(VM)*kb(VM);
  if(D<0)return null;var l1=-b+Math.sqrt(D),l2=-b-Math.sqrt(D),r=[];[l1,l2].forEach(function(l){if(l>1e-9){var vM=add(vK,mul(u,l));r.push({KM:ang(vM),Vr:l,t:len(S)/l,vM:vM});}});return r.length?r:null;}
var EX71={VM:12,PK0:100,D0:100,KK:50,VK:24,DZ:45,Q1:70,D1:50};
task({id:'7',ch:7,title:'Маневрирование относительно быстроходного объекта (Q, СВОК, СДП, QПР, ДКР, Дmin/Dmax, ДПР, траверз)',page:'203–226',center:'K',
  inp:[['VM','VМ (< VК)','v'],['PK0','ПК0 (с К на М)','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v'],['DZ','ДЗ','d'],['Q1','КУК новой позиции','q'],['D1','Д новой позиции','d']],
  exs:[{d:EX71,book:{qK0:50,QPR:56.5,Q:30,dQ:26.5,KMa:350,DKR:35,tKR:28,Dcr:72,KMr:110,DPR:98,tPR:5}},
       {d:{VM:12,PK0:120,D0:100,KK:110,VK:24,DZ:45,Q1:90,D1:50},book:{KMa:50,Dcr:68,KMr:170,DPR:66,DKR:34,DTRmax:78,DTRmin:40,KMt1:321,KMt2:99}},
       {d:{VM:12,PK0:130,D0:80,KK:110,VK:24,DZ:40,Q1:70,D1:50},book:{KMp1:231,KMp2:131,KMz:320}},
       {d:{VM:12,PK0:130,D0:80,KK:110,VK:24,DZ:40,Q1:100,D1:44},book:{KMp1:260,KMp2:120}}],
  bookNote:'Пример 1: на рис. 7.6 ДКР = 60 кбт, в тексте стр. 217 — 35 кбт; tМ для Дmin в ответе 12 мин при S2 = 153 кбт (≈ 44 мин). Пример 2: «вплотную» (стр. 221) — курсы Тmin и Тmax.',
  out:[['qK0','qК0','q'],['Q','Q = arcsin(VМ/VК)','n'],['dQ','ΔQ = arcsin(ДЗ/Д0)','n'],['QPR','QПР = Q + ΔQ','n'],['can','Сближение на ДЗ возможно?','txt'],
       ['KMa','КМ1 (предельный курс сближения К1)','c'],['KMr','КМ2 (предельный курс уклонения К2)','c'],['DKR','ДКР курсом КМ1','d'],['tKR','tМ на ДКР','t'],
       ['Dcr','Дmin/Dmax пересечения курса К курсом КМ1','d'],['crSide','по носу или по корме','txt'],['tcr','tМ на пересечение','t'],['DPR','ДПР курсом КМ2','d'],['tPR','tМ на ДПР','t'],
       ['DTRmax','ДТР max (курсом КМ2)','d'],['DTRmin','ДТР min (курсом КМ1)','d'],['KMt1','Вплотную: курс Тmin','c'],['KMt2','Вплотную: курс Тmax','c'],
       ['KMp1','Позиция: курс Тmin','c'],['tp1','tМ min','t'],['KMp2','Позиция: курс Тmax','c'],['tp2','tМ max','t'],['KMz','ДЗ в кратчайший срок: КМ','c'],['tz','tМ на ДЗ','t']],
  solve:function(d){if(d.VM>=d.VK)return {err:'Нужно VМ < VК (быстроходный объект маневра).'};
    var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),L=lim(vK,d.VM);
    R.qK0=n180(d.PK0-d.KK);R.Q=L.Q;R.dQ=d.DZ<d.D0?Math.asin(d.DZ/d.D0)/G.D2R:90;R.QPR=R.Q+R.dQ;R.can=Math.abs(R.qK0)<=R.QPR+1e-9?'да':'нет';
    /* К1 — ближе к К, К2 — дальше */
    var k=L.K.map(function(x){return {x:x,dist:Math.abs(cross(m0,x.u)),fwd:-dot(m0,x.u)};}).sort(function(a,b){return a.dist-b.dist;}),K1=k[0].x,K2=k[1].x;
    R.KMa=K1.KM;R.KMr=K2.KM;R.DKR=k[0].dist;R.tKR=Math.max(0,k[0].fwd)/K1.Vr;R.DPR=k[1].dist;R.tPR=Math.max(0,k[1].fwd)/K2.Vr;
    P.step('В центре — К. М0: ПК0 = '+fc(d.PK0)+', Д0 = '+fx(d.D0,1)+' кбт; qК0 = ПК0 − КК = '+fq(R.qK0)+'.');P.pt([0,0],'К0','k');P.pt(m0,'М0','m');
    P.step('(7.1) sin Q = VМ : VК → Q = '+fx(R.Q,1)+'°; из конца VК касательные К1 и К2 к окружности VМ — СВОК = 2Q = '+fx(2*R.Q,1)+'°; КМ1 = '+fc(K1.KM)+' и КМ2 = '+fc(K2.KM)+' — перпендикулярно К1 и К2.');
    P.vec(null,vK,'VК','k');P.circ([0,0],d.VM/6*10,'VМ','spd');P.vec(null,K1.vM,'VМ1','m');P.vec(null,K2.vM,'VМ2','m2');P.vec(vK,sub(K1.vM,vK),'К1','r');P.vec(vK,sub(K2.vM,vK),'К2','r');
    P.step('СДП — СВОК, перенесённый в М0. (7.3) sin ΔQ = ДЗ : Д0 → ΔQ = '+fx(R.dQ,1)+'°; (7.4) QПР = '+fx(R.QPR,1)+'°; |qК0| '+(R.can==='да'?'≤':'>')+' QПР — сближение на ДЗ = '+fx(d.DZ,0)+' кбт '+(R.can==='да'?'возможно':'невозможно')+'.');
    var far=d.D0*1.6;P.seg(m0,add(m0,mul(K1.u,far)),'К1','lod');P.seg(m0,add(m0,mul(K2.u,far)),'К2','lod');P.circ([0,0],d.DZ,'ДЗ','thin');
    P.step('ДКР — перпендикуляр из К0 на К1: ДКР = '+fx(R.DKR,1)+' кбт, tМ = '+fx(R.tKR,1)+' мин (Vρ1 = '+fx(K1.Vr,2)+' кбт/мин). ДПР — перпендикуляр на К2: ДПР = '+fx(R.DPR,1)+' кбт, tМ = '+fx(R.tPR,1)+' мин; в этот момент КУМ = 180°.');
    P.seg([0,0],add(m0,mul(K1.u,k[0].fwd)),'ДКР','dkr');P.seg([0,0],add(m0,mul(K2.u,k[1].fwd)),'ДПР','dkr');
    var h=lineHit(m0,K1.u,d.KK);if(h){R.Dcr=len(h.q);R.crSide=dot(h.q,V(d.KK,1))>0?'по носу':'по корме';R.tcr=h.s/K1.Vr;P.step('К1 пересекает линию курса К '+R.crSide+': Д = '+fx(R.Dcr,1)+' кбт, tМ = '+fx(R.tcr,1)+' мин.');P.pt(h.q,'М2′','m');P.seg(V(d.KK,-1.3*d.D0),V(d.KK,1.3*d.D0),'КК','thin');}
    [[K2,'DTRmax'],[K1,'DTRmin']].forEach(function(z){var best=null;[90,-90].forEach(function(a){var hh=lineHit(m0,z[0].u,d.KK+a);if(hh&&dot(hh.q,V(d.KK+a,1))>0&&(!best||hh.s<best.s))best=hh;});if(best){R[z[1]]=len(best.q);R[z[1].replace('DTR','tTR')]=best.s/z[0].Vr;}});
    if(R.DTRmax!=null||R.DTRmin!=null)P.step('Траверз (ПК = КК ± 90°): по К2 — ДТР = '+fx(R.DTRmax,1)+' кбт, по К1 — ДТР = '+fx(R.DTRmin,1)+' кбт.');
    var pl=fastPos(vK,m0,[0,0],d.VM);if(pl){R.KMt1=pl[0].KM;R.KMt2=pl.length>1?pl[1].KM:null;P.step('Вплотную (ЛОД через К0): курсы '+pl.map(function(x){return fc(x.KM)+' (Vρ '+fx(x.Vr,2)+', t '+fx(x.t,1)+' мин)';}).join(' и ')+' — Тmin и Тmax.');}
    else P.step('Сблизиться вплотную нельзя: К0 вне СДП.');
    var m1=V(d.KK+d.Q1,d.D1),pp=fastPos(vK,m0,m1,d.VM);P.pt(m1,'М1′','m');
    if(pp){R.KMp1=pp[0].KM;R.tp1=pp[0].t;if(pp[1]){R.KMp2=pp[1].KM;R.tp2=pp[1].t;}P.step('Позиция КУК = '+fq(d.Q1)+', Д = '+fx(d.D1,1)+' кбт: '+pp.map(function(x,i){return (i?'Тmax':'Тmin')+' — КМ '+fc(x.KM)+', t '+fx(x.t,1)+' мин';}).join('; ')+'.');P.seg(m0,m1,'ЛОД1','lod2');}
    else {R.KMp1=null;P.step('Позиция КУК = '+fq(d.Q1)+', Д = '+fx(d.D1,1)+' кбт — вне СДП, занять невозможно.');}
    var f=O.fastest(vK,m0,d.VM,d.DZ,false);if(f&&f.t>0){R.KMz=f.KM;R.tz=f.t;P.step('ДЗ = '+fx(d.DZ,0)+' кбт в кратчайший срок: КМ = '+fc(f.KM)+', tМ = '+fx(f.t,1)+' мин (в конце КУМ = 0°).');}
    return {R:R,plot:P};}});
/* ---------- гл. 8: уклонение ---------- */
function tangPts(p,R){var d=len(p);if(d<=R)return null;var b=ang(mul(p,-1)),a=Math.asin(R/d)/G.D2R;return [n360(b-a),n360(b+a)];}
task({id:'8.1',ch:8,title:'Уклонение от тихоходного противника на заданную дистанцию',page:'227–231',center:'K',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['T0','Т0 (место противника)','T'],['P0','ПМ0','c'],['D0','Д0','d'],['MK','МК','d'],['MM','ММ','d'],['VK','VК (наибольшая)','v'],['DOR','ДОР (ДСТР)','d'],['T2','Т2 (начало уклонения)','T']],
  exs:[{d:{KM:220,VM:27,T0:60,P0:225,D0:135,MK:5,MM:5,VK:12,DOR:31.9,T2:70},book:{DZ:59,KU:161,tP:25,TP:95,tO:8,TO:103}}],
  bookNote:'На стр. 231 ДЗ записано как 32,9 + 7,1 + 20 = 59 кбт; по исходным данным ДОР = 31,9 кбт.',
  out:[['SK','SК = VК·(Т2 − Т0)','d'],['MS','МΣ','d'],['DZ','ДЗ = ДОР + SК + МΣ','d'],['KU','КУКЛ = КМ1','c'],['V1','Vρ1','w'],['tP','tПОВ','t'],['TP','ТПОВ','T'],['tO','tОК.УКЛ','t'],['TO','ТОК.УКЛ','T']],
  solve:function(d){var P=new Plot('K'),R={},t=d.T2-d.T0,vM=V(d.KM,kb(d.VM)),vk=kb(d.VK),vm=kb(d.VM);if(vm<=vk)return {err:'Нужно VМ > VК.'};
    R.SK=vk*t;R.MS=Math.sqrt(d.MK*d.MK+d.MM*d.MM);R.DZ=d.DOR+R.SK+R.MS;
    var m0=V(d.P0+180,d.D0),m2=add(m0,mul(vM,t));
    P.step('ДЗ = ДОР + SК + МΣ = '+fx(d.DOR,1)+' + '+fx(R.SK,1)+' + '+fx(R.MS,1)+' = '+fx(R.DZ,1)+' кбт (МΣ = √(ММ² + МК²)). М0 на Т0; до Т2 — SМ = '+fx(vm*t,1)+' кбт по КМ: точка М2′.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m2,'М2′','m');P.seg(m0,m2,'SМ','m2');P.circ([0,0],R.DZ,'ДЗ','db');
    var tg=tangPts(m2,R.DZ);if(!tg)return {err:'Противник уже ближе ДЗ.'};var best=null,w2=Math.sqrt(vm*vm-vk*vk);
    tg.forEach(function(c){var u=V(c,1),pt=add(m2,mul(u,-dot(m2,u))),n=unit(pt);[1,-1].forEach(function(sg){var a=add(mul(n,vk),mul(u,sg*w2)),turn=Math.abs(n180(ang(a)-d.KM));if(!best||turn<best.turn)best={turn:turn,a:a,u:mul(u,sg),n:n,KM:ang(a)};});});
    R.KU=best.KM;R.V1=w2;var vK1=mul(best.n,vk);
    P.step('Касательные из М2′ к окружности ДЗ — ЛОД1 и ЛОД1*; выбираем ЛОД1 с наименьшим отворотом. Параллельно ЛОД1 — касательная к окружности VК; её пересечение с окружностью VМ даёт КУКЛ = '+fc(best.KM)+'; противник идёт перпендикулярно ЛОД1, Vρ1 = '+fx(w2,2)+' кбт/мин.');
    P.seg(m2,add(m2,mul(best.u,len(m2)*1.5)),'ЛОД1','lod');P.vec(null,best.a,'VМ1','m');P.vec(null,vK1,'VК1','k');
    /* возвращение на прежний курс: касательная к окружности VК через конец прежнего VМ */
    var c=vM,cand=null;var dc=len(c),bb=ang(c),aa=Math.acos(Math.min(1,vk/dc))/G.D2R;
    [bb-aa,bb+aa].forEach(function(nn){var n2=V(nn,1),vr2=sub(c,mul(n2,vk));if(len(vr2)<1e-9)return;var u2=unit(vr2);
      [1,-1].forEach(function(sg){var off=mul([u2[1],-u2[0]],sg*R.DZ);/* прямая ЛОД2: off + s·u2 */ var x=G.solve2(best.u,mul(u2,-1),sub(off,m2));if(!x||x[0]<=0)return;
        var tp=sub(off,mul(u2,0)),sT=-dot(sub(add(m2,mul(best.u,x[0])),off),u2);if(sT<=0)return;
        if(Math.abs(cross(off,best.u))>0&&cross(best.n,best.u)*cross(off,u2)<0)return;
        if(!cand||x[0]>cand.s1)cand={s1:x[0],s2:sT,u2:u2,vr2:vr2,vK2:mul(n2,vk),off:off};/* обе границы конуса Vρ должны пройти мимо ДЗ — определяет поздняя */});});
    if(cand){R.tP=cand.s1/w2;R.TP=d.T2+R.tP;R.tO=cand.s2/len(cand.vr2);R.TO=R.TP+R.tO;var A=add(m2,mul(best.u,cand.s1));
      P.step('Второй треугольник: из конца прежнего VМ касательная к окружности VК — Vρ2 = '+fx(len(cand.vr2),2)+' кбт/мин; ЛОД2 (ЛОМ) ∥ Vρ2 касается ДЗ. Пересечение ЛОД1 и ЛОД2 — точка поворота: S1 = '+fx(cand.s1,1)+' кбт, tПОВ = S1 : Vρ1 = '+fx(R.tP,1)+' мин, ТПОВ = '+G.hm(R.TP,1)+'.');
      P.pt(A,'ТПОВ','m');P.seg(A,add(A,mul(cand.u2,cand.s2*1.4)),'ЛОД2','lod2');P.vec(null,cand.vK2,'VК2','k');
      P.step('Касание ЛОД2 с окружностью ДЗ — окончание уклонения: S2 = '+fx(cand.s2,1)+' кбт, tОК = S2 : Vρ2 = '+fx(R.tO,1)+' мин, ТОК.УКЛ = '+G.hm(R.TO,1)+'.');}
    return {R:R,plot:P};}});
function evadeFast(d,mode){/* быстроходный противник с известным курсом; mode 'DZ' или 'DPR' */
  var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),vM=V(d.KM,kb(d.VM)),m0=V(d.P0+180,d.D0),vr0=sub(vM,vK),best=null,Rr;
  P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.vec(null,vK,'VК','k');P.vec(null,vM,'VМ','m');
  if(mode==='DPR'){var L=lim(vK,d.VM),k=L.K.map(function(x){return {x:x,dist:Math.abs(cross(m0,x.u))};}).sort(function(a,b){return b.dist-a.dist;})[0];Rr=k.dist;R.DPR=Rr;best={u:k.x.u,vM:k.x.vM,Vr:k.x.Vr,KM:k.x.KM};
    P.step('СВОК из конца VК; предельный относительный курс К2 (проходит дальше от К0): ДПР = '+fx(Rr,1)+' кбт, КУКЛ = '+fc(best.KM)+' (VМ перпендикулярна К2), Vρ1 = '+fx(best.Vr,2)+' кбт/мин.');}
  else{Rr=d.DZ;var tg=tangPts(m0,Rr);if(!tg)return {err:'Противник уже ближе ДЗ.'};
    tg.forEach(function(c){var u=V(c,1),q=G.alongToSpeed(vK,u,kb(d.VM));if(!q)return;[q.l,q.l2].forEach(function(l){if(l>1e-9){var v=add(vK,mul(u,l));var s={u:u,vM:v,Vr:l,KM:ang(v)};if(!best||l>best.Vr)best=s;}});});
    if(!best)return {err:'Уклониться на ДЗ нельзя: касательные к ДЗ вне СВОК.'};
    P.step('Касательные из М0 к окружности ДЗ = '+fx(Rr,1)+' кбт; из конца VК параллельно касательной — до окружности VМ (большая Vρ): КУКЛ = '+fc(best.KM)+', Vρ1 = '+fx(best.Vr,2)+' кбт/мин.');}
  P.circ([0,0],Rr,mode==='DPR'?'ДПР':'ДЗ','db');R.KU=best.KM;R.V1=best.Vr;P.seg(m0,add(m0,mul(best.u,d.D0*1.3)),'ЛОД1','lod');P.vec(null,best.vM,'VМ1','m2');
  /* ЛОД2 ∥ прежней Vρ, касательная к окружности Rr; точка поворота — пересечение с ЛОД1 */
  var u2=unit(vr0),cand=null;[1,-1].forEach(function(sg){var off=mul([u2[1],-u2[0]],sg*Rr),x=G.solve2(best.u,mul(u2,-1),sub(off,m0));if(!x||x[0]<=0)return;var sT=-dot(sub(add(m0,mul(best.u,x[0])),off),u2);if(sT<-1e-9)return;if(!cand||x[0]<cand.s1)cand={s1:x[0],s2:Math.max(0,sT)};});
  if(!cand)return {err:'Не найдено точки поворота на прежний курс.'};
  R.S1=cand.s1;R.tP=cand.s1/best.Vr;R.S2=cand.s2;R.tO=cand.s2/len(vr0);R.TO=d.T0+R.tP+R.tO;var A=add(m0,mul(best.u,cand.s1));
  P.step('Прежняя Vρ = '+fx(len(vr0),2)+' кбт/мин; ЛОД2 (ЛОМ) ∥ ей касается окружности. Точка поворота: S1 = '+fx(cand.s1,1)+' кбт, tПОВ = '+fx(R.tP,1)+' мин; S2 = '+fx(cand.s2,1)+' кбт, tОК = '+fx(R.tO,1)+' мин; ТОК = '+G.hm(R.TO,1)+'.');
  P.pt(A,'ТПОВ','m');P.seg(A,add(A,mul(u2,cand.s2*1.4+5)),'ЛОД2','lod2');
  return {R:R,plot:P};}
var fastOut=[['KU','КУКЛ','c'],['V1','Vρ1','w'],['S1','S1','d'],['tP','tПОВ','t'],['S2','S2','d'],['tO','tОК','t'],['TO','ТОК','T']];
task({id:'8.2',ch:8,title:'Уклонение от быстроходного противника на заданную дистанцию ДЗ',page:'232–236',center:'K',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['T0','Т0','T'],['P0','ПМ0','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v'],['DZ','ДЗ','d']],
  exs:[{d:{KM:180,VM:18,T0:0,P0:260,D0:90,KK:90,VK:30,DZ:50},book:{KU:336,S1:102,V1:6.9,tP:14.7,S2:28,tO:4.8,TO:19.5}}],out:fastOut,
  solve:function(d){return evadeFast(d,'DZ');}});
task({id:'8.3',ch:8,title:'Уклонение от быстроходного противника на предельную дистанцию ДПР',page:'236–241',center:'K',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['T0','Т0','T'],['P0','ПМ0','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v']],
  exs:[{d:{KM:110,VM:18,T0:0,P0:170,D0:100,KK:0,VK:30},book:{DPR:73,KU:305,S1:102,V1:4.1,tP:25,S2:47,tO:6.7,TO:32}}],out:[['DPR','ДПР','d']].concat(fastOut),
  solve:function(d){return evadeFast(d,'DPR');}});
root.MPlim=lim;root.MPfastPos=fastPos;
})(typeof window!=='undefined'?window:global);
