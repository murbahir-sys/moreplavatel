/* «Мореплаватель» — интерфейс. ES5 (NW.js 0.14.7 / Chromium 50, старый WebView). */
(function(root){
'use strict';
var doc=root.document,G=root.MPG,T=root.MPT,PS=root.MPPlotSVG,VER='1.0.1';
function $(id){return doc.getElementById(id);}
function each(a,f){for(var i=0;i<a.length;i++)f(a[i],i);}
var esc=PS.esc;
var CH={1:'Основы относительного движения',2:'Основные элементы маневрирования (ОЭМ)',3:'Определение элементов движения цели',4:'Расхождение с кораблями',5:'Занятие и сохранение позиции',6:'Учёт циркуляции',7:'Быстроходный объект манёвра',8:'Уклонение от противника',9:'Вероятные параметры движения цели',10:'Повороты строя',11:'Разведка по заданному направлению',12:'Слежение'};
var UNITS={c:'°',q:'°',v:'уз',w:'кбт/мин',d:'кбт',t:'мин',T:'ЧЧ:ММ',r:'°/мин',n:''};
var TAB={obs:['t, мин','П, °','Д, кбт'],obsT:['Т, ЧЧ:ММ','П, °','Д, кбт'],brg:['t, мин','П, °'],legs:['с t, мин','КМ, °','VМ, уз'],rep:['Т, мин','φ, °','λ, °','М, кбт']};
var TOL0={c:1,d:1,v:0.5,t:1};
function tol(){try{var s=root.localStorage&&localStorage.getItem('mp-tol');if(s){var o=JSON.parse(s);if(o&&o.c>0)return o;}}catch(e){}return {c:TOL0.c,d:TOL0.d,v:TOL0.v,t:TOL0.t};}
/* ---------- навигация ---------- */
var PAGES=['home','theory','student','teacher'],current='home';
function navigate(id){if(PAGES.indexOf(id)<0)id='home';current=id;each(PAGES,function(s){$(s).className=s===id?'':'hidden';});
  each(doc.querySelectorAll('nav button'),function(b){var on=b.getAttribute('data-go')===id;b.className=on?'on':'';if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  if(id==='theory'&&root.MPTheory)root.MPTheory.show();root.scrollTo(0,0);}
each(doc.querySelectorAll('[data-go]'),function(b){b.onclick=function(){navigate(b.getAttribute('data-go'));};});
/* ---------- форматирование ---------- */
function trimz(s){return s.replace(/,0+$/,'').replace(/(,\d*?)0+$/,'$1');}
function num(x,d){return trimz(G.fx(x,d));}
function fmtT(m){if(m==null||isNaN(m))return '';var x=((m%1440)+1440)%1440,h=Math.floor(x/60),mm=x-h*60,r=Math.round(mm*10)/10;if(r>=60){h=(h+1)%24;r=0;}var s=(r<10?'0':'')+trimz(r.toFixed(1).replace('.',','));return (h<10?'0':'')+h+':'+s;}
function show(v,ty,prec){if(v==null||(typeof v==='number'&&isNaN(v)))return '—';if(typeof v==='string')return esc(v);
  var p=prec?1:0;switch(ty){case 'c':return G.fc(v,1);case 'q':return G.fq(v,1);case 'v':return G.fx(v,1)+' уз';case 'w':return G.fx(v,2)+' кбт/мин';case 'd':return G.fx(v,1)+' кбт';
  case 't':return G.fx(v,1)+' мин';case 'T':return fmtT(v);case 'r':return G.fx(v,2)+' °/мин';default:return G.fx(v,2);}}
function inVal(v,ty){if(v==null)return '';if(ty==='T')return fmtT(v);if(ty==='q')return num(Math.abs(v),2);return num(v,ty==='w'?3:2);}
/* ---------- разбор ввода ---------- */
function pnum(s){s=String(s==null?'':s).replace(/\s+/g,'').replace(',','.').replace('−','-');if(!/^-?\d+(\.\d+)?$|^-?\.\d+$/.test(s))return NaN;return parseFloat(s);}
function ptime(s){s=String(s||'').replace(/\s+/g,'').toUpperCase().replace('Ч',':').replace('М','').replace(',','.');var m=/^(\d{1,2})[:.](\d{1,2}(\.\d+)?)$/.exec(s);if(!m)return NaN;var h=+m[1],mm=parseFloat(m[2]);if(h>23||mm>=60)return NaN;return h*60+mm;}
function chk(ty,x,opt){opt=opt||{};if(isNaN(x))return ty==='T'?'Время — ЧЧ:ММ (00:00…23:59).':'Нужно число (запятая или точка).';
  switch(ty){case 'c':if(x<0||x>360)return 'Курс и пеленг — от 0 до 360°.';break;case 'q':if(x<0||x>180)return 'Курсовой угол — от 0 до 180° и борт.';break;
  case 'v':if(x<0||(x===0&&!opt.zero))return 'Скорость должна быть больше 0.';if(x>60)return 'Скорость — не больше 60 уз.';break;
  case 'w':if(x<=0||x>10)return 'Скорость — от 0 до 10 кбт/мин.';break;case 'd':if(x<0||(x===0&&!opt.zero))return 'Дистанция должна быть больше 0.';if(x>2000)return 'Слишком большая дистанция.';break;
  case 't':if(x<0||x>1440)return 'Время — от 0 до 1440 мин.';break;case 'r':if(x<0||x>360)return 'Неверная скорость поворота.';break;}return '';}
function norm(ty,x){return ty==='c'&&x===360?0:x;}
function parseTable(txt,ty){var rows=[],lines=String(txt||'').split(/\n/),i,cols=TAB[ty].length,err='';
  for(i=0;i<lines.length;i++){var L=lines[i].replace(/^\s+|\s+$/g,'');if(!L)continue;var p=L.split(/\s*;\s*|\t+|\s+/);if(p.length!==cols){err='Строка '+(rows.length+1)+': нужно '+cols+' значения через «;» или пробел.';break;}
    var r=[],j;for(j=0;j<cols;j++){var x=(ty==='obsT'&&j===0)?ptime(p[j]):pnum(p[j]);var t2=(ty==='obsT'&&j===0)?'T':(j===0?'t':((ty==='rep')?(j===3?'d':'n'):(TAB[ty][j].charAt(0)==='Д'?'d':(TAB[ty][j].charAt(0)==='V'?'v':'c'))));
      var e=chk(t2,x);if(e){err='Строка '+(rows.length+1)+', столбец «'+TAB[ty][j]+'»: '+e;break;}r.push(norm(t2,x));}
    if(err)break;rows.push(r);}
  if(!err&&rows.length<(ty==='legs'||ty==='rep'?1:2))err=ty==='legs'?'Нужна хотя бы одна строка.':'Нужно не меньше двух строк.';
  if(!err&&ty!=='legs')for(i=1;i<rows.length;i++)if(rows[i][0]<=rows[i-1][0]){err='Время в строках должно возрастать.';break;}
  return {v:rows,err:err};}
function tableText(rows,ty){return (rows||[]).map(function(r){return r.map(function(x,j){return ty==='obsT'&&j===0?fmtT(x):num(x,4);}).join('; ');}).join('\n');}
/* ---------- форма ---------- */
function field(p,key,lab,ty,opt,isAns){var id=p+key,u=UNITS[ty]||'',h='<div class="el" id="'+id+'-w"><label class="lab" for="'+id+'">'+esc(lab)+(u&&ty!=='T'?' <span class="u">('+u+')</span>':'')+'</label>';
  if(TAB[ty])h+='<textarea id="'+id+'" rows="4" class="tbl-in" spellcheck="false" aria-describedby="'+id+'-e" placeholder="'+esc(TAB[ty].join('; '))+'"></textarea><span class="cap">'+esc(TAB[ty].join('; '))+' — по строке на засечку</span>';
  else if(ty==='sel')h+='<select id="'+id+'">'+opt.map(function(o){return '<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>';}).join('')+'</select>';
  else if(ty==='txt')h+='<select id="'+id+'"><option value="">—</option><option value="да">да</option><option value="нет">нет</option></select>';
  else{h+='<input type="text" id="'+id+'" inputmode="'+(ty==='T'?'text':'decimal')+'" autocomplete="off" spellcheck="false" aria-describedby="'+id+'-e"'+(ty==='T'?' placeholder="ЧЧ:ММ"':'')+'>';
    if(ty==='q')h+='<select id="'+id+'-b" class="us" aria-label="Борт: '+esc(lab)+'"><option value="1">пр. б.</option><option value="-1">л. б.</option></select>';}
  return h+'<span class="fe" id="'+id+'-e" role="alert"></span></div>';}
function formHtml(p,t){return '<div class="grp">'+t.inp.map(function(i){return field(p+'i-',i[0],i[1],i[2],i[3]);}).join('')+'</div>';}
function setField(id,ty,v){var el=$(id);if(!el)return;if(TAB[ty])el.value=tableText(v,ty);else if(ty==='sel')el.value=v;else{el.value=inVal(v,ty);if(ty==='q'&&$(id+'-b'))$(id+'-b').value=(v<0?'-1':'1');}}
function fillForm(p,t,d){t.inp.forEach(function(i){setField(p+'i-'+i[0],i[2],d[i[0]]);});clearErr(p,t);}
function mark(id,msg){var w=$(id+'-w'),e=$(id+'-e');if(w)w.className='el'+(msg?' bad':'');if(e)e.textContent=msg||'';var el=$(id);if(el){if(msg)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');}}
function clearErr(p,t){t.inp.forEach(function(i){mark(p+'i-'+i[0],'');});}
function readOne(id,ty,opt){var el=$(id);if(!el)return {err:'нет поля'};var s=el.value;
  if(TAB[ty]){var r=parseTable(s,ty);return r.err?{err:r.err}:{v:r.v};}
  if(ty==='sel'||ty==='txt')return {v:s};
  var x=ty==='T'?ptime(s):pnum(s);var e=chk(ty,x,opt&&!Array.isArray(opt)?opt:null);if(e)return {err:e};
  x=norm(ty,x);if(ty==='q'){var b=$(id+'-b');x=x*(b&&b.value==='-1'?-1:1);}return {v:x};}
function readForm(p,t){var d={},bad=0,first=null;t.inp.forEach(function(i){var id=p+'i-'+i[0],r=readOne(id,i[2],i[3]);mark(id,r.err||'');if(r.err){bad++;if(!first)first=$(id);}else d[i[0]]=r.v;});
  if(bad&&first&&first.focus)first.focus();return bad?null:d;}
/* ---------- случайный вариант ---------- */
function rnd(a,b){return a+Math.random()*(b-a);}
function exOf(t,k){var e=t.exs?t.exs[k||0]:{d:t.ex,book:t.book};return e;}
function clone(o){return JSON.parse(JSON.stringify(o));}
function randomVariant(t){var nEx=t.exs?t.exs.length:1,base,best=null,tries,hasTab=t.inp.some(function(i){return !!TAB[i[2]];}),rotOK=t.id!=='9';
  for(tries=0;tries<60;tries++){base=clone(exOf(t,Math.floor(Math.random()*nEx)).d);var rot=rotOK?Math.round(rnd(-40,40)):0,d=clone(base),small=tries>40;
    t.inp.forEach(function(i){var k=i[0],ty=i[2],v=d[k];if(v==null)return;
      if(ty==='c')d[k]=G.n360(Math.round(v+rot));
      else if(TAB[ty]){if(ty==='rep')return;d[k]=v.map(function(r){return r.map(function(x,j){var c=TAB[ty][j].charAt(0);return (c==='П'||c==='К')?Math.round(G.n360(x+rot)*10)/10:x;});});}
      else if(!hasTab&&!small){if(ty==='v'&&v>0)d[k]=Math.round(v*rnd(0.85,1.15)*2)/2;else if(ty==='d'&&v>0)d[k]=Math.round(v*rnd(0.9,1.1));else if(ty==='q'){var m=Math.abs(v)+Math.round(rnd(-10,10));m=Math.max(1,Math.min(179,m));d[k]=v<0?-m:m;}
        else if(ty==='T')d[k]=Math.round(v+rnd(-120,120));}});
    var r;try{r=t.solve(d);}catch(e){r={err:String(e)};}
    if(r&&!r.err&&t.out.every(function(o){var x=r.R[o[0]];return x==null||typeof x==='string'||isFinite(x);})){best=d;break;}}
  return best||clone(exOf(t,0).d);}
/* ---------- выбор задачи ---------- */
function taskSelect(id){var h='<label class="lab" for="'+id+'">Задача</label><select id="'+id+'" class="tsel">',ch=0;
  T.forEach(function(t,i){if(t.ch!==ch){if(ch)h+='</optgroup>';ch=t.ch;h+='<optgroup label="Глава '+ch+'. '+esc(CH[ch])+'">';}h+='<option value="'+i+'">'+esc(t.id+'. '+t.title)+'</option>';});
  return h+'</optgroup></select>';}
function exButtons(p,t){var n=t.exs?t.exs.length:1,h='';for(var k=0;k<n;k++)h+='<button class="btn sec" type="button" data-ex="'+k+'" id="'+p+'ex'+k+'">Пример'+(n>1?' '+(k+1):'')+'</button>';return h;}
/* ---------- файлы ---------- */
function saveFile(name,text,mime){try{if(root.AndroidFiles&&AndroidFiles.save){AndroidFiles.save(name,text);return;}}catch(e){}
  var blob=new Blob([text],{type:(mime||'application/json')+';charset=utf-8'});if(root.navigator&&navigator.msSaveBlob){navigator.msSaveBlob(blob,name);return;}
  var a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;doc.body.appendChild(a);a.click();setTimeout(function(){doc.body.removeChild(a);URL.revokeObjectURL(a.href);},500);}
function loadFile(cb){var inp=doc.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.onchange=function(){var f=inp.files&&inp.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{cb(JSON.parse(r.result));}catch(e){cb(null,'Файл не читается: '+e.message);}};r.readAsText(f,'utf-8');};inp.click();}
function variantJSON(t,d,extra){var o={app:'Мореплаватель',version:VER,task:t.id,data:d};if(extra)for(var k in extra)o[k]=extra[k];return JSON.stringify(o,null,1);}
function status(id,msg,bad){var el=$(id);if(!el)return;el.className='status'+(bad?' bad':'');el.textContent=msg||'';}
/* ---------- ученик ---------- */
var S={t:null,timer:null,t0:0,board:[]};
function studentInit(){var box=$('st-panel');
  box.innerHTML='<div class="card"><h2>Ученик</h2><p class="muted">Выберите задачу, введите данные (или «Случайный вариант»), решите на планшете или на бумаге и введите свои ответы. «Проверить» покажет только «верно» или «неверно» — решение не показывается.</p>'+
   '<div class="el wide">'+taskSelect('st-task')+'</div><div id="st-head"></div><h3>Исходные данные</h3><div id="st-form"></div><div class="btns" id="st-exb"></div>'+
   '<h3>Мои ответы</h3><div id="st-ans"></div>'+
   '<div class="btns"><button class="btn" id="st-check" type="button">Проверить</button><button class="btn sec" id="st-clear" type="button">Очистить ответы</button><button class="btn sec" id="st-save" type="button">Сохранить (JSON)</button><button class="btn sec" id="st-load" type="button">Открыть (JSON)</button><button class="btn sec" id="st-hint" type="button" aria-expanded="false">Подсказка «Контроль!»</button></div>'+
   '<div id="st-hintbox" class="note hidden"></div><p class="status" id="st-status" role="status" aria-live="polite"></p><div id="st-res" aria-live="polite"></div></div>'+
   '<div class="card"><h2>Таймер</h2><p class="muted">Необязательно. Оценка — по нормативам табл. 3.1.</p><div class="grp"><div class="el"><label class="lab" for="st-norm">Норматив</label><select id="st-norm">'+
   [['Расчёт ЭДЦ по пеленгам и дистанциям',1,1.5,2],['Расчёт манёвра расхождения с целью (включая ЭДЦ)',1,1.5,2],['Предвычисление элементов заданной позиции при ЭДЦ',1.5,2,3],['Расчёт манёвра занятия, перемены, сохранения позиции',2.5,3,4]].map(function(r,i){return '<option value="'+r.slice(1).join(',')+'">'+esc(r[0])+' — '+r.slice(1).map(function(x){return num(x,1);}).join(' / ')+' мин</option>';}).join('')+
   '</select></div></div><div class="btns"><button class="btn sec" id="st-ton" type="button">Пуск</button><button class="btn sec" id="st-toff" type="button">Стоп</button><span class="clock" id="st-clock" aria-live="off">00:00</span></div><p class="status" id="st-mark" role="status"></p></div>'+
   '<div class="card"><h2>Планшет для построения</h2><p class="muted">Свой инструмент: ставьте точки, проводите ЛОД и векторы. Автоматического решения здесь нет.</p>'+
   '<div class="btns" role="group" aria-label="Инструмент"><button class="btn sec on" id="bd-pt" type="button" aria-pressed="true">Точка</button><button class="btn sec" id="bd-seg" type="button" aria-pressed="false">ЛОД (отрезок)</button><button class="btn sec" id="bd-vec" type="button" aria-pressed="false">Вектор</button><button class="btn sec" id="bd-undo" type="button">Отменить</button><button class="btn sec" id="bd-clr" type="button">Очистить</button></div>'+
   '<div class="grp"><div class="el"><label class="lab" for="bd-sc">1 б. д. =</label><select id="bd-sc"><option value="5">5 кбт</option><option value="10" selected>10 кбт</option><option value="20">20 кбт</option><option value="30">30 кбт</option></select></div><div class="el"><label class="lab" for="bd-c">В центре</label><select id="bd-c"><option value="K">К</option><option value="M">М</option></select></div>'+
   '<div class="el"><label class="lab" for="bd-p">П от центра (°)</label><input type="text" id="bd-p" inputmode="decimal" aria-describedby="bd-p-e"><span class="fe" id="bd-p-e"></span></div><div class="el"><label class="lab" for="bd-d">Д от центра (кбт)</label><input type="text" id="bd-d" inputmode="decimal" aria-describedby="bd-d-e"><span class="fe" id="bd-d-e"></span></div></div>'+
   '<div class="btns"><button class="btn sec" id="bd-add" type="button">Поставить по П и Д</button></div>'+
   '<div class="chartbox board-st" id="bd-box"></div><p class="status" id="bd-pos" role="status"></p></div>';
  $('st-task').onchange=function(){stSet(+this.value);};
  $('st-check').onclick=stCheck;$('st-clear').onclick=function(){if(S.t)stAnswers(S.t);$('st-res').innerHTML='';};
  $('st-save').onclick=function(){var t=S.t,d=readForm('st-',t);if(!d){status('st-status','Исправьте поля, отмеченные красным.',1);return;}saveFile('variant-'+t.id+'.json',variantJSON(t,d,{answers:stReadAns(t).raw}));status('st-status','Вариант сохранён.');};
  $('st-load').onclick=function(){loadFile(function(o,err){if(err||!o||!o.task){status('st-status',err||'Это не файл варианта.',1);return;}var i=-1;T.forEach(function(t,k){if(t.id===o.task)i=k;});if(i<0){status('st-status','Задача '+o.task+' не найдена.',1);return;}
    $('st-task').value=i;stSet(i,o.data);if(o.answers)T[i].out.forEach(function(q){var v=o.answers[q[0]];if(v!=null&&$('st-a-'+q[0]))$('st-a-'+q[0]).value=v;});status('st-status','Вариант открыт.');});};
  $('st-hint').onclick=function(){var b=$('st-hintbox'),open=/hidden/.test(b.className);b.className='note'+(open?'':' hidden');this.setAttribute('aria-expanded',open?'true':'false');
    b.innerHTML='<b>Контроль!</b> В центре К: VМ = VК + Vρ. В центре М: VК = VМ + Vρ. Вектор Vρ параллелен ЛОД и направлен по движению.';};
  $('st-ton').onclick=function(){S.t0=Date.now();clearInterval(S.timer);S.timer=setInterval(tick,500);tick();status('st-mark','');};
  $('st-toff').onclick=function(){if(!S.timer)return;clearInterval(S.timer);S.timer=null;var m=(Date.now()-S.t0)/60000,n=$('st-norm').value.split(',').map(Number);
    status('st-mark','Время '+$('st-clock').textContent+' — '+(m<=n[0]?'«отлично»':m<=n[1]?'«хорошо»':m<=n[2]?'«удовлетворительно»':'норматив не выполнен')+'.');};
  boardInit();stSet(0);}
function tick(){var s=Math.floor((Date.now()-S.t0)/1000),m=Math.floor(s/60);$('st-clock').textContent=(m<10?'0':'')+m+':'+(s%60<10?'0':'')+s%60;}
function headHtml(t){return '<p class="muted">Глава '+t.ch+' · стр. '+esc(t.page)+' учебника'+(t.note?'. '+esc(t.note):'')+'</p>';}
function stSet(i,d){var t=T[i];S.t=t;$('st-head').innerHTML=headHtml(t);$('st-form').innerHTML=formHtml('st-',t);
  $('st-exb').innerHTML=exButtons('st-',t)+'<button class="btn sec" type="button" id="st-rnd">Случайный вариант</button>';
  each($('st-exb').querySelectorAll('[data-ex]'),function(b){b.onclick=function(){fillForm('st-',t,exOf(t,+b.getAttribute('data-ex')).d);stAnswers(t);$('st-res').innerHTML='';};});
  $('st-rnd').onclick=function(){fillForm('st-',t,randomVariant(t));stAnswers(t);$('st-res').innerHTML='';status('st-status','Новый вариант.');};
  fillForm('st-',t,d||exOf(t,0).d);stAnswers(t);$('st-res').innerHTML='';status('st-status','');}
function stAnswers(t){$('st-ans').innerHTML='<div class="grp">'+t.out.map(function(o){return field('st-a-',o[0],o[1],o[2],null,true);}).join('')+'</div>';}
function stReadAns(t){var raw={},v={};t.out.forEach(function(o){var id='st-a-'+o[0],el=$(id);if(!el)return;raw[o[0]]=el.value;if(String(el.value).replace(/\s/g,'')==='')return;
  if(o[2]==='txt'){v[o[0]]=el.value;return;}var x=o[2]==='T'?ptime(el.value):pnum(el.value);if(isNaN(x)){v[o[0]]={bad:1};return;}if(o[2]==='q'){var b=$(id+'-b');x*= (b&&b.value==='-1'?-1:1);}v[o[0]]=x;});return {raw:raw,v:v};}
function close(ty,a,b,tl){if(typeof b==='string')return String(a)===b;var e;switch(ty){case 'c':case 'q':return Math.abs(G.n180(a-b))<=tl.c+1e-9;case 'd':return Math.abs(a-b)<=tl.d+1e-9;case 'v':return Math.abs(a-b)<=tl.v+1e-9;
  case 'w':return Math.abs(a-b)<=tl.v/6+0.005;case 't':return Math.abs(a-b)<=tl.t+1e-9;case 'T':e=Math.abs(a-b)%1440;return Math.min(e,1440-e)<=tl.t+1e-9;case 'r':return Math.abs(a-b)<=Math.max(0.1,Math.abs(b)*0.05);default:return Math.abs(a-b)<=Math.max(0.05,Math.abs(b)*0.02);}}
function stCheck(){var t=S.t,d=readForm('st-',t);$('st-res').innerHTML='';if(!d){status('st-status','Исправьте исходные данные, отмеченные красным.',1);return;}
  var r;try{r=t.solve(d);}catch(e){r={err:'Ошибка расчёта.'};}if(r.err){status('st-status','С этими данными задача не решается: '+r.err,1);return;}
  var a=stReadAns(t),tl=tol(),ok=0,n=0;t.out.forEach(function(o){var id='st-a-'+o[0],w=$(id+'-w'),e=$(id+'-e'),x=a.v[o[0]],ex=r.R[o[0]];if(!w)return;
    if(x==null){w.className='el';e.textContent='';return;}n++;if(x&&x.bad){w.className='el bad';e.textContent='неверно (не число)';return;}
    if(ex==null){w.className='el bad';e.textContent='неверно (здесь нет ответа)';return;}var good=close(o[2],x,ex,tl);if(good)ok++;w.className='el '+(good?'ok':'bad');e.textContent=good?'верно':'неверно';});
  status('st-status',n?('Верно '+ok+' из '+n+'.'):'Введите хотя бы один ответ.',!n);if(S.timer)$('st-toff').onclick();}
/* планшет ученика */
var B={tool:'pt',items:[],pend:null};
function boardInit(){function tool(k){B.tool=k;B.pend=null;each(['pt','seg','vec'],function(x){var b=$('bd-'+x);b.className='btn sec'+(x===k?' on':'');b.setAttribute('aria-pressed',x===k?'true':'false');});}
  $('bd-pt').onclick=function(){tool('pt');};$('bd-seg').onclick=function(){tool('seg');};$('bd-vec').onclick=function(){tool('vec');};
  $('bd-undo').onclick=function(){B.items.pop();B.pend=null;boardDraw();};
  $('bd-add').onclick=function(){var a=readOne('bd-p','c'),d=readOne('bd-d','d',{zero:1});mark('bd-p',a.err||'');mark('bd-d',d.err||'');if(a.err||d.err)return;boardAdd(G.V(a.v,d.v));};$('bd-clr').onclick=function(){B.items=[];B.pend=null;boardDraw();};$('bd-sc').onchange=boardDraw;$('bd-c').onchange=boardDraw;boardDraw();}
function boardDraw(){var st=+$('bd-sc').value,D=PS.blank($('bd-c').value,st,1),R=PS.R0,W=R+48,o=[D.board()],cnt=0;
  B.items.forEach(function(it){var P={k:it.k,p:it.p,a:it.a,b:it.b,v:it.v,lab:'',cls:it.k==='pt'?'m':'lod'};
    if(it.k==='pt'){cnt++;P.lab=String(cnt);o.push(D.item(P,true));}else if(it.k==='seg'){o.push(D.item(P,true));}else{var k=D.sc/D.vsc;o.push(D.item({k:'vec',a:[it.a[0]*k,it.a[1]*k],v:[(it.b[0]-it.a[0])*k,(it.b[1]-it.a[1])*k],lab:'',cls:'r'},true));}});
  if(B.pend)o.push(D.item({k:'pt',p:B.pend,lab:'',cls:'k'},true));
  $('bd-box').innerHTML='<svg class="oms-fig" id="bd-svg" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="'+(-W)+' '+(-W)+' '+(2*W)+' '+(2*W)+'" role="img" aria-label="Планшет ученика"><rect x="'+(-W)+'" y="'+(-W)+'" width="'+(2*W)+'" height="'+(2*W)+'" fill="#fff"/>'+o.join('')+'</svg>';
  var svg=$('bd-svg');svg.onclick=function(e){var r=svg.getBoundingClientRect(),s=Math.min(r.width,r.height),x=((e.clientX-r.left)-(r.width-s)/2)/s*2*W-W,y=((e.clientY-r.top)-(r.height-s)/2)/s*2*W-W,p=[x/D.sc,-y/D.sc];
    boardAdd(p);};}
function boardAdd(p){status('bd-pos','П = '+G.fc(G.ang(p))+', Д = '+G.fx(G.len(p),1)+' кбт от центра.'+(B.tool!=='pt'&&!B.pend?' Укажите вторую точку.':''));
  if(B.tool==='pt')B.items.push({k:'pt',p:p});else if(!B.pend)B.pend=p;else{B.items.push({k:B.tool,a:B.pend,b:p});B.pend=null;}boardDraw();}
/* ---------- преподаватель ---------- */
var P={t:null,r:null,d:null,step:0,flip:false};
function teacherInit(){var tl=tol();$('t-panel').innerHTML='<div class="card"><h2>Преподаватель</h2><p class="muted">Точный расчёт (аналитически, без округления промежуточных величин), ответ учебника, пошаговое построение на планшете, генератор вариантов.</p>'+
   '<div class="el wide">'+taskSelect('tc-task')+'</div><div id="tc-head"></div><div id="tc-form"></div><div class="btns" id="tc-exb"></div>'+
   '<div class="btns"><button class="btn" id="tc-go" type="button">Решить</button><button class="btn sec" id="tc-save" type="button">Сохранить (JSON)</button><button class="btn sec" id="tc-load" type="button">Открыть (JSON)</button><button class="btn sec" id="tc-rep" type="button">Отчёт (HTML)</button></div>'+
   '<p class="status" id="tc-status" role="status" aria-live="polite"></p></div><div id="tc-out"></div>'+
   '<div class="card"><h2>Генератор вариантов</h2><div class="grp"><div class="el"><label class="lab" for="tc-n">Число вариантов</label><input type="text" id="tc-n" value="10" inputmode="numeric"></div></div><div class="btns"><button class="btn sec" id="tc-gen" type="button">Сделать варианты и ответы (HTML)</button></div><p class="status" id="tc-gst" role="status"></p></div>'+
   '<div class="card"><h2>Допуски проверки ученика</h2><div class="grp">'+[['c','Курс, пеленг, КУ (°)'],['d','Дистанция (кбт)'],['v','Скорость (уз)'],['t','Время (мин)']].map(function(x){return '<div class="el"><label class="lab" for="tl-'+x[0]+'">'+x[1]+'</label><input type="text" id="tl-'+x[0]+'" inputmode="decimal" value="'+num(tl[x[0]],2)+'"></div>';}).join('')+
   '</div><div class="btns"><button class="btn sec" id="tl-save" type="button">Сохранить допуски</button><button class="btn sec" id="tl-def" type="button">По умолчанию</button></div><p class="status" id="tl-st" role="status"></p></div>';
  $('tc-task').onchange=function(){tcSet(+this.value);};$('tc-go').onclick=tcSolve;
  $('tc-save').onclick=function(){var d=readForm('tc-',P.t);if(!d){status('tc-status','Исправьте поля, отмеченные красным.',1);return;}saveFile('variant-'+P.t.id+'.json',variantJSON(P.t,d));status('tc-status','Вариант сохранён.');};
  $('tc-load').onclick=function(){loadFile(function(o,err){if(err||!o||!o.task){status('tc-status',err||'Это не файл варианта.',1);return;}var i=-1;T.forEach(function(t,k){if(t.id===o.task)i=k;});if(i<0){status('tc-status','Задача не найдена.',1);return;}$('tc-task').value=i;tcSet(i,o.data);tcSolve();});};
  $('tc-rep').onclick=function(){if(!P.r){tcSolve();if(!P.r)return;}saveFile('otchet-'+P.t.id+'.html',report(P.t,P.d,P.r),'text/html');status('tc-status','Отчёт сохранён.');};
  $('tc-gen').onclick=function(){var n=Math.round(pnum($('tc-n').value));if(!(n>=1&&n<=100)){status('tc-gst','Число вариантов — от 1 до 100.',1);return;}var t=P.t,rows=[];for(var i=0;i<n;i++){var d=randomVariant(t);rows.push({d:d,r:t.solve(d)});}
    saveFile('varianty-'+t.id+'.html',variantsDoc(t,rows),'text/html');status('tc-gst','Сделано вариантов: '+n+'.');};
  $('tl-save').onclick=function(){var o={},bad=0;each(['c','d','v','t'],function(k){var x=pnum($('tl-'+k).value);if(!(x>0&&x<100)){bad=1;mark('tl-'+k,'');}o[k]=x;});if(bad){status('tl-st','Допуски — положительные числа.',1);return;}try{localStorage.setItem('mp-tol',JSON.stringify(o));}catch(e){}status('tl-st','Допуски сохранены.');};
  $('tl-def').onclick=function(){try{localStorage.removeItem('mp-tol');}catch(e){}each(['c','d','v','t'],function(k){$('tl-'+k).value=num(TOL0[k],2);});status('tl-st','Восстановлены допуски по умолчанию.');};
  tcSet(0);}
function tcSet(i,d){var t=T[i];P.t=t;P.r=null;P.flip=false;$('tc-head').innerHTML=headHtml(t);$('tc-form').innerHTML=formHtml('tc-',t);
  $('tc-exb').innerHTML=exButtons('tc-',t)+'<button class="btn sec" type="button" id="tc-rnd">Случайный вариант</button>';
  each($('tc-exb').querySelectorAll('[data-ex]'),function(b){b.onclick=function(){P.ex=+b.getAttribute('data-ex');fillForm('tc-',t,exOf(t,P.ex).d);tcSolve();};});
  $('tc-rnd').onclick=function(){P.ex=-1;fillForm('tc-',t,randomVariant(t));tcSolve();};P.ex=0;fillForm('tc-',t,d||exOf(t,0).d);if(d)P.ex=-1;$('tc-out').innerHTML='';status('tc-status','');}
function bookFor(t,d){var n=t.exs?t.exs.length:1;for(var k=0;k<n;k++){var e=exOf(t,k);if(e.d&&JSON.stringify(e.d)===JSON.stringify(d))return e.book||null;}return null;}
function diff(ty,a,b){if(a==null||b==null||typeof a==='string'||typeof b==='string')return '';var x=(ty==='c'||ty==='q')?G.n180(a-b):(ty==='T'?G.n180((a-b)/4)*4:a-b);return G.fx(x,ty==='w'?2:1);}
function resTable(t,R,book){var h='<div class="tablewrap"><table class="res"><thead><tr><th scope="col" class="l">Величина</th><th scope="col">Точный расчёт</th>'+(book?'<th scope="col">Учебник</th><th scope="col">Разность</th>':'')+'</tr></thead><tbody>';
  t.out.forEach(function(o){var v=R[o[0]],b=book?book[o[0]]:null,dd=book?diff(o[2],v,b):'',big=false;if(book&&b!=null&&typeof v==='number')big=!close(o[2],v,b,TOL0);
    h+='<tr'+(big?' class="big"':'')+'><th scope="row" class="l">'+esc(o[1])+'</th><td>'+show(v,o[2],1)+'</td>'+(book?'<td>'+(b==null?'—':show(b,o[2]))+'</td><td>'+dd+(big?' <span class="tag">больше допуска</span>':'')+'</td>':'')+'</tr>';});
  return h+'</tbody></table></div>';}
function tcSolve(){var t=P.t,d=readForm('tc-',t);P.r=null;if(!d){status('tc-status','Исправьте поля, отмеченные красным.',1);$('tc-out').innerHTML='';return;}
  var r;try{r=t.solve(d);}catch(e){r={err:'Ошибка расчёта: '+(e&&e.message||e)};}if(r.err){status('tc-status',r.err,1);$('tc-out').innerHTML='';return;}
  P.r=r;P.d=d;var book=bookFor(t,d);status('tc-status','Решено.');var pl=r.plot?PS.explode(r.plot):null,n=pl?pl.items.length:0;P.E=pl;P.step=n;P.all=true;
  var h='<div class="card"><h2>Ответ</h2>'+resTable(t,r.R,book)+(t.bookNote?'<p class="note">'+esc(t.bookNote)+'</p>':'')+(t.gen?'<p class="muted">Пример составлен программой: в учебнике для этой задачи нет числового примера.</p>':'')+'</div>';
  if(pl&&n){var canFlip=pl.center==='K'||pl.center==='M';
    h+='<div class="card"><h2>Решение по шагам</h2><div class="btns stepbar"><button class="btn sec" id="tc-prev" type="button">◀ Шаг</button><span class="stepno" id="tc-no" aria-live="polite"></span><button class="btn sec" id="tc-next" type="button">Шаг ▶</button><button class="btn sec" id="tc-all" type="button" aria-pressed="true">Все шаги</button>'+
      (canFlip?'<button class="btn sec" id="tc-flip" type="button" aria-pressed="false">В центре '+(pl.center==='K'?'М':'К')+'</button>':'')+'</div>'+
      '<p class="stepcap" id="tc-cap" aria-live="polite"></p><div class="chartbox" id="tc-box"></div><div id="tc-steps">'+stepsHtml(pl,pl.steps)+'</div>'+
      (canFlip?'<p class="note"><b>Контроль!</b> '+(pl.center==='K'?'В центре К: VМ = VК + Vρ':'В центре М: VК = VМ + Vρ')+'; Vρ параллелен ЛОД и направлен по движению.</p>':'')+'</div>';}
  else if(r.plot&&r.plot.steps.length)h+='<div class="card"><h2>Решение</h2><p class="muted">В этой задаче планшет не строится — решение расчётом.</p><ol class="steps">'+r.plot.steps.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol></div>';
  $('tc-out').innerHTML=h;
  if(pl&&n){$('tc-prev').onclick=function(){if(P.all){P.all=false;P.step=n;}else if(P.step>1)P.step--;drawStep();};
    $('tc-next').onclick=function(){if(P.all){P.all=false;P.step=1;}else if(P.step<n)P.step++;drawStep();};
    $('tc-all').onclick=function(){P.all=true;P.step=n;drawStep();};
    if($('tc-flip'))$('tc-flip').onclick=function(){P.flip=!P.flip;this.setAttribute('aria-pressed',P.flip?'true':'false');this.textContent=P.flip?'В центре '+(pl.center==='K'?'К':'М'):'В центре '+(pl.center==='K'?'М':'К');$('tc-steps').innerHTML=stepsHtml(pl,PS.stepTexts(pl,P.flip));drawStep();};drawStep();}}
/* список шагов: пояснение расчёта к группе, затем по одному элементу на шаг */
function stepsHtml(E,texts){return E.groups.map(function(g){var h=g.text?'<div class="ctx">'+esc(g.text)+'</div>':'';if(g.to>=g.from){h+='<ol class="steps" start="'+g.from+'">';for(var i=g.from;i<=g.to;i++)h+='<li id="tc-s'+i+'">'+esc(texts[i-1])+'</li>';h+='</ol>';}return h;}).join('');}
function drawStep(){var pl=P.E,n=pl.items.length,txt=P.flip?PS.stepTexts(pl,true):pl.steps;$('tc-box').innerHTML=PS.svg(pl,P.step,{flip:P.flip,all:P.all,title:P.t.id+'. '+P.t.title});
  $('tc-no').textContent=P.all?'Все шаги ('+n+')':'Шаг '+P.step+' из '+n;$('tc-cap').textContent=P.all?'Все шаги: построение целиком.':'Шаг '+P.step+' из '+n+': '+txt[P.step-1];
  $('tc-all').setAttribute('aria-pressed',P.all?'true':'false');
  for(var i=1;i<=n;i++){var li=$('tc-s'+i);if(li)li.className=P.all?'':(i===P.step?'cur':(i<P.step?'done':''));}if(root.OMSZoom)OMSZoom.enhance($('tc-box'));}
/* отчёты */
function repPlot(t,plot){var E=PS.explode(plot);if(!E.items.length)return '<h2>Решение</h2><ol>'+plot.steps.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol>';
  return '<h2>Решение по шагам</h2>'+E.groups.map(function(g){var h=g.text?'<p class="note">'+esc(g.text)+'</p>':'';if(g.to>=g.from){h+='<ol start="'+g.from+'">';for(var i=g.from;i<=g.to;i++)h+='<li>'+esc(E.steps[i-1])+'</li>';h+='</ol>';}return h;}).join('')+PS.svg(E,E.items.length,{all:true,title:t.title});}
var CSS='body{font-family:Arial,sans-serif;color:#1a2330;margin:24px;max-width:960px}h1{font-family:Georgia,serif;font-size:22px}table{border-collapse:collapse;margin:8px 0}th,td{border:1px solid #c9d3de;padding:4px 8px;text-align:left}tr.big td{background:#f8ecec}.note{border-left:3px solid #1f4e79;padding:6px 10px;background:#eef3f8}svg{max-width:640px;border:1px solid #d5dce3}';
function inputsTable(t,d){return '<table><tbody>'+t.inp.map(function(i){var v=d[i[0]],s;if(TAB[i[2]])s=esc(tableText(v,i[2])).replace(/\n/g,'<br>');else if(i[2]==='sel'){s=v;(i[3]||[]).forEach(function(o){if(o[0]===v)s=o[1];});s=esc(s);}else s=show(v,i[2]);return '<tr><th>'+esc(i[1])+'</th><td>'+s+'</td></tr>';}).join('')+'</tbody></table>';}
function report(t,d,r){var book=bookFor(t,d);return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>'+esc(t.id+'. '+t.title)+'</title><style>'+CSS+'</style></head><body><h1>'+esc(t.id+'. '+t.title)+'</h1><p>Глава '+t.ch+', стр. '+esc(t.page)+' учебника. «Мореплаватель» '+VER+'.</p><h2>Исходные данные</h2>'+inputsTable(t,d)+
  '<h2>Ответ</h2>'+resTable(t,r.R,book)+(t.bookNote?'<p class="note">'+esc(t.bookNote)+'</p>':'')+(r.plot?repPlot(t,r.plot):'')+'</body></html>';}
function variantsDoc(t,rows){var h='<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Варианты: '+esc(t.id)+'</title><style>'+CSS+'.pb{page-break-before:always}</style></head><body><h1>Варианты к задаче '+esc(t.id+'. '+t.title)+'</h1>';
  rows.forEach(function(x,i){h+='<h2>Вариант '+(i+1)+'</h2>'+inputsTable(t,x.d);});h+='<h1 class="pb">Ответы</h1>';
  rows.forEach(function(x,i){h+='<h2>Вариант '+(i+1)+'</h2>'+(x.r.err?'<p>'+esc(x.r.err)+'</p>':resTable(t,x.r.R,null));});return h+'</body></html>';}
/* ---------- запуск ---------- */
function start(){studentInit();teacherInit();var v=$('ver');if(v)v.textContent=VER;}
root.MPApp={navigate:navigate,current:function(){return current;},parse:{num:pnum,time:ptime,check:chk,table:parseTable},close:close,randomVariant:randomVariant,fmtT:fmtT};
start();
})(window);
