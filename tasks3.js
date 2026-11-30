/* Задачи гл. 5–6: занятие и изменение позиции, учёт циркуляции. В центре — объект маневра К; r — место М относительно К. */
(function(root){
'use strict';
var G=root.MPG,Plot=root.MPPlot,kb=root.MPkb,T=root.MPT;
var V=G.V,add=G.add,sub=G.sub,mul=G.mul,len=G.len,ang=G.ang,dot=G.dot,cross=G.cross,unit=G.unit,n360=G.n360,n180=G.n180,fx=G.fx,fc=G.fc,fq=G.fq;
function task(o){T.push(o);return o;}
function bySpeed(vK,S,VM){var q=G.alongToSpeed(vK,unit(S),kb(VM));if(!q||q.l<=1e-9)return null;return {vM:q.v,KM:ang(q.v),Vr:q.l,t:len(S)/q.l};}
function byTime(vK,S,t){var vM=add(vK,mul(S,1/t));return {vM:vM,KM:ang(vM),VM:len(vM)*6,Vr:len(S)/t,t:t};}
function byCourse(vK,S,KM){var x=G.solve2(V(KM,1),mul(unit(S),-1),vK);if(!x||x[0]<=0||x[1]<=0)return null;return {vM:V(KM,x[0]),VM:x[0]*6,Vr:x[1],t:len(S)/x[1]};}
function fastest(vK,m0,VM,DZ,away){/* |m0 − vK t| ∓ VМ t = ДЗ */ var v=kb(VM),lo=0,hi=1,f=function(t){var c=sub(m0,mul(vK,t));return away?len(c)+v*t-DZ:len(c)-v*t-DZ;};
  if(away?f(0)>=0:f(0)<=0)return {t:0};var k=0;while((away?f(hi)<0:f(hi)>0)&&k++<60)hi*=2;if(k>=60)return null;
  for(var i=0;i<80;i++){var m=(lo+hi)/2;if((away?f(m)<0:f(m)>0))lo=m;else hi=m;}var t=(lo+hi)/2,c=sub(m0,mul(vK,t)),u=away?unit(c):mul(unit(c),-1),vM=mul(u,v);
  return {t:t,vM:vM,KM:ang(vM),Vr:len(sub(vM,vK)),S:len(sub(vM,vK))*t,c:c};}
function draw(P,m0,m1,vK,vM,lab0,lab1){P.pt([0,0],'К0','k');P.pt(m0,lab0||'М0','m');if(m1)P.pt(m1,lab1||'М1′','m');
  var vr=sub(vM,vK);P.vec(null,vK,'VК','k');P.vec(null,vM,'VМ','m');P.vec(vK,vr,'Vρ','r');return vr;}
function predictUPR(d){/* с упреждением: до Т1 прежним курсом и скоростью */ var vM=V(d.KM,kb(d.VM)),vK=V(d.KK,kb(d.VK)),m0=V(d.P0+180,d.D0),t=d.T1-d.T0;return {m0:m0,m1:add(m0,mul(sub(vM,vK),t)),vM:vM,vK:vK,t:t};}
/* ---------- 5.2 занятие позиции ---------- */
var occOut=[['KM','КМ','c'],['tM','tМ','t'],['VMo','VМ (при заданном tМ или КМ)','v'],['Vr','Vρ','w'],['S','Sρ','d'],['PK0','ПК0 (с К на М)','c'],['PK1','ПК1','c'],['PM0','ПМ0к (с М на К)','c'],['PM1','ПМ1к','c'],['Tend','Т окончания','T']];
function occTask(id,title,page,kind,inpX,exs){
  var base=[['KK','КК','c'],['VK','VК','v'],['Q0','КУК0 (М от К)','q'],['D0','Д0','d'],['Q1','КУК1 (новая позиция)','q'],['D1','Д1','d']];
  task({id:id,ch:5,title:title,page:page,center:'K',inp:base.concat(inpX),exs:exs,out:occOut,
    solve:function(d){var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),pk0=n360(d.KK+d.Q0),pk1=n360(d.KK+d.Q1),m0=V(pk0,d.D0),m1=V(pk1,d.D1),S=sub(m1,m0),s;
      R.PK0=pk0;R.PK1=pk1;R.PM0=n360(pk0+180);R.PM1=n360(pk1+180);R.S=len(S);
      P.step('В центре — К. ПК0 = КК + КУК0 = '+fc(pk0)+' (ПМ0к = '+fc(R.PM0)+'), Д0 = '+fx(d.D0,1)+' кбт — точка М0; ПК1 = КК + КУК1 = '+fc(pk1)+' (ПМ1к = '+fc(R.PM1)+'), Д1 = '+fx(d.D1,1)+' кбт — М1′. Соединяем: Sρ = М0М1′ = '+fx(R.S,1)+' кбт, Кρ = '+fc(ang(S))+'.');
      P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,'М1′','m');P.seg(m0,m1,'ЛОД','lod');
      if(kind==='V'){s=bySpeed(vK,S,d.VM);if(!s)return {err:'Позицию с такой скоростью не занять: окружность VМ не пересекает ЛОД, проведённую из конца VК (позиция вне СДП).'};R.VMo=d.VM;
        P.step('Из конца VК проводим ЛОД до окружности VМ = '+fx(kb(d.VM),2)+' кбт/мин: КМ = '+fc(s.KM)+', Vρ = '+fx(s.Vr,2)+' кбт/мин; tМ = Sρ : Vρ = '+fx(s.t,1)+' мин. Контроль: VМ = VК + Vρ, Vρ ∥ Sρ.');}
      else if(kind==='t'){s=byTime(vK,S,d.tM);R.VMo=s.VM;P.step('Vρ = Sρ : tМ = '+fx(s.Vr,2)+' кбт/мин; из конца VК откладываем Vρ параллельно ЛОД: VМ = VК + Vρ: КМ = '+fc(s.KM)+', VМ = '+fx(s.VM,1)+' уз.');}
      else {s=byCourse(vK,S,d.KMg);if(!s)return {err:'Заданным курсом позицию не занять.'};s.KM=d.KMg;R.VMo=s.VM;P.step('Из конца VК проводим ЛОД до пересечения с линией курса КМ = '+fc(d.KMg)+': VМ = '+fx(s.VM,1)+' уз, Vρ = '+fx(s.Vr,2)+' кбт/мин; tМ = Sρ : Vρ = '+fx(s.t,1)+' мин.');}
      R.KM=s.KM;R.tM=s.t;R.Vr=s.Vr;draw(P,m0,null,vK,s.vM);
      return {R:R,plot:P};}});}
occTask('5.2.1','Занятие позиции заданной скоростью VМ','137–140','V',[['VM','VМ','v']],
  [{d:{KK:20,VK:18,Q0:-93,D0:80,Q1:125,D1:50,VM:30},book:{KM:85,tM:27,PM0:107,PM1:325}}]);
occTask('5.2.2','Занятие позиции в заданное время tМ','144–147','t',[['tM','tМ','t']],
  [{d:{KK:60,VK:18,Q0:20,D0:60,Q1:120,D1:80,tM:20},book:{KM:186,VMo:18,PK0:80,PK1:180}}]);
occTask('5.2.3','Занятие позиции заданным курсом КМ','150–153','K',[['KMg','КМ (заданный)','c']],
  [{d:{KK:10,VK:12,Q0:120,D0:60,Q1:-120,D1:75,KMg:300},book:{tM:25,VMo:30,PM1:70}}]);
task({id:'5.2.4',ch:5,title:'Занятие позиции с учётом времени решения задачи (упреждение)',page:'141–144, 148–149',center:'K',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['T0','Т0','T'],['P0','ПМ0','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v'],['Q1','КУК1','q'],['D1','Д1','d'],['T1','Т1 (начало манёвра)','T'],
       ['how','Задано','sel',[['V','скорость VМ1'],['T','время прихода Т2']]],['VM1','VМ1','v'],['T2','Т2','T']],
  exs:[{d:{KM:30,VM:18,T0:803,P0:319,D0:133,KK:120,VK:21,Q1:137,D1:70,T1:813,how:'V',VM1:30,T2:830},book:{KM1:277,tM:17,Tend:830,PK1:257}},
       {d:{KM:90,VM:24,T0:617,P0:45,D0:136,KK:240,VK:12,Q1:-103,D1:26,T1:627,how:'T',VM1:24,T2:646},book:{KM1:26,VMo:17.4,Vr0:5.8,S0:58}}],
  out:[['Vr0','Vρ до Т1','w'],['S0','Sρ за время решения','d'],['KM1','КМ1','c'],['VMo','VМ1','v'],['tM','tМ','t'],['Tend','Т окончания','T'],['PK1','ПК1','c']],
  bookNote:'Во втором примере новая позиция задана в учебнике пеленгом ПК1 = 137,0° (КУК1 = 137 − 240 = 103,0° л. б.).',
  solve:function(d){var P=new Plot('K'),R={},u=predictUPR(d),pk1=n360(d.KK+d.Q1),m2=V(pk1,d.D1),S=sub(m2,u.m1),s;R.PK1=pk1;R.Vr0=len(sub(u.vM,u.vK));R.S0=R.Vr0*u.t;
    P.step('Время решения '+fx(u.t,0)+' мин: до Т1 = '+G.hm(d.T1)+' корабль идёт прежним курсом; Vρ = '+fx(R.Vr0,2)+' кбт/мин, Sρ = '+fx(R.S0,1)+' кбт — упреждённая точка М1.');
    P.pt([0,0],'К0','k');P.pt(u.m0,'М0 '+G.hmB(d.T0),'m');P.pt(u.m1,'М1 '+G.hmB(d.T1),'m');P.seg(u.m0,u.m1,'ЛОД','lod');P.vec(null,u.vM,'VМ','m');P.vec(null,u.vK,'VК','k');
    P.step('Новая позиция М2′: ПК1 = '+fc(pk1)+', Д1 = '+fx(d.D1,1)+' кбт. Sρ1 = М1М2′ = '+fx(len(S),1)+' кбт.');P.pt(m2,'М2′','m');P.seg(u.m1,m2,'ЛОД1','lod2');
    if(d.how==='T'){s=byTime(u.vK,S,d.T2-d.T1);R.VMo=s.VM;P.step('tМ = Т2 − Т1 = '+fx(s.t,0)+' мин; Vρ1 = '+fx(s.Vr,2)+' кбт/мин; VМ1 = VК + Vρ1: КМ1 = '+fc(s.KM)+', VМ1 = '+fx(s.VM,1)+' уз.');}
    else{s=bySpeed(u.vK,S,d.VM1);if(!s)return {err:'Позицию с такой скоростью не занять.'};R.VMo=d.VM1;P.step('Из конца VК — ЛОД1 до окружности VМ1 = '+fx(kb(d.VM1),2)+' кбт/мин: КМ1 = '+fc(s.KM)+', Vρ1 = '+fx(s.Vr,2)+' кбт/мин; tМ = '+fx(s.t,1)+' мин.');}
    R.KM1=s.KM;R.tM=s.t;R.Tend=d.T1+s.t;P.vec(null,s.vM,'VМ1','m2');P.vec(u.vK,sub(s.vM,u.vK),'Vρ1','r');
    P.step('Окончание манёвра Т = Т1 + tМ = '+G.hm(R.Tend,1)+'.');
    return {R:R,plot:P};}});
/* ---------- 5.3 постоянство пеленга ---------- */
task({id:'5.3',ch:5,title:'Изменение дистанции при постоянстве пеленга: сближение на ДЗ, вплотную, удаление',page:'154–166',center:'K',
  inp:[['KK','КК','c'],['VK','VК','v'],['Q0','КУК0','q'],['D0','Д0','d'],['DZ','ДЗ (0 — вплотную)','d',{zero:1}],['VM','VМ','v']],
  exs:[{d:{KK:90,VK:18,Q0:-70,D0:70,DZ:20,VM:30},book:{KM1:165,tM:10}},{d:{KK:90,VK:18,Q0:-70,D0:70,DZ:0,VM:30},book:{KM1:165,tM:14,Vr:5.1}},{d:{KK:90,VK:18,Q0:-100,D0:20,DZ:80,VM:24},book:{KM1:40,tM:19}}],
  out:[['KM1','КМ1','c'],['Vr','Vρ','w'],['S','Sρ','d'],['tM','tМ','t'],['PK','ПК (постоянный)','c']],
  solve:function(d){var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),pk=n360(d.KK+d.Q0),m0=V(pk,d.D0),away=d.DZ>d.D0,u=away?unit(m0):mul(unit(m0),-1),S=Math.abs(d.D0-d.DZ),q=G.alongToSpeed(vK,u,kb(d.VM));
    if(!q||q.l<=0)return {err:'С такой скоростью удержать пеленг нельзя.'};R.KM1=ang(q.v);R.Vr=q.l;R.S=S;R.tM=S/q.l;R.PK=pk;
    var m1=mul(unit(m0),d.DZ);P.step('ПК0 = КК + КУК0 = '+fc(pk)+'; М0 на Д0 = '+fx(d.D0,1)+' кбт. При постоянстве пеленга ЛОД идёт по пеленгу '+(away?'от К':'на К')+'; Sρ = |Д0 − ДЗ| = '+fx(S,1)+' кбт.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,d.DZ>0?'М1′':'К0 = М1′','m');P.seg(m0,m1,'ЛОД','lod');if(d.DZ>0)P.circ([0,0],d.DZ,'ДЗ','thin');
    P.step('Из конца VК параллельно ЛОД до окружности VМ = '+fx(kb(d.VM),2)+' кбт/мин: КМ1 = '+fc(R.KM1)+', Vρ = '+fx(q.l,2)+' кбт/мин; tМ = Sρ : Vρ = '+fx(R.tM,1)+' мин. Контроль: Vρ ∥ ЛОД.');
    draw(P,m0,null,vK,q.v);return {R:R,plot:P};}});
/* ---------- 5.4 в кратчайший срок ---------- */
task({id:'5.4',ch:5,title:'Сближение / удаление на ДЗ в кратчайший срок',page:'166–179',center:'K',
  inp:[['KM','КМ (до манёвра)','c'],['VM','VМ (до манёвра)','v',{zero:1}],['T0','Т0','T'],['P0','ПМ0 (с М на К)','c'],['D0','Д0','d'],['KK','КК','c'],['VK','VК','v'],['DZ','ДЗ','d'],['T1','Т1 (начало манёвра)','T'],['VM1','VМ1 при манёвре','v']],
  exs:[{d:{KM:0,VM:0,T0:0,P0:n360(90-60+180),D0:100,KK:90,VK:18,DZ:60,T1:0,VM1:18},book:{KM1:193,tM:10}},
       {d:{KM:180,VM:21,T0:1020,P0:290,D0:100,KK:90,VK:18,DZ:40,T1:1030,VM1:15},book:{KM1:342,tM:13,Tend:1043,X:48}},
       {d:{KM:0,VM:0,T0:0,P0:90,D0:37,KK:220,VK:18,DZ:80,T1:0,VM1:24},book:{KM1:335,tM:12}},
       {d:{KM:0,VM:18,T0:840,P0:30,D0:50,KK:270,VK:18,DZ:100,T1:845,VM1:30},book:{KM1:137,tM:12,Tend:857,X:60}}],
  bookNote:'В примере 1 позиция дана курсовым углом: КУК0 = 60,0° л. б. → ПК0 = 30,0°, ПМ0 = 210,0°.',
  out:[['KM1','КМ1','c'],['tM','tМ','t'],['Tend','Т окончания','T'],['Vr','Vρ','w'],['S','Sρ','d'],['X','Х = ДЗ·VК : VМ1','d']],
  solve:function(d){var P=new Plot('K'),R={},u=predictUPR(d),away=d.DZ>len(u.m1),f=fastest(u.vK,u.m1,d.VM1,d.DZ,away);
    if(!f)return {err:'Задача не решается при этих данных.'};if(f.t===0)return {err:'Дистанция уже '+(away?'больше':'меньше')+' ДЗ.'};
    R.KM1=f.KM;R.tM=f.t;R.Tend=d.T1+f.t;R.Vr=f.Vr;R.S=f.S;R.X=d.DZ*d.VK/d.VM1;
    P.pt([0,0],'К0','k');P.pt(u.m0,'М0','m');
    if(u.t>0){P.step('До Т1 = '+G.hm(d.T1)+' — прежним курсом: упреждённая точка М1 (Sρ = '+fx(len(sub(u.m1,u.m0)),1)+' кбт).');P.pt(u.m1,'М1','m');P.seg(u.m0,u.m1,'ЛОД','lod');P.vec(null,u.vM,'VМ','m');}
    var F=V(d.KK,away?-R.X:R.X);
    P.step('Фиктивная точка Ф: Х = ДЗ·VК : VМ1 = '+fx(R.X,1)+' кбт '+(away?'против курса':'по курсу')+' цели. ЛОД1 — через Ф и М1 (направление Vρ). Окружность ДЗ = '+fx(d.DZ,1)+' кбт.');
    P.pt(F,'Ф','k');P.circ([0,0],d.DZ,'ДЗ','thin');var m2=add(u.m1,mul(sub(f.vM,u.vK),f.t));P.seg(u.m1,m2,'ЛОД1','lod2');P.pt(m2,'М2′','m');
    P.step('Точно: КМ1 = '+fc(f.KM)+' — '+(away?'от':'на')+' место цели на момент окончания; Vρ1 = '+fx(f.Vr,2)+' кбт/мин, Sρ1 = '+fx(f.S,1)+' кбт, tМ = '+fx(f.t,1)+' мин, окончание '+G.hm(R.Tend,1)+'. Контроль: в конце манёвра КУ на К = '+(away?'180°':'0°')+'.');
    P.vec(null,u.vK,'VК','k');P.vec(null,f.vM,'VМ1','m2');P.vec(u.vK,sub(f.vM,u.vK),'Vρ1','r');
    return {R:R,plot:P};}});
/* ---------- 5.5 изменение пеленга в кратчайший срок ---------- */
task({id:'5.5',ch:5,title:'Изменение пеленга в кратчайший срок',page:'179–181',center:'K',gen:1,bookNote:'Числового примера в учебнике нет — пример составлен программой.',
  inp:[['KK','КК','c'],['VK','VК','v'],['PK0','ПК0 (с К на М)','c'],['D0','Д0','d'],['PZ','ПЗАД (с К на М)','c'],['VM1','VМ1 (> VК)','v']],
  exs:[{d:{KK:0,VK:12,PK0:120,D0:50,PZ:60,VM1:24}}],
  out:[['KM1','КМ1','c'],['tM','tМ','t'],['S','Sρ','d'],['D1','Д на ПЗАД','d']],
  solve:function(d){var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),u=V(d.PZ,1),v=kb(d.VM1),best=null;
    var nn=[-u[1],u[0]];[1,-1].forEach(function(sg){var t=cross(m0,u)/(cross(vK,u)-sg*v);if(!(t>0))return;var vM=mul(nn,-sg*v),p=add(m0,mul(sub(vM,vK),t));
      if(dot(p,u)>0&&(!best||t<best.t))best={t:t,vM:vM,p:p};});
    if(!best)return {err:'Заданный пеленг в кратчайший срок не занять (нужно VМ1 > VК и пеленг по эту сторону).'};
    R.KM1=ang(best.vM);R.tM=best.t;R.S=len(sub(best.p,m0));R.D1=len(best.p);
    P.step('ПК0 = '+fc(d.PK0)+', Д0 = '+fx(d.D0,1)+' кбт — М0; из К0 проводим ПЗАД = '+fc(d.PZ)+'.');P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.ray([0,0],d.PZ,Math.max(d.D0,R.D1)*1.3,'ПЗАД','thin');
    P.step('Курс М — перпендикулярно ПЗАД: КМ1 = '+fc(R.KM1)+'. Треугольник скоростей: Vρ = VМ1 − VК = '+fx(len(sub(best.vM,vK)),2)+' кбт/мин; из М0 ЛОД ∥ Vρ до ПЗАД: S = '+fx(R.S,1)+' кбт, tМ = S : Vρ = '+fx(R.tM,1)+' мин, Д = '+fx(R.D1,1)+' кбт. Контроль: КМ перпендикулярен ПЗАД.'.replace('перпендикулярно','перпендикулярен'));
    P.seg(m0,best.p,'ЛОД','lod');P.pt(best.p,'М1′','m');draw(P,m0,null,vK,best.vM);return {R:R,plot:P};}});
/* ---------- 5.6 сохранение позиции при повороте флагмана ---------- */
task({id:'5.6',ch:5,title:'Сохранение позиции при изменении курса флагманом',page:'181–185',center:'K',
  inp:[['KK1','КК1','c'],['VK','VК','v'],['Q0','КУК0','q'],['D0','Д0','d'],['KK2','КК2 (новый курс флагмана)','c'],['VM1','VМ1','v']],
  exs:[{d:{KK1:0,VK:18,Q0:160,D0:80,KK2:260,VM1:30},book:{PK2:60,KM1:349,tM:21}}],
  out:[['PK0','ПК0','c'],['PK2','ПК2 = КК2 + КУК0','c'],['KM1','КМ1','c'],['tM','tМ1','t'],['S','Sρ','d']],
  solve:function(d){var P=new Plot('K'),R={},pk0=n360(d.KK1+d.Q0),pk2=n360(d.KK2+d.Q0),m0=V(pk0,d.D0),m1=V(pk2,d.D0),vK=V(d.KK2,kb(d.VK)),S=sub(m1,m0),s=bySpeed(vK,S,d.VM1);
    if(!s)return {err:'С такой скоростью позицию не сохранить.'};R.PK0=pk0;R.PK2=pk2;R.KM1=s.KM;R.tM=s.t;R.S=len(S);
    P.step('Флагман ложится на КК2 = '+fc(d.KK2)+'. Позиция сохраняется по курсовому углу: ПК2 = КК2 + КУК0 = '+fc(pk2)+' (было ПК0 = '+fc(pk0)+'), Д = '+fx(d.D0,1)+' кбт.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,'М1′','m');P.seg(m0,m1,'ЛОД','lod');
    P.step('Занятие позиции скоростью VМ1 = '+fx(d.VM1,1)+' уз относительно К на новом курсе: КМ1 = '+fc(s.KM)+', Vρ = '+fx(s.Vr,2)+' кбт/мин, tМ1 = '+fx(s.t,1)+' мин; затем ложимся на КК2.');
    draw(P,m0,null,vK,s.vM);return {R:R,plot:P};}});
/* ---------- 5.7 контроль и корректура манёвра ---------- */
task({id:'5.7',ch:5,title:'Контроль и корректура манёвра занятия позиции',page:'185–195',center:'K',
  inp:[['KM','КМ','c'],['VM','VМ','v'],['T0','Т0','T'],['P0','ПМ0','c'],['D0','Д0','d'],['KK','КК1','c'],['VK','VК1','v'],['PK1','ПК (позиция)','c'],['D1','Д (позиция)','d'],['T1','Т1 (начало манёвра)','T'],['VM1','VМ1','v'],
       ['obs','Контрольные засечки: Т (мин суток), П, Д','obsT'],['T2','Т2 (корректура)','T']],
  exs:[{d:{KM:0,VM:18,T0:1158,P0:65,D0:110,KK:250,VK:12,PK1:45,D1:90,T1:1163,VM1:24,obs:[[1166,78,85],[1169,88,71],[1172,98,59]],T2:1175},
        book:{KM1:53,tM1:30,Tend1:1193,KK2:208,VK2:13.2,KM2:90,tM2:21,Tend2:1196}}],
  out:[['KM1','КМ1','c'],['tM1','tМ1','t'],['Tend1','Т прихода (расчёт)','T'],['KK2','КК2 (уточнённый)','c'],['VK2','VК2','v'],['KM2','КМ2','c'],['tM2','tМ2','t'],['Tend2','Т прихода (после корректуры)','T']],
  bookNote:'В учебнике Т прихода после корректуры — 19:56, а tМ2 = 21 мин от Т2 = 19:35; на рис. 5.27 подписано Т2 = 19Ч41М.',
  solve:function(d){var P=new Plot('K'),R={},u=predictUPR(d),m2=V(d.PK1,d.D1),s=bySpeed(u.vK,sub(m2,u.m1),d.VM1);
    if(!s)return {err:'Позицию с такой скоростью не занять.'};R.KM1=s.KM;R.tM1=s.t;R.Tend1=d.T1+s.t;
    P.step('Упреждение до Т1 = '+G.hm(d.T1)+': М1. Позиция М2′: ПК = '+fc(d.PK1)+', Д = '+fx(d.D1,1)+' кбт. КМ1 = '+fc(s.KM)+', tМ1 = '+fx(s.t,1)+' мин, приход '+G.hm(R.Tend1,1)+'.');
    P.pt([0,0],'К0','k');P.pt(u.m0,'М0','m');P.pt(u.m1,'М1','m');P.pt(m2,'М2′','m');P.seg(u.m0,u.m1,'ЛОД','lod');P.seg(u.m1,m2,'ЛОД1','lod');draw(P,u.m0,null,u.vK,s.vM);
    /* засечки на курсе КМ1: места К относительно М → ЭДЦ */
    var e=root.MPedc({KM:s.KM,VM:d.VM1,obs:d.obs.map(function(o){return [o[0]-d.T1,o[1],o[2]];})},'lsq');R.KK2=e.KK;R.VK2=e.VK;
    P.step('Контрольные засечки ('+d.obs.map(function(o){return G.hm(o[0])+' '+fc(o[1])+'/'+fx(o[2],0);}).join('; ')+') показывают отклонение от ЛОД1. По ним на курсе КМ1: КК2 = '+fc(e.KK)+', VК2 = '+fx(e.VK,1)+' уз.');
    d.obs.forEach(function(o){P.pt(V(o[1]+180,o[2]),G.hmB(o[0]),'m');});
    var mT2=mul(add(e.r0,mul(e.vr,d.T2-d.T1)),-1),vK2=e.vK,s2=bySpeed(vK2,sub(m2,mT2),d.VM1);
    if(!s2)return {err:'После уточнения позицию не занять этой скоростью.'};R.KM2=s2.KM;R.tM2=s2.t;R.Tend2=d.T2+s2.t;
    P.step('На Т2 = '+G.hm(d.T2)+' (упреждённая точка на осредняющей ЛОД) — новая ЛОД2 в М2′; из конца VК2 до окружности VМ1: КМ2 = '+fc(s2.KM)+', tМ2 = '+fx(s2.t,1)+' мин, приход '+G.hm(R.Tend2,1)+'.');
    P.pt(mT2,'М '+G.hmB(d.T2),'m');P.seg(mT2,m2,'ЛОД2','lod2');P.vec(null,vK2,'VК2','k');P.vec(null,s2.vM,'VМ2','m2');
    return {R:R,plot:P};}});
/* ---------- гл. 6: учёт циркуляции ---------- */
function circ(V0,R0,a){/* перемещение по хорде за поворот на a°: длина, время */ var ar=Math.abs(a)*G.D2R;return {S:2*R0*Math.sin(ar/2),t:R0*ar/kb(V0)};}
task({id:'6',ch:6,title:'Учёт циркуляции при занятии позиции (SЦ, способы Загурьянова и Глазкова)',page:'196–202',center:'K',gen:1,bookNote:'Числовых примеров в учебнике нет — пример составлен программой.',
  inp:[['KK','КК (= КМ в строю)','c'],['VK','VК (= VМ)','v'],['P1','ПК0 (с К на М)','c'],['D0','Д0','d'],['P2','ПК1 новой позиции','c'],['D1','Д1','d'],['VM1','VМ1','v'],['RC','RЦ (радиус циркуляции)','d']],
  exs:[{d:{KK:0,VK:12,P1:90,D0:20,P2:300,D1:30,VM1:24,RC:3}}],
  out:[['KM1','КМ1 без учёта циркуляции','c'],['tM1','tМ1','t'],['a','α = КМ1 − КМ','n'],['KMs','КМср = КМ + α/2','c'],['SMC','SМЦ (хорда)','d'],['SKC','SКЦ = VК·tЦ','d'],['SC','SЦ','d'],['KM1c','КМ1Ц с учётом циркуляции','c'],['tM1c','tМ1Ц','t']],
  solve:function(d){var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.P1,d.D0),m1=V(d.P2,d.D1),s=bySpeed(vK,sub(m1,m0),d.VM1);if(!s)return {err:'Позицию не занять этой скоростью.'};
    R.KM1=s.KM;R.tM1=s.t;
    function leg(KM1){/* поворот с КК на КМ1, прямой участок, поворот обратно на КК; вернуть позицию в конце, как функцию прямого времени */
      var a1=n180(KM1-d.KK),c1=circ(d.VM1,d.RC,a1),c2=circ(d.VM1,d.RC,a1);
      var s1=V(d.KK+a1/2,c1.S),s3=V(KM1+(-a1)/2,c2.S);return {a1:a1,c1:c1,c2:c2,s1:s1,s3:s3};}
    function endPos(KM1,tl){var L=leg(KM1),tt=L.c1.t+tl+L.c2.t,abs=add(add(L.s1,V(KM1,kb(d.VM1)*tl)),L.s3);return {p:sub(add(m0,abs),mul(vK,tt)),t:tt,L:L};}
    var KM=s.KM,tl=Math.max(0,s.t-0.0),it;
    for(it=0;it<60;it++){var e=endPos(KM,tl),err=sub(m1,e.p),h=1e-4,e1=endPos(KM+h,tl),e2=endPos(KM,tl+h);
      var J=[[ (e1.p[0]-e.p[0])/h,(e2.p[0]-e.p[0])/h],[(e1.p[1]-e.p[1])/h,(e2.p[1]-e.p[1])/h]],x=G.solve2([J[0][0],J[1][0]],[J[0][1],J[1][1]],err);if(!x)break;KM+=x[0];tl+=x[1];if(Math.abs(x[0])<1e-9&&Math.abs(x[1])<1e-9)break;}
    var E=endPos(KM,tl),L0=leg(s.KM);R.a=L0.a1;R.KMs=n360(d.KK+L0.a1/2);R.SMC=L0.c1.S;R.SKC=kb(d.VK)*L0.c1.t;var SC=sub(L0.s1,mul(vK,L0.c1.t));R.SC=len(SC);
    R.KM1c=n360(KM);R.tM1c=E.t;
    P.step('Без учёта циркуляции: КМ1 = '+fc(s.KM)+', tМ1 = '+fx(s.t,1)+' мин.');P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(m1,'М1′','m');P.seg(m0,m1,'ЛОД','lod');draw(P,m0,null,vK,s.vM);
    P.step('Поворот на α = '+fx(L0.a1,1)+'°: SМЦ = 2RЦ·sin(α/2) = '+fx(R.SMC,2)+' кбт по КМср = '+fc(R.KMs)+'; tЦ = '+fx(L0.c1.t,2)+' мин; SКЦ = VК·tЦ = '+fx(R.SKC,2)+' кбт; SЦ = SМЦ − SКЦ = '+fx(R.SC,2)+' кбт по '+fc(ang(SC))+' (Загурьянов: дальнейшую прокладку ведём от конца SЦ).');
    P.seg(m0,add(m0,SC),'SЦ','m2');
    P.step('Глазков (последовательные приближения с учётом обоих поворотов): КМ1Ц = '+fc(KM)+', общее время tМ1Ц = '+fx(E.t,1)+' мин (поворот '+fx(E.L.c1.t,1)+' + прямо '+fx(tl,1)+' + поворот '+fx(E.L.c2.t,1)+').');
    return {R:R,plot:P};}});
root.MPocc={bySpeed:bySpeed,byTime:byTime,byCourse:byCourse,fastest:fastest};
})(typeof window!=='undefined'?window:global);
