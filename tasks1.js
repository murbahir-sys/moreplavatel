/* Задачи гл. 1–4. Каждая задача: исходные данные (inp), пример (ex), ответы (out), ответ учебника (book), решение (solve).
   Типы величин: c — курс/пеленг, q — курсовой угол (+ пр. б., − л. б.), v — уз, w — кбт/мин, d — кбт, t — мин, T — время суток (мин),
   r — °/мин, n — число, obs — таблица засечек. */
(function(root){
'use strict';
var G=root.MPG||require('./geo.js');
var V=G.V,add=G.add,sub=G.sub,mul=G.mul,len=G.len,ang=G.ang,dot=G.dot,cross=G.cross,unit=G.unit,n360=G.n360,n180=G.n180,fx=G.fx,fc=G.fc,fq=G.fq;
var T=root.MPT||(root.MPT=[]);
function kb(v){return v/6;}
/* построитель планшета: всё в кбт относительно центра; векторы скоростей — в кбт/мин (рисуются в своём масштабе) */
function Plot(center){this.center=center;this.items=[];this.steps=[];}
Plot.prototype.step=function(txt){this.steps.push(txt);return this.steps.length;};
Plot.prototype.add=function(o){o.s=this.steps.length;this.items.push(o);return o;};
Plot.prototype.pt=function(p,lab,cls){return this.add({k:'pt',p:p,lab:lab,cls:cls||''});};
Plot.prototype.seg=function(a,b,lab,cls){return this.add({k:'seg',a:a,b:b,lab:lab,cls:cls||''});};
Plot.prototype.ray=function(a,dir,l,lab,cls){return this.add({k:'seg',a:a,b:add(a,V(dir,l)),lab:lab,cls:cls||'thin'});};
Plot.prototype.vec=function(a,v,lab,cls){return this.add({k:'vec',a:a||[0,0],v:v,lab:lab,cls:cls||''});};/* a, v — в кбт/мин */
Plot.prototype.circ=function(c,r,lab,cls){return this.add({k:'circ',c:c,r:r,lab:lab,cls:cls||'thin'});};
Plot.prototype.sector=function(c,r,a1,a2,lab,cls){return this.add({k:'sector',c:c,r:r,a1:a1,a2:a2,lab:lab,cls:cls||''});};
function task(o){T.push(o);return o;}
/* общий ответ: позиция по r (М относительно К) */
function PMof(r){return n360(ang(r)+180);}     /* пеленг с М на К */
/* ---------- М1: предвычисление позиции ---------- */
function predict(d){
  var vM=V(d.KM,kb(d.VM)),vK=V(d.KK,kb(d.VK)),vr=sub(vM,vK),Vr=len(vr),m0=V(d.P0+180,d.D0);
  function at(t){return add(m0,mul(vr,t));}
  function pos(t,ex){var r=at(t);return {t:t,T:d.T0+t,P:PMof(r),D:len(r),r:r,S:Vr*t};}
  var o={vr:vr,Vr:Vr,Kr:ang(vr),m0:m0,vM:vM,vK:vK,at:at,pos:pos};
  return o;
}
var Q8='1: на Т1 — П1, Д1; 2: на Д2 — Т2, П2; 3: на П3 — Т3, Д3; 4: М пересекает курс К; 5: К пересекает курс М; 6: кратчайшая; 7: траверз К; 8: КУ на пеленг П';
task({id:'1.5',ch:1,title:'Предвычисление позиции маневрирующего корабля (8 вопросов)',page:'30–34',center:'K',
  note:'Одностороннее маневрирование (1.2.1, стр. 14) — то же решение при VК = 0.',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['T0','Т0','T'],['P0','П0 (с М на К)','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v',{zero:1}],
       ['T1','Т1 (вопрос 1)','T'],['D2','Д2 (вопрос 2)','d'],['P3','П3 (вопрос 3)','c'],['P6','П (вопрос 8)','c']],
  ex:{KM:100,VM:21,T0:840,P0:90,D0:100,KK:210,VK:18,T1:849,D2:40,P3:190,P6:180},
  out:[['Vr','Vρ','w'],['Kr','Кρ (ЛОД)','c'],['P1','1. П1','c'],['D1','1. Д1','d'],['T2','2. Т2','T'],['P2','2. П2','c'],['T3','3. Т3','T'],['D3','3. Д3','d'],
       ['T4','4. Т4','T'],['P4','4. П4','c'],['D4','4. Д4','d'],['T5','5. Т5','T'],['P5','5. П5','c'],['D5','5. Д5','d'],
       ['TKR','6. ТКР','T'],['PKR','6. ПКР','c'],['DKR','6. ДКР','d'],['TTR','7. ТТР','T'],['PTR','7. ПТР.К (с К на М)','c'],['DTR','7. ДТР','d'],
       ['QM8','8. КУМ','q'],['QK8','8. КУК','q'],['D8','8. Д','d'],['T8','8. Т','T']],
  book:{Vr:5.4,P1:107,D1:59,T2:855,P2:138,T3:861,D3:44,T4:866,P4:210,D4:60,T5:846,P5:100,D5:70,TKR:857,PKR:158,DKR:37,TTR:852,PTR:300,DTR:47,QM8:80,QK8:150,D8:40,T8:860},
  solve:function(d){
    var o=predict(d),R={},P=new Plot('K'),s;
    R.Vr=o.Vr;R.Kr=o.Kr;
    P.step('В центре — условно неподвижный объект маневра К. По П0 = '+fc(d.P0)+' и Д0 = '+fx(d.D0,1)+' кбт наносим М0 ('+G.hmB(d.T0)+').');
    P.pt([0,0],'К0','k');P.pt(o.m0,'М0 '+G.hmB(d.T0),'m');
    P.step('Треугольник скоростей в центре: VМ = '+fx(d.VM,1)+' : 6 = '+fx(kb(d.VM),2)+' кбт/мин по КМ, VК = '+fx(kb(d.VK),2)+' кбт/мин по КК; Vρ = VМ − VК = '+fx(o.Vr,2)+' кбт/мин, Кρ = '+fc(o.Kr)+'. Контроль: VМ = VК + Vρ.');
    P.vec(null,o.vK,'VК','k');P.vec(null,o.vM,'VМ','m');P.vec(o.vK,o.vr,'Vρ','r');
    P.step('Из М0 параллельно Vρ проводим ЛОД.');var far=Math.max(3*d.D0,200);P.seg(o.m0,add(o.m0,mul(unit(o.vr),far)),'ЛОД','lod');
    function put(t,lab){var p=o.pos(t);P.pt(p.r,lab+' '+G.hmB(p.T),'m');return p;}
    var p1=o.pos(d.T1-d.T0);R.P1=p1.P;R.D1=p1.D;s='1. t1 = '+fx(d.T1-d.T0,1)+' мин, S1 = Vρ·t1 = '+fx(p1.S,1)+' кбт; П1 = '+fc(p1.P)+', Д1 = '+fx(p1.D,1)+' кбт.';P.step(s);put(d.T1-d.T0,'М1′');
    var t2=G.circleT(o.m0,o.vr,d.D2).filter(function(t){return t>=0;})[0];
    if(t2!=null){var p2=o.pos(t2);R.T2=p2.T;R.P2=p2.P;P.step('2. ЛОД пересекает окружность Д2 = '+fx(d.D2,1)+' кбт: S2 = '+fx(p2.S,1)+' кбт, t2 = S2 : Vρ = '+fx(t2,1)+' мин, Т2 = '+G.hm(p2.T)+', П2 = '+fc(p2.P)+'.');P.circ([0,0],d.D2,'Д2','thin');put(t2,'М2′');}
    else P.step('2. ЛОД не пересекает окружность Д2 = '+fx(d.D2,1)+' кбт — такой дистанции не будет.');
    var t3=G.lineT(o.m0,o.vr,V(d.P3+180,1),true);
    if(t3!=null&&t3>=0){var p3=o.pos(t3);R.T3=p3.T;R.D3=p3.D;P.step('3. ЛОД пересекает пеленг П3 = '+fc(d.P3)+': S3 = '+fx(p3.S,1)+' кбт, t3 = '+fx(t3,1)+' мин, Т3 = '+G.hm(p3.T)+', Д3 = '+fx(p3.D,1)+' кбт.');P.ray([0,0],d.P3+180,Math.max(d.D0,p3.D)*1.1,'П3','thin');put(t3,'М3′');}
    else P.step('3. Пеленга П3 = '+fc(d.P3)+' не будет.');
    var t4=G.lineT(o.m0,o.vr,V(d.KK,1));
    if(t4!=null&&t4>=0){var p4=o.pos(t4);R.T4=p4.T;R.P4=p4.P;R.D4=p4.D;R.side4=dot(p4.r,V(d.KK,1))<0?'по корме':'по носу';
      P.step('4. ЛОД пересекает ДП цели (линию КК): М пересекает курс К '+R.side4+'; t4 = '+fx(t4,1)+' мин, Т4 = '+G.hm(p4.T)+', П4 = '+fc(p4.P)+', Д4 = '+fx(p4.D,1)+' кбт.');P.seg(V(d.KK,-1.2*d.D0),V(d.KK,1.2*d.D0),'ДП К','thin');put(t4,'М4′');}
    else P.step('4. М не пересечёт курс К.');
    var t5=G.lineT(o.m0,o.vr,V(d.KM,1));
    if(t5!=null&&t5>=0){var p5=o.pos(t5);R.T5=p5.T;R.P5=p5.P;R.D5=p5.D;R.side5=dot(p5.r,V(d.KM,1))<0?'по носу':'по корме';
      P.step('5. ЛОД пересекает линию курса М через К0: К пересекает курс М '+R.side5+'; t5 = '+fx(t5,1)+' мин, Т5 = '+G.hm(p5.T)+', П5 = '+fc(p5.P)+', Д5 = '+fx(p5.D,1)+' кбт.');P.seg(V(d.KM,-1.2*d.D0),V(d.KM,1.2*d.D0),'линия КМ','thin');put(t5,'М5′');}
    else P.step('5. К не пересечёт курс М.');
    var tk=G.cpaT(o.m0,o.vr),pk=o.pos(tk);R.TKR=pk.T;R.PKR=pk.P;R.DKR=pk.D;
    P.step('6. Перпендикуляр из К0 на ЛОД: tКР = −(r0·Vρ)/Vρ² = '+fx(tk,1)+' мин, ТКР = '+G.hm(pk.T,1)+', ПКР = '+fc(pk.P)+', ДКР = '+fx(pk.D,1)+' кбт.');P.seg([0,0],pk.r,'ДКР','dkr');put(tk,'М6′');
    var t7=G.lineT(o.m0,o.vr,V(d.KK+90,1));
    if(t7!=null&&t7>=0){var p7=o.pos(t7);R.TTR=p7.T;R.PTR=n360(ang(p7.r));R.DTR=p7.D;R.side7=n180(R.PTR-d.KK)>0?'правого борта':'левого борта';
      P.step('7. ЛОД пересекает траверзную линию К (КК ± 90°): М на траверзе '+R.side7+' цели; t7 = '+fx(t7,1)+' мин, ТТР = '+G.hm(p7.T)+', ПТР.К = '+fc(R.PTR)+', ДТР = '+fx(p7.D,1)+' кбт.');P.seg(V(d.KK+90,-1.2*d.D0),V(d.KK+90,1.2*d.D0),'траверз','thin');put(t7,'М7′');}
    var t8=G.lineT(o.m0,o.vr,V(d.P6+180,1),true);
    if(t8!=null&&t8>=0){var p8=o.pos(t8);R.QM8=n180(d.P6-d.KM);R.QK8=n180(d.P6+180-d.KK);R.D8=p8.D;R.T8=p8.T;
      P.step('8. На пеленге П = '+fc(d.P6)+': КУМ = П − КМ = '+fq(R.QM8)+', КУК = (П ± 180°) − КК = '+fq(R.QK8)+'; Д = '+fx(p8.D,1)+' кбт, Т = '+G.hm(p8.T)+'.');put(t8,'М8′');}
    return {R:R,plot:P};
  }});
/* ---------- гл. 2: ОЭМ ---------- */
function oem(K,V0,Pfrom,D){/* для корабля с курсом K, скоростью V0 (уз): q — курсовой угол на «другой» объект по пеленгу Pfrom */
  var q=n180(Pfrom-K),v=kb(V0);return {q:q,VIR:-v*Math.cos(q*G.D2R),BP:v*Math.sin(q*G.D2R)};}
task({id:'2.1',ch:2,title:'ОЭМ одностороннего маневрирования: ВИР, БП, ВИП',page:'40–44',center:'M',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['P0','ПМ0 (с М на объект)','c'],['D0','Д0','d'],['t','t','t']],
  ex:{KM:50,VM:12,P0:90,D0:70,t:3},
  out:[['qM','qМ','q'],['VIR','ВИР','w'],['BP','БП','w'],['VIP','ВИП','r'],['P1','П1','c'],['D1','Д1','d']],
  book:{qM:40,VIR:-1.5,BP:1.3,VIP:1.1,P1:93.3,D1:65},
  solve:function(d){var P=new Plot('M'),R={},o=oem(d.KM,d.VM,d.P0,d.D0);R.qM=o.q;R.VIR=o.VIR;R.BP=o.BP;R.VIP=57.3*o.BP/d.D0;
    var k0=V(d.P0,d.D0),k1=sub(k0,mul(V(d.KM,kb(d.VM)),d.t));R.P1=ang(k1);R.D1=len(k1);R.P1a=d.P0+R.VIP*d.t;R.D1a=d.D0+R.VIR*d.t;
    P.step('qМ = П0 − КМ = '+fq(o.q)+'.');P.pt([0,0],'М0','m');P.pt(k0,'К','k');P.vec(null,V(d.KM,kb(d.VM)),'VМ','m');
    P.step('(2.1) ВИР = −(VМ : 6)·cos qМ = '+fx(o.VIR,2)+' кбт/мин (сближение при qМ < 90°); (2.2) БП = (VМ : 6)·sin qМ = '+fx(o.BP,2)+' кбт/мин.');
    P.vec(null,V(d.P0,-o.VIR),'ВИР','r');P.vec(V(d.P0,-o.VIR),V(d.P0+90,-o.BP),'БП','r');
    P.step('(2.3) ВИП = 57,3·БП : Д0 = '+fx(R.VIP,2)+' °/мин. (2.4) П1 ≅ П0 + ВИП·t = '+fc(R.P1a)+'; (2.5) Д1 ≅ Д0 + ВИР·t = '+fx(R.D1a,1)+' кбт.');
    P.step('Точно (векторно): П1 = '+fc(R.P1)+', Д1 = '+fx(R.D1,1)+' кбт.');P.seg(k0,k1,'ЛОД','lod');P.pt(k1,'К1′','k');
    return {R:R,plot:P};}});
task({id:'2.2',ch:2,title:'ОЭМ двустороннего маневрирования: ОВИР, ОБП, ОВИП; предвычисление позиции',page:'44–48, 50–52',center:'M',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['T0','Т0','T'],['P0','ПМ0','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v'],['T1','Т1','T'],['dP','изменение пеленга ΔП','n']],
  ex:{KM:67,VM:12,T0:855,P0:32,D0:95,KK:167,VK:18,T1:865,dP:15},
  out:[['qM','qМ','q'],['qK','qК','q'],['VIRM','ВИРМ','w'],['BPM','БПМ','w'],['VIRK','ВИРК','w'],['BPK','БПК','w'],['OVIR','ОВИР','w'],['OBP','ОБП','w'],['OVIP','ОВИП','r'],
       ['P1','П на Т1','c'],['D1','Д на Т1','d'],['tdP','t (ΔП)','t'],['DdP','Д (ΔП)','d']],
  book:{qM:-35,qK:45,VIRM:-1.6,BPM:-1.15,VIRK:-2.1,BPK:2.1,OVIR:-3.7,OBP:0.95,OVIP:0.6,P1:38,D1:58,tdP:25,DdP:25},
  solve:function(d){var P=new Plot('M'),R={},m=oem(d.KM,d.VM,d.P0),k=oem(d.KK,d.VK,d.P0+180);
    R.qM=m.q;R.qK=k.q;R.VIRM=m.VIR;R.BPM=m.BP;R.VIRK=k.VIR;R.BPK=k.BP;R.OVIR=m.VIR+k.VIR;R.OBP=m.BP+k.BP;R.OVIP=57.3*R.OBP/d.D0;
    var k0=V(d.P0,d.D0),vr=sub(V(d.KK,kb(d.VK)),V(d.KM,kb(d.VM))),t=d.T1-d.T0,k1=add(k0,mul(vr,t));R.P1=ang(k1);R.D1=len(k1);
    P.step('qМ = ПМ0 − КМ = '+fq(m.q)+'; qК = (ПМ0 ± 180°) − КК = '+fq(k.q)+'.');P.pt([0,0],'М0','m');P.pt(k0,'К0','k');
    P.step('(2.1), (2.2): ВИРМ = '+fx(m.VIR,2)+', БПМ = '+fx(m.BP,2)+'; ВИРК = '+fx(k.VIR,2)+', БПК = '+fx(k.BP,2)+' кбт/мин.');
    P.step('(2.6) ОВИР = ВИРМ + ВИРК = '+fx(R.OVIR,2)+'; (2.7) ОБП = БПМ + БПК = '+fx(R.OBP,2)+' кбт/мин; (2.8) ОВИП = 57,3·ОБП : Д0 = '+fx(R.OVIP,2)+' °/мин.');
    P.vec(null,V(d.KM,kb(d.VM)),'VМ','m');P.vec(null,V(d.KK,kb(d.VK)),'VК','k');P.vec(V(d.KM,kb(d.VM)),vr,'Vρ','r');
    P.step('Приближённо (2.9), (2.10): П ≅ '+fc(d.P0+R.OVIP*t)+', Д ≅ '+fx(d.D0+R.OVIR*t,1)+' кбт. Точно (относительное движение, стр. 50–52): П = '+fc(R.P1)+', Д = '+fx(R.D1,1)+' кбт на '+G.hm(d.T1)+'.');
    P.seg(k0,add(k0,mul(vr,Math.max(60,t*3))),'ЛОД','lod');P.pt(k1,'К1′ '+G.hmB(d.T1),'k');
    /* время изменения пеленга на ΔП (точно) */
    var sg=R.OBP>=0?1:-1,tdP=G.lineT(k0,vr,V(d.P0+sg*d.dP,1),true);if(tdP!=null&&tdP>0){R.tdP=tdP;R.DdP=len(add(k0,mul(vr,tdP)));R.TdP=d.T0+tdP;
      P.step('Пеленг изменится на '+fx(d.dP,1)+'° (до '+fc(d.P0+sg*d.dP)+'): приближённо t ≅ ΔП : ОВИП = '+fx(d.dP/Math.abs(R.OVIP),1)+' мин; точно t = '+fx(tdP,1)+' мин ('+G.hm(R.TdP)+'), Д = '+fx(R.DdP,1)+' кбт.');
      P.pt(add(k0,mul(vr,tdP)),'К2′','k');}
    return {R:R,plot:P};}});
task({id:'2.3',ch:2,title:'Сближение торпеды с целью вплотную',page:'48–50',center:'M',
  inp:[['P0','ПМ0','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v'],['VT','VТ (скорость торпеды)','v']],
  ex:{P0:341,D0:22,KK:80,VK:15,VT:44},
  out:[['qK','qК','q'],['BPK','БПК','w'],['qM','qМ (торпеды)','q'],['KSBL','КСБЛ','c'],['VIRM','ВИРМ (торпеды)','w'],['VIRK','ВИРК','w'],['OVIR','ОВИР','w'],['t','t','t'],['beta','угол встречи','n']],
  book:{qK:81,BPK:2.45,qM:-19.5,KSBL:0.5,VIRM:-6.9,VIRK:-0.4,OVIR:-7.3,t:3,beta:100.5},
  bookNote:'В учебнике (стр. 50) значения ВИРМ = −0,4 и ВИРК = −6,9 переставлены местами: −0,4 кбт/мин — это ВИР цели, −6,9 — ВИР торпеды.',
  solve:function(d){var P=new Plot('M'),R={},k=oem(d.KK,d.VK,d.P0+180);R.qK=k.q;R.BPK=k.BP;
    var s=d.VK*Math.sin(k.q*G.D2R)/d.VT;if(Math.abs(s)>1)return {err:'Торпеда не догонит цель: VК·sin qК > VТ.'};
    R.qM=-Math.asin(s)/G.D2R;R.KSBL=n360(d.P0-R.qM);var m=oem(R.KSBL,d.VT,d.P0);R.VIRM=m.VIR;R.VIRK=k.VIR;R.OVIR=m.VIR+k.VIR;R.t=d.D0/-R.OVIR;
    R.beta=Math.abs(k.q)+Math.abs(R.qM);
    P.step('qК = (ПМ0 ± 180°) − КК = '+fq(k.q)+'; БПК = (VК : 6)·sin qК = '+fx(k.BP,2)+' кбт/мин.');P.pt([0,0],'М0','m');P.pt(V(d.P0,d.D0),'К0','k');P.vec(null,V(d.KK,kb(d.VK)),'VК','k');
    P.step('Вплотную: БПМ = −БПК; (2.12) qМ = arcsin(VК·sin qК : VТ) = '+fq(R.qM)+'; КСБЛ = ПМ0 − qМ = '+fc(R.KSBL)+'.');P.vec(null,V(R.KSBL,kb(d.VT)),'VТ','m');
    P.step('ВИРМ = '+fx(m.VIR,2)+', ВИРК = '+fx(k.VIR,2)+'; ОВИР = '+fx(R.OVIR,2)+' кбт/мин; t = Д0 : |ОВИР| = '+fx(R.t,1)+' мин; угол встречи = qК + qМ = '+fx(R.beta,1)+'°.');
    P.seg([0,0],V(d.P0,d.D0),'ЛОД','lod');
    return {R:R,plot:P};}});
root.MPPlot=Plot;root.MPkb=kb;root.MPpredict=predict;root.MPoem=oem;
if(typeof module!=='undefined'&&module.exports)module.exports={T:T,Plot:Plot};
})(typeof window!=='undefined'?window:global);
