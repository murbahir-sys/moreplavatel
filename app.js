/* «Мореплаватель» — интерфейс. ES5 (NW.js 0.14.7 / Chromium 50, старый WebView). */
(function(root){
'use strict';
var doc=root.document,G=root.MPG,T=root.MPT,PS=root.MPPlotSVG,VER='2.0.0';
function $(id){return doc.getElementById(id);}
function each(a,f){for(var i=0;i<a.length;i++)f(a[i],i);}
var esc=PS.esc;
var CH={1:'Основы относительного движения',2:'Основные элементы маневрирования (ОЭМ)',3:'Определение элементов движения цели',4:'Расхождение с кораблями',5:'Занятие и сохранение позиции',6:'Учёт циркуляции',7:'Быстроходный объект манёвра',8:'Уклонение от противника',9:'Вероятные параметры движения цели',10:'Повороты строя',11:'Разведка по заданному направлению',12:'Слежение'};
var UNITS={c:'°',q:'°',v:'уз',w:'кбт/мин',d:'кбт',t:'мин',T:'ЧЧ:ММ',r:'°/мин',n:''};
var TAB={obs:['t, мин','П, °','Д, кбт'],obsT:['Т, ЧЧ:ММ','П, °','Д, кбт'],brg:['t, мин','П, °'],legs:['с t, мин','КМ, °','VМ, уз'],rep:['Т, мин','φ, °','λ, °','М, кбт']};
var TOL0={c:1,d:1,v:0.5,t:1};
/* ---------- навигация: «Задачи» (решебник) и «Теория» ---------- */
var PAGES=['tasks','theory'],current='tasks';
function navigate(id){if(PAGES.indexOf(id)<0)id='tasks';current=id;each(PAGES,function(s){$(s).className=s===id?'':'hidden';});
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
/* ---------- сравнение с учебником ---------- */
function close(ty,a,b,tl){if(typeof b==='string')return String(a)===b;var e;switch(ty){case 'c':case 'q':return Math.abs(G.n180(a-b))<=tl.c+1e-9;case 'd':return Math.abs(a-b)<=tl.d+1e-9;case 'v':return Math.abs(a-b)<=tl.v+1e-9;
  case 'w':return Math.abs(a-b)<=tl.v/6+0.005;case 't':return Math.abs(a-b)<=tl.t+1e-9;case 'T':e=Math.abs(a-b)%1440;return Math.min(e,1440-e)<=tl.t+1e-9;case 'r':return Math.abs(a-b)<=Math.max(0.1,Math.abs(b)*0.05);default:return Math.abs(a-b)<=Math.max(0.05,Math.abs(b)*0.02);}}
function bookFor(t,d){var n=t.exs?t.exs.length:1;for(var k=0;k<n;k++){var e=exOf(t,k);if(e.d&&JSON.stringify(e.d)===JSON.stringify(d))return e.book||null;}return null;}
function diff(ty,a,b){if(a==null||b==null||typeof a==='string'||typeof b==='string')return '';var x=(ty==='c'||ty==='q')?G.n180(a-b):(ty==='T'?G.n180((a-b)/4)*4:a-b);return G.fx(x,ty==='w'?2:1);}
/* таблица ответа — для печати */
function resTable(t,R,book){var h='<table class="res"><thead><tr><th scope="col" class="l">Величина</th><th scope="col">Точный расчёт</th>'+(book?'<th scope="col">Учебник</th><th scope="col">Разность</th>':'')+'</tr></thead><tbody>';
  t.out.forEach(function(o){var v=R[o[0]],b=book?book[o[0]]:null,dd=book?diff(o[2],v,b):'',big=false;if(book&&b!=null&&typeof v==='number')big=!close(o[2],v,b,TOL0);
    h+='<tr'+(big?' class="big"':'')+'><th scope="row" class="l">'+esc(o[1])+'</th><td>'+show(v,o[2],1)+'</td>'+(book?'<td>'+(b==null?'—':show(b,o[2]))+'</td><td>'+dd+(big?' (больше допуска)':'')+'</td>':'')+'</tr>';});
  return h+'</tbody></table>';}
/* ---------- решебник ---------- */
/* ---------- решебник (v2.0.0: 32 типа задач без деления по главам) ---------- */
var P={t:null,i:0,r:null,d:null,E:null,step:0,all:true,flip:false,ex:0,filterBlock:0};

function buildTaskOptions(filterBlock){
  var b1='',b2='';
  T.forEach(function(t,i){
    if(filterBlock===1&&t.block!==1)return;
    if(filterBlock===2&&t.block!==2)return;
    var opt='<option value="'+i+'">'+esc(t.id+'. '+t.title)+'</option>';
    if(t.block===1)b1+=opt; else b2+=opt;
  });
  var h='';
  if(b1)h+='<optgroup label="Блок 1. Задачи по практикуму (14)">'+b1+'</optgroup>';
  if(b2)h+='<optgroup label="Блок 2. Дополнительные темы из учебника (18)">'+b2+'</optgroup>';
  return h;
}

function tasksInit(){
  var box=$('tk-panel');
  box.innerHTML=
   '<div class="card pick">'+
    '<div class="pick-top">'+
     '<div class="blk-tabs" role="group" aria-label="Фильтр блока">'+
      '<button type="button" class="blk-tab on" data-blk="0">Все (32)</button>'+
      '<button type="button" class="blk-tab" data-blk="1">Практикум (14)</button>'+
      '<button type="button" class="blk-tab" data-blk="2">Учебник (18)</button>'+
     '</div>'+
    '</div>'+
    '<div class="pick-row">'+
     '<div class="el tk"><label class="lab" for="tk-task">Тип задачи</label><select id="tk-task"></select></div>'+
    '</div>'+
   '</div>'+
   '<div class="cols">'+
    '<div class="col col-in"><div class="card" id="tk-cond">'+
     '<h2 id="tk-title"></h2><div id="tk-head"></div>'+
     '<h3 class="sub">Дано</h3><div id="tk-form"></div>'+
     '<div class="btns" id="tk-exb"></div>'+
     '<p class="find" id="tk-find"></p>'+
     '<div class="btns main"><button class="btn" id="tk-go" type="button">Решить</button><button class="btn sec" id="tk-print" type="button">Печать решения</button></div>'+
     '<div class="btns small"><button class="btn sec" id="tk-save" type="button">Сохранить данные</button><button class="btn sec" id="tk-load" type="button">Открыть данные</button></div>'+
     '<p class="status" id="tk-status" role="status" aria-live="polite"></p>'+
    '</div></div>'+
    '<div class="col col-out"><div class="card ans" id="tk-ans"></div></div>'+
   '</div><div id="tk-sol"></div>';

  function refreshSelect(keepId){
    var sel=$('tk-task');
    sel.innerHTML=buildTaskOptions(P.filterBlock);
    var target=-1;
    if(keepId!=null){
      for(var k=0;k<sel.options.length;k++)if(+sel.options[k].value===keepId){target=keepId;break;}
    }
    if(target<0&&sel.options.length)target=+sel.options[0].value;
    if(target>=0){sel.value=String(target);tkSet(target);}
  }

  each(box.querySelectorAll('.blk-tab'),function(b){
    b.onclick=function(){
      P.filterBlock=+this.getAttribute('data-blk');
      each(box.querySelectorAll('.blk-tab'),function(x){x.className='blk-tab'+(+x.getAttribute('data-blk')===P.filterBlock?' on':'');});
      refreshSelect(P.i);
    };
  });

  $('tk-task').onchange=function(){tkSet(+this.value);};
  $('tk-go').onclick=tkSolve;
  $('tk-print').onclick=printSolution;
  $('tk-save').onclick=function(){var d=readForm('tk-',P.t);if(!d){status('tk-status','Исправьте поля, отмеченные красным.',1);return;}saveFile('dannye-'+P.t.id+'.json',variantJSON(P.t,d));status('tk-status','Данные сохранены.');};
  $('tk-load').onclick=function(){loadFile(function(o,err){if(err||!o||!o.task){status('tk-status',err||'Это не файл с данными задачи.',1);return;}var i=-1;T.forEach(function(t,k){if(t.id===o.task)i=k;});if(i<0){status('tk-status','Задача не найдена.',1);return;}selectTask(i,o.data);tkSolve();});};
  refreshSelect(0);
}

function selectTask(i,d){
  if(P.filterBlock!==0&&T[i].block!==P.filterBlock){
    P.filterBlock=0;
    each(doc.querySelectorAll('.blk-tab'),function(x){x.className='blk-tab'+(+x.getAttribute('data-blk')===0?' on':'');});
    $('tk-task').innerHTML=buildTaskOptions(0);
  }
  $('tk-task').value=String(i);
  tkSet(i,d);
}

function headHtml(t){
  var blk=t.block===1?'Блок 1 · Практикум':'Блок 2 · Учебник'+(t.theme?' · '+esc(t.theme):'');
  return '<p class="muted"><span class="blk-pill blk-'+t.block+'">'+blk+'</span></p>';
}

function ansEmpty(){
  return '<h2>Ответ</h2><p class="muted empty">Нажмите «Решить» — здесь появится точный расчёт и справочное значение из источника.</p>';
}

function tkSet(i,d){
  var t=T[i];P.t=t;P.i=i;P.r=null;P.E=null;P.flip=false;
  $('tk-title').textContent=t.id+'. '+t.title;
  $('tk-head').innerHTML=headHtml(t);
  $('tk-form').innerHTML=formHtml('tk-',t);
  $('tk-find').innerHTML='<b>Найти:</b> '+t.out.map(function(o){return esc(o[1]);}).join(', ')+'.';
  $('tk-exb').innerHTML=exButtons('tk-',t)+'<button class="btn sec" type="button" id="tk-rnd">Случайный вариант</button>';
  each($('tk-exb').querySelectorAll('[data-ex]'),function(b){b.onclick=function(){P.ex=+b.getAttribute('data-ex');fillForm('tk-',t,exOf(t,P.ex).d);tkSolve();};});
  $('tk-rnd').onclick=function(){P.ex=-1;fillForm('tk-',t,randomVariant(t));tkSolve();};
  P.ex=0;fillForm('tk-',t,d||exOf(t,0).d);if(d)P.ex=-1;
  $('tk-ans').innerHTML=ansEmpty();$('tk-sol').innerHTML='';status('tk-status','');
}

function unitSplit(h){var m=/^(.*\d)\s(\S+)$/.exec(h);return m?m[1]+'<span class="m-u"> '+m[2]+'</span>':h;}

function ansHtml(t,R,book){
  var src=t.srcLabel||(t.block===1?'Практикум':'Учебник');
  var nb=0,h='',groups=[],gmap={};
  t.out.forEach(function(o){
    var m=/^(\d+)\.\s*(.*)$/.exec(o[1]),key=m?m[1]:'',lab=m?m[2]:o[1];
    if(!gmap.hasOwnProperty(key)){gmap[key]={key:key,rows:[],nb:0,sum:[]};groups.push(gmap[key]);}
    var v=R[o[0]],b=book?book[o[0]]:null,big=false,dd='';
    if(book&&b!=null&&typeof v==='number'){big=!close(o[2],v,b,TOL0);dd=diff(o[2],v,b);}
    if(big){nb++;gmap[key].nb++;}
    var sv=show(v,o[2],1);gmap[key].sum.push(esc(lab)+' '+sv);
    gmap[key].rows.push('<div class="metric'+(big?' big':'')+'"><div class="m-lab">'+esc(lab)+'</div><div class="m-val">'+unitSplit(sv)+'</div>'+
      (book&&b!=null?'<div class="m-book"><span class="m-bw">'+esc(src)+': </span>'+show(b,o[2])+(dd?' · Δ '+dd:'')+'</div>':(book?'<div class="m-book m-nob">—</div>':''))+'</div>');
  });
  var grouped=groups.length>1||(groups.length===1&&groups[0].key!=='');
  if(!grouped)h='<div class="metrics">'+groups[0].rows.join('')+'</div>';
  else{
    h='<div class="ans-tools"><button type="button" class="btn-sm" id="tk-exp" data-open="0">Развернуть все</button></div>';
    groups.forEach(function(g){
      var sum=g.sum.join(' · ');
      h+='<details class="agrp'+(g.nb?' agrp-warn':'')+'" open><summary><span class="ag-no">'+(g.key?g.key+'.':'Общие')+'</span><span class="ag-sum">'+sum+'</span>'+(g.nb?'<span class="ag-chip">Δ '+g.nb+'</span>':'')+'</summary><div class="metrics">'+g.rows.join('')+'</div></details>';
    });
  }
  var top='<div class="ans-hd"><h2>Ответ</h2><span class="ans-sub">Точный расчёт и значение источника ('+esc(src)+')</span></div>';
  var sum=book?(nb?'<p class="ds-warn">Отличия от значения источника ('+esc(src)+') сверх допуска: '+nb+' (выделены оранжевым; показаны оба значения).</p>':'<p class="ds-okline">Совпадает с '+esc(src.toLowerCase())+'ом в пределах допуска (1°, 1 кбт, 0,5 уз, 1 мин).</p>'):
    '<p class="muted">Пользовательские данные: эталонного ответа источника нет.</p>';
  return top+h+sum;
}

function narrow(){return (window.innerWidth||document.documentElement.clientWidth||1280)<700;}
function ansWire(){
  var ds=$('tk-ans').querySelectorAll('details.agrp'),b=$('tk-exp');if(!ds.length)return;
  function setAll(o){for(var j=0;j<ds.length;j++){if(o)ds[j].setAttribute('open','');else ds[j].removeAttribute('open');}b.setAttribute('data-open',o?'1':'0');b.textContent=o?'Свернуть все':'Развернуть все';}
  setAll(!narrow());b.onclick=function(){setAll(b.getAttribute('data-open')!=='1');};
}
function timesHtml(E){var ts=PS.times?PS.times(E):[];if(!ts.length)return '';return '<div class="ptimes"><h3>Точки и время</h3><ul>'+ts.map(function(x){return '<li><b>'+esc(x.name)+'</b> '+esc(x.time)+'</li>';}).join('')+'</ul></div>';}
function legendHtml(E){return '<ul class="legend" aria-label="Легенда">'+PS.legend(E).map(function(l){return '<li><svg width="34" height="14" aria-hidden="true" focusable="false">'+(l.glow?'<line x1="3" y1="7" x2="31" y2="7" stroke="'+l.glow+'" stroke-width="11" stroke-linecap="round"/>':'')+'<line x1="3" y1="7" x2="31" y2="7" stroke="'+l.color+'" stroke-width="3.4"/></svg>'+esc(l.label)+'</li>';}).join('')+'</ul>';}

function tkSolve(){
  var t=P.t,d=readForm('tk-',t);P.r=null;
  if(!d){status('tk-status','Исправьте поля, отмеченные красным.',1);$('tk-ans').innerHTML=ansEmpty();$('tk-sol').innerHTML='';return false;}
  var r;try{r=t.solve(d);}catch(e){r={err:'Ошибка расчёта: '+(e&&e.message||e)};}
  if(r.err){status('tk-status',r.err,1);$('tk-ans').innerHTML=ansEmpty();$('tk-sol').innerHTML='';return false;}
  P.r=r;P.d=d;var book=bookFor(t,d);status('tk-status','Решено.');
  var pl=r.plot?PS.explode(r.plot):null,n=pl?pl.items.length:0;P.E=pl;P.step=n;P.all=true;
  $('tk-ans').innerHTML=ansHtml(t,r.R,book);ansWire();
  var h='';
  if(pl&&n){
    var canFlip=pl.center==='K'||pl.center==='M';
    h='<div class="card sol" id="tk-solcard">'+
      '<div class="sol-hd"><h2>Решение по шагам</h2><span class="ans-sub">Каждый шаг строит один элемент; новый элемент подсвечен.</span></div>'+
      '<div class="btns stepbar" id="tk-bar">'+
       '<button class="btn sec" id="tk-first" type="button">В начало</button>'+
       '<button class="btn sec" id="tk-prev" type="button">‹ Назад</button>'+
       '<span class="stepno" id="tk-no" aria-live="polite"></span>'+
       '<button class="btn sec" id="tk-next" type="button">Далее ›</button>'+
       '<button class="btn sec" id="tk-all" type="button" aria-pressed="true">Показать всё</button>'+
       (canFlip?'<button class="btn sec" id="tk-flip" type="button" aria-pressed="false">В центре '+(pl.center==='K'?'М':'К')+'</button>':'')+
      '</div>'+
      '<div class="step-slider"><label class="sr-only" for="tk-range">Шаг построения</label><input id="tk-range" type="range" min="1" max="'+n+'" value="'+n+'"></div>'+
      '<div class="sol-body"><div class="sol-board"><p class="stepcap" id="tk-cap" aria-live="polite"></p><div class="chartbox" id="tk-box"></div>'+legendHtml(pl)+timesHtml(pl)+'</div>'+
      '<div class="sol-steps" id="tk-steps">'+stepsHtml(pl,pl.steps)+'</div></div>'+
      (canFlip?'<p class="note"><b>Контроль.</b> '+(pl.center==='K'?'В центре К: VМ = VК + Vρ':'В центре М: VК = VМ + Vρ')+'; Vρ параллелен ЛОД и направлен по движению.</p>':'')+'</div>';
  } else if(r.plot&&r.plot.steps.length){
    h='<div class="card sol" id="tk-solcard"><h2>Решение</h2><ol class="steps">'+r.plot.steps.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol></div>';
  }
  $('tk-sol').innerHTML=h;
  if(pl&&n){
    $('tk-first').onclick=function(){P.all=false;P.step=1;drawStep();};
    $('tk-prev').onclick=function(){if(P.all){P.all=false;P.step=n;}else if(P.step>1)P.step--;drawStep();};
    $('tk-next').onclick=function(){if(P.all){P.all=false;P.step=1;}else if(P.step<n)P.step++;drawStep();};
    $('tk-all').onclick=function(){P.all=true;P.step=n;drawStep();};
    $('tk-range').oninput=function(){P.all=false;P.step=+this.value;drawStep();};
    $('tk-bar').onkeydown=function(e){var k=e.keyCode;if(k===37){$('tk-prev').onclick();e.preventDefault();}else if(k===39){$('tk-next').onclick();e.preventDefault();}};
    each($('tk-steps').querySelectorAll('li[data-k]'),function(li){li.onclick=function(){P.all=false;P.step=+li.getAttribute('data-k');drawStep();};});
    if($('tk-flip'))$('tk-flip').onclick=function(){P.flip=!P.flip;this.setAttribute('aria-pressed',P.flip?'true':'false');this.textContent=P.flip?'В центре '+(pl.center==='K'?'К':'М'):'В центре '+(pl.center==='K'?'М':'К');$('tk-steps').innerHTML=stepsHtml(pl,PS.stepTexts(pl,P.flip));
      each($('tk-steps').querySelectorAll('li[data-k]'),function(li){li.onclick=function(){P.all=false;P.step=+li.getAttribute('data-k');drawStep();};});drawStep();};
    drawStep();
  }
  return true;
}

function stepsHtml(E,texts){return E.groups.map(function(g){var h=g.text?'<div class="ctx">'+esc(g.text)+'</div>':'';if(g.to>=g.from){h+='<ol class="steps" start="'+g.from+'">';for(var i=g.from;i<=g.to;i++)h+='<li id="tk-s'+i+'" data-k="'+i+'">'+esc(texts[i-1])+'</li>';h+='</ol>';}return h;}).join('');}

function drawStep(){
  var pl=P.E,n=pl.items.length,txt=P.flip?PS.stepTexts(pl,true):pl.steps;
  $('tk-box').innerHTML=PS.svg(pl,P.step,{flip:P.flip,all:P.all,title:P.t.id+'. '+P.t.title});
  $('tk-no').textContent=P.all?'Показано всё ('+n+')':'Шаг '+P.step+' из '+n;
  $('tk-cap').innerHTML=P.all?'<b>Показано всё:</b> построение целиком.':'<b>Шаг '+P.step+' из '+n+':</b> '+esc(txt[P.step-1]);
  $('tk-all').setAttribute('aria-pressed',P.all?'true':'false');
  $('tk-prev').disabled=!P.all&&P.step<=1;
  $('tk-next').disabled=!P.all&&P.step>=n;
  if($('tk-range'))$('tk-range').value=String(P.step);
  for(var i=1;i<=n;i++){var li=$('tk-s'+i);if(li)li.className=P.all?'':(i===P.step?'cur':(i<P.step?'done':''));}
  var cur=!P.all&&$('tk-s'+P.step),sb=$('tk-steps');if(cur&&sb&&sb.scrollHeight>sb.clientHeight+4){sb.scrollTop=Math.max(0,cur.offsetTop-sb.offsetTop-sb.clientHeight/3);}
  if(root.OMSZoom)OMSZoom.enhance($('tk-box'));
}

function printSolution(){
  if(!tkSolve())return;
  var html=report(P.t,P.d,P.r);P.lastPrint=html;
  try{if(root.AndroidFiles&&AndroidFiles.save){saveFile('reshenie-'+P.t.id+'.html',html,'text/html');status('tk-status','Решение сохранено в файл для печати.');return;}}catch(e){}
  if(typeof root.MPPrintHook==='function'){root.MPPrintHook(html);status('tk-status','Открыто окно печати.');return;}
  try{var old=$('print-frame');if(old)old.parentNode.removeChild(old);var f=doc.createElement('iframe');f.id='print-frame';f.setAttribute('aria-hidden','true');f.setAttribute('tabindex','-1');f.style.cssText='position:absolute;width:0;height:0;border:0;left:-9999px;top:0';doc.body.appendChild(f);
    var w=f.contentWindow;w.document.open();w.document.write(html);w.document.close();setTimeout(function(){try{w.focus();w.print();}catch(e){saveFile('reshenie-'+P.t.id+'.html',html,'text/html');}},250);status('tk-status','Открыто окно печати.');}
  catch(e){saveFile('reshenie-'+P.t.id+'.html',html,'text/html');status('tk-status','Решение сохранено в файл для печати.');}
}

function repPlot(t,plot){var E=PS.explode(plot);if(!E.items.length)return '<h2>Решение</h2><ol>'+plot.steps.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol>';
  return '<h2>Решение по шагам</h2>'+E.groups.map(function(g){var h=g.text?'<p class="note">'+esc(g.text)+'</p>':'';if(g.to>=g.from){h+='<ol start="'+g.from+'">';for(var i=g.from;i<=g.to;i++)h+='<li>'+esc(E.steps[i-1])+'</li>';h+='</ol>';}return h;}).join('')+PS.svg(E,E.items.length,{all:true,title:t.title})+'<ul class="lg">'+PS.legend(E).filter(function(l){return l.key!=='new';}).map(function(l){return '<li><i style="background:'+l.color+'"></i>'+esc(l.label)+'</li>';}).join('')+'</ul>';}
var CSS='body{font-family:"IBM Plex Sans","Segoe UI",Tahoma,Arial,sans-serif;color:#152232;margin:24px;max-width:960px;font-size:15px;line-height:1.45}h1{font-size:22px;margin:0 0 4px}h2{font-size:18px;margin:18px 0 6px}table{border-collapse:collapse;margin:8px 0}th,td{border:1px solid #c9d3de;padding:4px 8px;text-align:left}td{font-feature-settings:"tnum" 1}tr.big td{background:#fff4e5}.note{border-left:3px solid #0b5fa5;padding:6px 10px;background:#eef2f6}svg.oms-fig{width:640px;height:640px;max-width:100%;border:1px solid #d5dde6;page-break-inside:avoid}ul.lg{list-style:none;padding:0;margin:6px 0}ul.lg li{display:inline-block;margin:0 14px 4px 0}ul.lg i{display:inline-block;width:26px;height:4px;vertical-align:middle;margin-right:6px}.meta{color:#47586b}@page{margin:14mm}';
function inputsTable(t,d){return '<table><tbody>'+t.inp.map(function(i){var v=d[i[0]],s;if(TAB[i[2]])s=esc(tableText(v,i[2])).replace(/\n/g,'<br>');else if(i[2]==='sel'){s=v;(i[3]||[]).forEach(function(o){if(o[0]===v)s=o[1];});s=esc(s);}else s=show(v,i[2]);return '<tr><th>'+esc(i[1])+'</th><td>'+s+'</td></tr>';}).join('')+'</tbody></table>';}
function report(t,d,r){var book=bookFor(t,d),src=t.srcLabel||(t.block===1?'Практикум':'Учебник');return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>'+esc(t.id+'. '+t.title)+'</title><style>'+CSS+'</style></head><body><h1>'+esc(t.id+'. '+t.title)+'</h1><p class="meta">'+(t.block===1?'Блок 1 · Практикум':'Блок 2 · Учебник')+' · «Мореплаватель» '+VER+' · печать решения</p><h2>Исходные данные</h2>'+inputsTable(t,d)+
  '<h2>Ответ</h2>'+resTable(t,r.R,book)+(r.plot?repPlot(t,r.plot):'')+'</body></html>';}

/* ---------- запуск ---------- */
function start(){tasksInit();var v=$('ver');if(v)v.textContent=VER;navigate('tasks');}
root.MPApp={navigate:navigate,solve:tkSolve,select:selectTask,printHtml:function(){return P.lastPrint||'';},current:function(){return current;},parse:{num:pnum,time:ptime,check:chk,table:parseTable},close:close,randomVariant:randomVariant,fmtT:fmtT};
start();
})(window);
