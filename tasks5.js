/* Задачи гл. 9–12: ВПДЦ, повороты строя, разведка, слежение. */
(function(root){
'use strict';
var G=root.MPG,Plot=root.MPPlot,kb=root.MPkb,T=root.MPT,O=root.MPocc;
var V=G.V,add=G.add,sub=G.sub,mul=G.mul,len=G.len,ang=G.ang,dot=G.dot,cross=G.cross,unit=G.unit,n360=G.n360,n180=G.n180,fx=G.fx,fc=G.fc,fq=G.fq;
function task(o){T.push(o);return o;}
/* ---------- гл. 9: ВПДЦ ---------- */
function ll2xy(phi,lam,phi0,lam0){/* кбт относительно (φ0, λ0): 1′ широты = 10 кбт */ return [(lam-lam0)*60*10*Math.cos(phi0*G.D2R),(phi-phi0)*60*10];}
task({id:'9',ch:9,title:'Вероятные параметры движения цели (ВПДЦ) по донесениям',page:'242–251',center:'A',gen:1,
  bookNote:'Полного числового примера в учебнике нет (на стр. 247–248 только веса Р1 = 8, Р2 = 3, Р3 = 5) — пример составлен программой.',
  inp:[['rep','Донесения: Т (мин), φ (°), λ (°), М (кбт)','rep'],['VKt','VК по ТТХ (наибольшая)','v']],
  exs:[{d:{rep:[[0,43.0,132.0,6],[30,43.0833,132.0833,10],[60,43.1667,132.1667,8]],VKt:20}}],
  out:[['S12','S12 (первое и последнее)','d'],['KC','КЦ','c'],['VC','VЦ','v'],['MS','МΣ = √(М1² + М2²)','d'],['ok92','(9.2) S12 > 2,1·МΣ?','txt'],['okV','VЦ < VК по ТТХ?','txt'],['sK','σКЦ = arctg(0,7МΣ : S12)','n'],['sV','σVЦ = 0,7МΣ : (Т2 − Т1)','v'],['KCw','КЦ с весами Р = 1/М²','c'],['VCw','VЦ с весами','v']],
  solve:function(d){var P=new Plot('A'),R={},r=d.rep,p0=r[0],pts=r.map(function(x){return {t:x[0],p:ll2xy(x[1],x[2],p0[1],p0[2]),M:x[3]};}),a=pts[0],b=pts[pts.length-1],dt=b.t-a.t,S=sub(b.p,a.p);
    R.S12=len(S);R.KC=ang(S);R.VC=R.S12/dt*6;R.MS=Math.sqrt(a.M*a.M+b.M*b.M);R.ok92=R.S12>2.1*R.MS?'да':'нет';R.okV=R.VC<d.VKt?'да':'нет';
    R.sK=Math.atan(0.7*R.MS/R.S12)/G.D2R;R.sV=0.7*R.MS/dt*6;
    var W=0,tm=0,mx=0,my=0,den=0,vx=0,vy=0;pts.forEach(function(q){var w=1/(q.M*q.M);W+=w;tm+=w*q.t;mx+=w*q.p[0];my+=w*q.p[1];});tm/=W;mx/=W;my/=W;
    pts.forEach(function(q){var w=1/(q.M*q.M),e=q.t-tm;den+=w*e*e;vx+=w*e*(q.p[0]-mx);vy+=w*e*(q.p[1]-my);});var vw=[vx/den,vy/den];R.KCw=ang(vw);R.VCw=len(vw)*6;
    P.step('Места цели по донесениям переводим в прямоугольные координаты (1′ широты = 10 кбт, 1′ долготы = 10·cos φ кбт) и наносим с кругами радиальной погрешности М.');
    pts.forEach(function(q,i){P.pt(q.p,'Ц'+(i+1)+' '+fx(q.t,0)+'М','k');P.circ(q.p,q.M,'М'+(i+1),'thin');});
    P.step('S12 = '+fx(R.S12,1)+' кбт; (9.3) VЦ = S12 : (Т2 − Т1) = '+fx(R.VC,1)+' уз '+(R.okV==='да'?'< VК по ТТХ — правдоподобно':'≥ VК по ТТХ — неправдоподобно')+'; КЦ = '+fc(R.KC)+'.');P.seg(a.p,b.p,'S12','lod');
    P.step('(9.4) МΣ = '+fx(R.MS,1)+' кбт; (9.2) S12 '+(R.ok92==='да'?'>':'≤')+' 2,1·МΣ = '+fx(2.1*R.MS,1)+' кбт; (9.8) σКЦ = '+fx(R.sK,1)+'°; (9.9) σVЦ = '+fx(R.sV,1)+' уз.');
    P.step('Осреднение всех донесений с весами Р = 1/М² (точный способ): КЦ = '+fc(R.KCw)+', VЦ = '+fx(R.VCw,1)+' уз.');
    return {R:R,plot:P};}});
/* ---------- гл. 10: повороты строя ---------- */
task({id:'10',ch:10,title:'Повороты строя фронта: захождением и способом кратчайших расстояний',page:'252–262',center:'A',gen:1,
  bookNote:'Числовых примеров в учебнике нет — пример составлен программой. Циркуляция не учитывается.',
  inp:[['K1','К1','c'],['K2','К2','c'],['VP','VПХ','v'],['N','Число кораблей','n'],['Dd','Расстояние между кораблями Д','d']],
  exs:[{d:{K1:0,K2:40,VP:16,N:4,Dd:5}}],
  out:[['a','α = К2 − К1','n'],['VSX','VСХ = 3/4 VПХ','v'],['VMX','VМХ = 1/2 VПХ','v'],['VSPX','VСПХ = VПХ + 4','v'],['H','Ширина строя Н','d'],['tz','Захождение: время манёвра','t'],['tk','Кратчайших расстояний: время манёвра','t']],
  solve:function(d){var P=new Plot('A'),R={},a=n180(d.K2-d.K1),side=a>=0?1:-1,N=Math.max(2,Math.round(d.N)),vmx=d.VP/2,vsx=d.VP*0.75,vspx=d.VP+4;
    R.a=a;R.VSX=vsx;R.VMX=vmx;R.VSPX=vspx;R.H=(N-1)*d.Dd;var f=V(d.K1,1),e=V(d.K1-90*side,1),ah=Math.abs(a)/2*G.D2R,ts=[],speeds=[],tk=[];
    /* №1 — уравнитель на внутренней стороне поворота */
    P.step('α = '+fx(a,1)+'°. Уравнитель — корабль № 1 внутренней стороны поворота; ход: № 1 — VМХ, ближние — VСХ, внешние — VСПХ (рис. 10.2).');
    for(var i=0;i<N;i++){var y=i*d.Dd,s=y*Math.tan(ah),v=i===0?vmx:(i<N/2?vsx:vspx);speeds.push(v);ts.push(i===0?0:s/kb(v));P.pt(mul(e,y),'№'+(i+1),'m');P.seg(mul(e,y),add(mul(e,y),mul(f,s)),'','thin');}
    R.tz=Math.max.apply(null,ts);P.seg([0,0],V(d.K1-90*side+Math.abs(a)/2*side,R.H/Math.cos(ah)),'ЛП','lod');
    P.step('Линия поворота ЛП — от уравнителя под углом α/2 к линии строя. Корабль № i доходит до ЛП, пройдя SМi = Дi·tg(α/2): '+ts.map(function(t,i){return '№'+(i+1)+' — '+fx(t,1)+' мин ('+fx(speeds[i],0)+' уз)';}).join('; ')+'. Окончание манёвра — '+fx(R.tz,1)+' мин.');
    /* кратчайших расстояний: уравнитель ложится на К2 малым ходом, остальные — прямо в своё место строя на новом курсе (занятие позиции VСПХ) */
    var vG=V(d.K2,kb(vmx)),e2=V(d.K2-90*side,1),worst=0;
    for(var j=1;j<N;j++){var m0=mul(e,j*d.Dd),m1=mul(e2,j*d.Dd),s2=O.bySpeed(vG,sub(m1,m0),vspx);if(s2){tk.push([j+1,s2.KM,s2.t]);worst=Math.max(worst,s2.t);}}
    R.tk=worst;P.step('Кратчайших расстояний: уравнитель ложится на К2 и даёт VМХ; каждый корабль VСПХ идёт прямо в своё место строя (занятие позиции относительно уравнителя): '+tk.map(function(x){return '№'+x[0]+' — КМ '+fc(x[1])+', '+fx(x[2],1)+' мин';}).join('; ')+'.');
    for(var k=1;k<N;k++)P.pt(mul(e2,k*d.Dd),'№'+(k+1)+'′','k');
    P.step('Двумя полуповоротами, поисковым и двойным поисковым поворотом — по рис. 10.4–10.6; рекомендации: при α ≤ 20° время всех способов почти одинаково; 20° < α ≤ 85° — двойной поисковый; α > 85° — поисковый; захождение и два полуповорота — при α ≤ 60°.');
    return {R:R,plot:P};}});
/* ---------- гл. 11: разведка ---------- */
function intercept(p,t0,target0,vT,v){/* выйти из p (на t0) в точку target0 + vT·t; вернуть t прихода */ var w=sub(add(target0,mul(vT,t0)),p),a=dot(vT,vT)-v*v,b=2*dot(w,vT),c=dot(w,w);
  var tt;if(Math.abs(a)<1e-12)tt=-c/b;else{var D=b*b-4*a*c;if(D<0)return null;var r1=(-b-Math.sqrt(D))/(2*a),r2=(-b+Math.sqrt(D))/(2*a);tt=[r1,r2].filter(function(x){return x>0;}).sort(function(x,y){return x-y;})[0];}
  if(!(tt>0))return null;var q=add(add(target0,mul(vT,t0)),mul(vT,tt));return {t:tt,KM:ang(sub(q,p)),q:q};}
task({id:'11.1',ch:11,title:'Разведка до заданного пункта с возвратом на место или с занятием новой позиции',page:'263–271',center:'A',
  inp:[['KK','КК','c'],['VK','VК','v'],['Q0','КУК0','q'],['D0','Д0','d'],['PK1','ПК1 пункта','c'],['D1','Д1 пункта','d'],['Q2','КУК новой позиции','q'],['D2','Д новой позиции','d'],['VM','VМ','v']],
  exs:[{d:{KK:100,VK:18,Q0:-30,D0:20,PK1:50,D1:130,Q2:-30,D2:20,VM:24},book:{KM1:47,KM2:131,t1:27.8,t2:41.8,Tm:69.6}},
       {d:{KK:80,VK:21,Q0:-90,D0:20,PK1:45,D1:130,Q2:0,D2:40,VM:30},book:{KM1:53,t1:24,KM2:113,t2:27.5,Tm:51.5}}],
  out:[['KM1','КМ1 (в разведку)','c'],['t1','t1','t'],['KM2','КМ2 (возвращение)','c'],['t2','t2','t'],['Tm','Т = t1 + t2','t']],
  solve:function(d){var P=new Plot('A'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.KK+d.Q0,d.D0),pt=V(d.PK1,d.D1),S=sub(pt,m0);R.KM1=ang(S);R.t1=len(S)/kb(d.VM);
    var off=V(d.KK+d.Q2,d.D2),r=intercept(pt,R.t1,off,vK,kb(d.VM));if(!r)return {err:'Вернуться в позицию нельзя этой скоростью.'};R.KM2=r.KM;R.t2=r.t;R.Tm=R.t1+R.t2;
    P.step('Абсолютное движение (от места К0 на начало). М0: ПК = КК + КУК0 = '+fc(d.KK+d.Q0)+', Д0 = '+fx(d.D0,1)+' кбт. Пункт М1: ПК1 = '+fc(d.PK1)+', Д1 = '+fx(d.D1,1)+' кбт — неподвижен.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(pt,'М1 (пункт)','m');
    P.step('КМ1 — направление М0М1: КМ1 = '+fc(R.KM1)+'; t1 = М0М1 : VМ = '+fx(len(S),1)+' : '+fx(kb(d.VM),2)+' = '+fx(R.t1,1)+' мин.');P.seg(m0,pt,'КМ1','lod');
    var k1=mul(vK,R.t1),kE=mul(vK,R.Tm);P.pt(k1,'К на '+fx(R.t1,0)+'М','k');
    P.step('Возвращение: позиция КУК = '+fq(d.Q2)+', Д = '+fx(d.D2,1)+' кбт относительно движущегося К; решение треугольника встречи: КМ2 = '+fc(r.KM)+', t2 = '+fx(r.t,1)+' мин; Т = '+fx(R.Tm,1)+' мин.');
    P.seg(pt,r.q,'КМ2','lod2');P.pt(r.q,'М2','m');P.pt(kE,'К на '+fx(R.Tm,0)+'М','k');P.seg([0,0],kE,'КК','thin');
    return {R:R,plot:P};}});
task({id:'11.2',ch:11,title:'Разведка по заданному пеленгу в заданный срок',page:'271–276',center:'A',
  inp:[['KK','КК','c'],['VK','VК','v'],['Q0','КУК0','q'],['D0','Д0','d'],['PZ','ПЗ (направление разведки)','c'],['Tt','Т (срок)','t'],['VM','VМ','v']],
  exs:[{d:{KK:90,VK:18,Q0:-90,D0:10,PZ:50,Tt:30,VM:24},book:{KM1:50,KM2:132,t1:15,t2:15}}],
  out:[['KM1','КМ1','c'],['t1','t1','t'],['KM2','КМ2','c'],['t2','t2','t'],['Smax','Глубина разведки','d']],
  solve:function(d){var P=new Plot('A'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.KK+d.Q0,d.D0),v=kb(d.VM),u=V(d.PZ,1);
    function need(t1){var p=add(m0,mul(u,v*t1)),q=add(m0,mul(vK,d.Tt));return len(sub(q,p))-v*(d.Tt-t1);}
    var lo=0,hi=d.Tt;if(need(0)>0)return {err:'Не успеть вернуться даже без разведки.'};for(var i=0;i<80;i++){var m=(lo+hi)/2;if(need(m)<=0)lo=m;else hi=m;}
    R.t1=lo;R.KM1=d.PZ;var p=add(m0,mul(u,v*lo)),q=add(m0,mul(vK,d.Tt));R.KM2=ang(sub(q,p));R.t2=d.Tt-lo;R.Smax=v*lo;
    P.step('Курс разведки КМ1 = ПЗ = '+fc(d.PZ)+'. Выход t1 подбираем так, чтобы из конечной точки успеть вернуться на своё место к сроку Т = '+fx(d.Tt,0)+' мин.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.seg(m0,p,'КМ1','lod');P.pt(p,'М1','m');
    P.step('t1 = '+fx(R.t1,1)+' мин (глубина '+fx(R.Smax,1)+' кбт); КМ2 = '+fc(R.KM2)+', t2 = '+fx(R.t2,1)+' мин.');P.seg(p,q,'КМ2','lod2');P.pt(q,'М2','m');P.seg([0,0],mul(vK,d.Tt),'КК','thin');
    return {R:R,plot:P};}});
task({id:'11.3',ch:11,title:'Разведка до заданной линии и обратно за время Т (линия не параллельна или параллельна КК)',page:'276–285',center:'A',
  inp:[['KK','КК','c'],['VK','VК','v'],['Ps','Направление перпендикуляра на линию','c'],['L','Расстояние до линии','d'],['Tt','Т','t']],
  exs:[{d:{KK:230,VK:12,Ps:0,L:50,Tt:60},book:{KM1:332,KM2:207,VM:19.8,t1:17,t2:43}},{d:{KK:230,VK:12,Ps:140,L:60,Tt:60},book:{KM1:185,KM2:275,VM:17,t1:30,t2:30}}],
  bookNote:'Пример 1: широта 43°05′ N на 5′ = 50 кбт к северу от 43°00′ N. Пример 2: линия параллельна КК в 60 кбт (перпендикуляр на неё — 140°).',
  out:[['VM','VМ (наименьшая)','v'],['KM1','КМ1','c'],['t1','t1','t'],['KM2','КМ2','c'],['t2','t2','t']],
  solve:function(d){var P=new Plot('A'),R={},n=V(d.Ps,1),kE=mul(V(d.KK,kb(d.VK)),d.Tt),h=dot(kE,n),refl=add(kE,mul(n,2*(d.L-h)));
    var dist=len(refl),v=dist/d.Tt,lam=d.L/dot(refl,n),X=mul(refl,lam);R.VM=v*6;R.KM1=ang(X);R.t1=len(X)/v;R.KM2=ang(sub(kE,X));R.t2=d.Tt-R.t1;
    P.step('Корабль выходит от К0 и возвращается к месту К через Т = '+fx(d.Tt,0)+' мин (К пройдёт '+fx(len(kE),1)+' кбт). Наименьшая скорость — при пути с отражением от линии: точку К(Т) отражаем относительно линии.');
    P.pt([0,0],'К0, М0','k');P.pt(kE,'К(Т)','k');P.seg([0,0],kE,'КК','thin');P.pt(refl,'К(Т)′','k');
    var t0=add(mul(n,d.L),V(d.Ps+90,-200)),t1=add(mul(n,d.L),V(d.Ps+90,200));P.seg(t0,t1,'линия','thin');
    P.step('VМ = |К0К(Т)′| : Т = '+fx(dist,1)+' : '+fx(d.Tt,0)+' = '+fx(v,3)+' кбт/мин = '+fx(R.VM,1)+' уз; КМ1 = '+fc(R.KM1)+', t1 = '+fx(R.t1,1)+' мин; КМ2 = '+fc(R.KM2)+', t2 = '+fx(R.t2,1)+' мин.');
    P.seg([0,0],X,'КМ1','lod');P.seg(X,kE,'КМ2','lod2');P.pt(X,'М1','m');
    return {R:R,plot:P};}});
task({id:'11.4',ch:11,title:'Разведка до заданного пункта в кратчайший срок',page:'285–289',center:'A',
  inp:[['KK','КК','c'],['VK','VК','v'],['T0','Т0','T'],['PP','П на пункт','c'],['DP','Д до пункта','d'],['VM','VМ','v']],
  exs:[{d:{KK:350,VK:18,T0:840,PP:310,DP:120,VM:30},book:{t1:11.3,T1:851.3,KMo:297,KMb:43,t2:19.3,Tm:38.6}}],
  bookNote:'В учебнике курс выхода и курс возвращения подписаны КМ1 = 43,0° и КМ2 = 297,0°; пункт лежит слева (П 310°), выход — курсом 297°.',
  out:[['t1','t1 (идём с соединением)','t'],['T1','Т1 начала разведки','T'],['KMo','Курс выхода к пункту','c'],['KMb','Курс возвращения','c'],['t2','t2 = t3','t'],['Tm','Т = t2 + t3','t'],['S','S — расстояние пункта от линии курса','d']],
  solve:function(d){var P=new Plot('A'),R={},f=V(d.KK,1),pt=V(d.PP,d.DP),along=dot(pt,f),S=Math.abs(cross(pt,f)),vk=kb(d.VK),vm=kb(d.VM);if(vm<=vk)return {err:'Нужно VМ > VК.'};
    var w=Math.sqrt(vm*vm-vk*vk);R.S=S;R.t2=S/w;R.Tm=2*R.t2;var st=along-vk*R.t2;R.t1=st/vk;R.T1=d.T0+R.t1;var p1=mul(f,st),back=mul(f,along+vk*R.t2);R.KMo=ang(sub(pt,p1));R.KMb=ang(sub(back,pt));
    if(R.t1<0)return {err:'Пункт уже позади траверза — разведку начинать сразу (t1 < 0).'};
    P.step('Пункт на П = '+fc(d.PP)+', Д = '+fx(d.DP,1)+' кбт; его расстояние от линии курса соединения S = '+fx(S,1)+' кбт, траверз — через '+fx(along,1)+' кбт.');
    P.pt([0,0],'М0','m');P.pt(pt,'Пункт','k');P.seg([0,0],mul(f,along+vk*R.t2+10),'КК','thin');
    P.step('Время минимально, когда выход и возвращение симметричны относительно траверза пункта: t2 = t3 = S : √(VМ² − VК²) = '+fx(R.t2,1)+' мин; до начала идём с соединением t1 = '+fx(R.t1,1)+' мин ('+G.hm(R.T1,1)+'); курс выхода '+fc(R.KMo)+', возвращения '+fc(R.KMb)+'; Т = '+fx(R.Tm,1)+' мин.');
    P.pt(p1,'М1 '+G.hmB(R.T1),'m');P.seg(p1,pt,'выход','lod');P.seg(pt,back,'возврат','lod2');P.pt(back,'М3','m');
    return {R:R,plot:P};}});
/* ---------- гл. 12: слежение ---------- */
function tline(u,R,side){/* прямая с направлением u, касательная к окружности R со стороны side (знак cross(u, p)) */ var n=[-u[1],u[0]];if(side<0)n=mul(n,-1);return {p:mul(n,R),u:u};}
function inter(a,b){var x=G.solve2(a.u,mul(b.u,-1),sub(b.p,a.p));return x?add(a.p,mul(a.u,x[0])):null;}
function circHits(l,R){var b=dot(l.p,l.u),c=dot(l.p,l.p)-R*R,D=b*b-c;if(D<0)return null;return [-b-Math.sqrt(D),-b+Math.sqrt(D)].map(function(s){return add(l.p,mul(l.u,s));});}
function slow(vK,u,VM){/* VМ < VК: два решения; берём меньшую Vρ (дольше на курсе) */ var b=dot(vK,u),D=b*b-dot(vK,vK)+kb(VM)*kb(VM);if(D<0)return null;var ls=[-b-Math.sqrt(D),-b+Math.sqrt(D)].filter(function(l){return l>1e-9;}).sort(function(x,y){return x-y;});if(!ls.length)return null;var vM=add(vK,mul(u,ls[0]));return {vM:vM,KM:ang(vM),Vr:ls[0]};}
var trackOut=[['KMs','КМ СБЛ (выход в начало слежения)','c'],['ts','tСБЛ','t'],['QKmin','КУК начала слежения','q'],['KM1','КМ1','c'],['t1','t1','t'],['KM2','КМ2','c'],['t2','t2','t'],['KM3','КМ3','c'],['t3','t3','t'],['Tt','Тслежения','t']];
function trackTask(id,title,page,mode,exs,note){
  task({id:id,ch:12,title:title,page:page,center:'K',bookNote:note,
    inp:[['KK','КК','c'],['VK','VК','v'],['PK0','ПК0 (М от К)','c'],['D0','Д0','d'],['VM','VМ (< VК)','v'],['DR','ДР (обнаружение цели нами)','d'],['DK','ДК = ДОР','d']],exs:exs,out:trackOut,
    solve:function(d){if(d.VM>=d.VK)return {err:'Здесь VМ < VК.'};if(d.DR<=d.DK)return {err:'Скрытное слежение возможно при ДР > ДК.'};
      var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),f=V(d.KK,1),side=cross(f,m0)>=0?1:-1,back=V(d.KK+180,1),L=root.MPlim(vK,d.VM);
      /* «закрывающий» относительный курс — с составляющей к линии курса К */
      var lat=[-f[1]*side,f[0]*side];/* наружу, к стороне М */ var K=L.K.slice().sort(function(a,b){return dot(b.u,lat)-dot(a.u,lat);});
      var l1,l3,u1,u3,s1,s3,s2;
      if(mode==='max'){u1=K[0].u;u3=K[1].u;s1={vM:K[0].vM,KM:K[0].KM,Vr:K[0].Vr};s3={vM:K[1].vM,KM:K[1].KM,Vr:K[1].Vr};}
      else{var c=d.DR*d.VK/d.VM,C1=V(d.KK,c),C2=V(d.KK+180,c);
        function tFrom(C,first){var dd=len(C),a=Math.asin(d.DK/dd)/G.D2R,b0=ang(mul(C,-1)),best=null;[b0-a,b0+a].forEach(function(cc){var u=V(cc,1),q=add(C,mul(u,-dot(C,u)));if(cross(f,q)*side>0)best=u;});return first?best:best;}
        u1=tFrom(C1,true);var u3b=tFrom(C2,false);u3=mul(u3b,-1);/* к C2 */ s1=slow(vK,u1,d.VM);s3=slow(vK,u3,d.VM);}
      if(!u1||!u3||!s1||!s3)return {err:'Построение не получается при этих данных.'};
      l1=tline(u1,d.DK,side*(cross(u1,lat)>=0?1:-1));l3=tline(u3,d.DK,side*(cross(u3,lat)>=0?1:-1));
      function onSide(l,u){var n=[-u[1],u[0]];return dot(n,lat)>0?{p:mul(n,d.DK),u:u}:{p:mul(n,-d.DK),u:u};}
      l1=onSide(l1,u1);l3=onSide(l3,u3);var l2=onSide({},back);s2=slow(vK,back,d.VM);
      var A=circHits(l1,d.DR),B=inter(l1,l2),C=inter(l2,l3),Dp=circHits(l3,d.DR);if(!A||!B||!C||!Dp)return {err:'Линии слежения не пересекаются в диапазоне ДК…ДР.'};
      var M1=A[0],M4=Dp[1];R.QKmin=n180(ang(M1)-d.KK);
      var S1=len(sub(B,M1)),S2=len(sub(C,B)),S3=len(sub(M4,C));R.KM1=s1.KM;R.t1=S1/s1.Vr;R.KM2=s2.KM;R.t2=S2/s2.Vr;R.KM3=s3.KM;R.t3=S3/s3.Vr;R.Tt=R.t1+R.t2+R.t3;
      var ap=root.MPfastPos(vK,m0,M1,d.VM);if(ap){R.KMs=ap[0].KM;R.ts=ap[0].t;}
      P.step('В центре — К. Окружности ДК = '+fx(d.DK,0)+' и ДР = '+fx(d.DR,0)+' кбт: слежение скрытно в кольце между ними. СВОК из конца VК: Q = '+fx(L.Q,1)+'°.');
      P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.circ([0,0],d.DK,'ДК','db');P.circ([0,0],d.DR,'ДР','thin');P.vec(null,vK,'VК','k');
      if(mode==='opt')P.step('Вспомогательные точки С1 и С2 на К0С = ДР·VК : VМ = '+fx(d.DR*d.VK/d.VM,1)+' кбт по курсу цели и против; из С1 касательная к ДК даёт ЛОД1 и оптимальную точку начала МОПТ на ДР.');
      P.step('ЛОД1 касается ДК'+(mode==='max'?' параллельно предельному относительному курсу К1':'')+', начало на ДР: КУК = '+fq(R.QKmin)+'. ЛОД2 ∥ КК касается ДК, ЛОД3 '+(mode==='max'?'∥ К3':'— в точку С2')+', конец на ДР.');
      P.seg(M1,B,'ЛОД1','lod');P.seg(B,C,'ЛОД2','lod');P.seg(C,M4,'ЛОД3','lod');P.pt(M1,'М1′','m');P.pt(B,'М2′','m');P.pt(C,'М3′','m');P.pt(M4,'М4′','m');
      P.step('Курсы (меньшая Vρ — дольше контакт): КМ1 = '+fc(s1.KM)+', S1 = '+fx(S1,1)+', t1 = '+fx(R.t1,1)+' мин; КМ2 = '+fc(s2.KM)+', S2 = '+fx(S2,1)+', t2 = '+fx(R.t2,1)+' мин; КМ3 = '+fc(s3.KM)+', S3 = '+fx(S3,1)+', t3 = '+fx(R.t3,1)+' мин; Т = '+fx(R.Tt,1)+' мин.');
      P.vec(null,s1.vM,'VМ1','m');P.vec(null,s2.vM,'VМ2','m');P.vec(null,s3.vM,'VМ3','m');
      if(ap){P.step('Выход из М0 в М1′ (быстрейший из двух курсов): КМ СБЛ = '+fc(R.KMs)+', t = '+fx(R.ts,1)+' мин.');P.seg(m0,M1,'ЛОДсбл','lod2');}
      return {R:R,plot:P};}});}
trackTask('12.1','Скрытное слежение в максимальном диапазоне курсовых углов','290–296','max',
  [{d:{KK:40,VK:24,PK0:55,D0:130,VM:12,DR:100,DK:80},book:{KMs:180,KM1:100,t1:23,KM2:40,t2:21,KM3:340,t3:23,Tt:67}}]);
trackTask('12.2','Скрытное слежение для наибольшего времени контакта','296–302','opt',
  [{d:{KK:40,VK:24,PK0:45,D0:130,VM:15,DR:65,DK:50},book:{KMs:190,t1:27,t2:10,t3:27,Tt:64}}],
  'В условии задачи (стр. 299) ДР = 60 и ДК = 55 кбт, а в решении используются ДР = 65 и ДК = 50 кбт; пример взят по решению.');
task({id:'12.3',ch:12,title:'Нескрытное слежение для наибольшего времени контакта',page:'302–305',center:'K',
  inp:[['KK','КК','c'],['VK','VК','v'],['PK0','ПК0','c'],['D0','Д0 (= ДР)','d'],['VM','VМ (< VК)','v'],['DR','ДР','d']],
  exs:[{d:{KK:310,VK:24,PK0:230,D0:65,VM:12,DR:65},book:{K0C:130,KM:340,S1:75}}],
  out:[['K0C','К0С = ДР·VК : VМ','d'],['KM','КМ слежения','c'],['KMalt','второй курс','c'],['S1','S1','d'],['t','tслежения','t']],
  solve:function(d){var P=new Plot('K'),R={},vK=V(d.KK,kb(d.VK)),m0=V(d.PK0,d.D0),c=d.DR*d.VK/d.VM,C=V(d.KK+180,c),u=unit(sub(C,m0));R.K0C=c;
    var hits=circHits({p:m0,u:u},d.DR);if(!hits)return {err:'Нет решения.'};var M1=hits[1];R.S1=len(sub(M1,m0));
    var b=dot(vK,u),D=b*b-dot(vK,vK)+kb(d.VM)*kb(d.VM);if(D<0)return {err:'Этой скоростью не удержаться на ЛОД.'};var ls=[-b-Math.sqrt(D),-b+Math.sqrt(D)].filter(function(l){return l>0;}).sort(function(x,y){return x-y;});
    var vM=add(vK,mul(u,ls[0]));R.KM=ang(vM);R.KMalt=ls[1]!=null?ang(add(vK,mul(u,ls[1]))):null;R.t=R.S1/ls[0];
    P.step('К0С = ДР·VК : VМ = '+fx(c,1)+' кбт против курса цели — точка С. ЛОД из М0 через С до окружности ДР: S1 = '+fx(R.S1,1)+' кбт.');
    P.pt([0,0],'К0','k');P.pt(m0,'М0','m');P.pt(C,'С','k');P.circ([0,0],d.DR,'ДР','thin');P.seg(m0,M1,'ЛОД','lod');P.pt(M1,'М1′','m');
    P.step('Из конца VК параллельно ЛОД — до окружности VМ: два курса '+fc(R.KM)+' и '+(R.KMalt!=null?fc(R.KMalt):'—')+'; выбираем с меньшей Vρ: КМ = '+fc(R.KM)+', t = '+fx(R.t,1)+' мин.');
    P.vec(null,vK,'VК','k');P.vec(null,vM,'VМ','m');P.vec(vK,sub(vM,vK),'Vρ','r');
    return {R:R,plot:P};}});
})(typeof window!=='undefined'?window:global);
