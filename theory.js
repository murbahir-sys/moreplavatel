/* Вкладка «Теория»: полная теория Верещагина 2019 (17 частей, 57 тем, 139 рисунков, 473 формулы).
   Выбор тем кнопками, каждая тема — отдельная страница с навигацией назад/вперёд и просмотром рисунков. ES5. */
(function(root){
'use strict';
var doc=root.document;
function $(id){return doc.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

var DATA=null,BYID={},ORDER=[],curId=null,searchQ='',lbEl=null;

function initData(){
  if(DATA)return true;
  DATA=root.MPTheoryData||null;
  if(!DATA||!DATA.topics)return false;
  BYID={};ORDER=[];
  for(var i=0;i<DATA.topics.length;i++){
    var t=DATA.topics[i];
    BYID[t.id]=t;
    ORDER.push(t.id);
  }
  return true;
}

function closeLightbox(){
  if(lbEl&&lbEl.parentNode)lbEl.parentNode.removeChild(lbEl);
  lbEl=null;
}

function openLightbox(src,cap){
  closeLightbox();
  var d=doc.createElement('div');
  d.className='t-lb';
  d.setAttribute('role','dialog');
  d.setAttribute('aria-modal','true');
  d.innerHTML='<div class="t-lb-in"><button type="button" class="btn sec t-lb-close" aria-label="Закрыть">✕ Закрыть</button>'+
    '<div class="t-lb-imgwrap"><img src="'+esc(src)+'" alt="'+esc(cap||'')+'"></div>'+
    (cap?'<p class="t-lb-cap">'+esc(cap)+'</p>':'')+'</div>';
  d.onclick=function(e){if(e.target===d||e.target.className.indexOf('t-lb-close')>=0)closeLightbox();};
  doc.body.appendChild(d);
  lbEl=d;
}

function renderIndex(box){
  curId=null;
  var q=searchQ.trim().toLowerCase();
  var h='<div class="th-head"><div class="th-intro"><h2>Теория — основы тактического маневрирования</h2>'+
    '<p class="muted">Полный курс по учебнику С. А. Верещагина (2019): 12 глав, условные обозначения, приложение, 139 рисунков и 473 формулы. Выберите тему кнопкой — она откроется на отдельной странице.</p></div>'+
    '<div class="th-search"><label class="sr-only" for="th-q">Поиск по темам</label>'+
    '<input id="th-q" type="search" class="inp" placeholder="Фильтр по названию темы..." value="'+esc(searchQ)+'"></div></div>';
  var shown=0;
  for(var gi=0;gi<DATA.groups.length;gi++){
    var grp=DATA.groups[gi],btns='';
    for(var j=0;j<grp.ids.length;j++){
      var tp=BYID[grp.ids[j]];
      if(!tp)continue;
      if(q&&tp.title.toLowerCase().indexOf(q)<0&&grp.g.toLowerCase().indexOf(q)<0)continue;
      shown++;
      btns+='<button type="button" class="th-btn" data-tid="'+esc(tp.id)+'">'+
        (tp.num?'<span class="th-num">'+esc(tp.num)+'</span>':'')+
        '<span class="th-lbl">'+esc(tp.num&&tp.title.indexOf(tp.num)===0?tp.title.slice(tp.num.length).replace(/^.?s*/,''):tp.title)+'</span></button>';
    }
    if(btns){
      h+='<section class="th-grp"><h3 class="th-gt">'+esc(grp.g)+'</h3><div class="th-grid">'+btns+'</div></section>';
    }
  }
  if(!shown){
    h+='<p class="muted empty">По запросу «'+esc(searchQ)+'» тем не найдено.</p>';
  }
  box.innerHTML=h;
  var qi=$('th-q');
  if(qi){
    qi.oninput=function(){searchQ=qi.value;renderIndex(box);var nq=$('th-q');if(nq){nq.focus();nq.setSelectionRange(nq.value.length,nq.value.length);}};
  }
  var bs=box.querySelectorAll('[data-tid]');
  for(var k=0;k<bs.length;k++){
    bs[k].onclick=function(){openTopic(this.getAttribute('data-tid'));};
  }
}

function renderBlock(b){
  if(b.t==='p')return '<p class="th-p">'+esc(b.x)+'</p>';
  if(b.t==='l')return '<p class="th-lab">'+esc(b.x)+'</p>';
  if(b.t==='h'){
    var tag=b.lv===4?'h4':'h3';
    return '<'+tag+' class="th-sub">'+esc(b.x)+'</'+tag+'>';
  }
  if(b.t==='fig'||b.t==='tbl'){
    return '<figure class="th-fig'+(b.t==='tbl'?' th-tbl':'')+'">'+
      '<button type="button" class="th-imgbtn" data-zoom="'+esc(b.f)+'" data-cap="'+esc(b.c||'')+'" title="Нажмите, чтобы увеличить">'+
      '<img src="'+esc(b.f)+'" alt="'+esc(b.c||'Рисунок')+'" loading="lazy"></button>'+
      (b.c?'<figcaption>'+esc(b.c)+'</figcaption>':'')+'</figure>';
  }
  if(b.t==='fml'){
    return '<div class="th-fml"><img src="'+esc(b.f)+'" alt="'+esc(b.x||'Формула')+'" loading="lazy"></div>';
  }
  return '';
}

function openTopic(id){
  var box=$('th-panel');if(!box||!initData())return;
  var tp=BYID[id];if(!tp){renderIndex(box);return;}
  curId=id;
  var idx=ORDER.indexOf(id);
  var prev=idx>0?ORDER[idx-1]:null;
  var next=idx>=0&&idx<ORDER.length-1?ORDER[idx+1]:null;
  function navBar(cls){
    return '<div class="th-nav '+cls+'">'+
      '<button type="button" class="btn sec th-back">← К темам</button>'+
      '<div class="th-pager">'+
      '<button type="button" class="btn sec th-prev"'+(prev?'':' disabled')+'>‹ Назад</button>'+
      '<span class="th-pos">'+(idx+1)+' / '+ORDER.length+'</span>'+
      '<button type="button" class="btn sec th-next"'+(next?'':' disabled')+'>Далее ›</button>'+
      '</div></div>';
  }
  var body='';
  for(var i=0;i<tp.blocks.length;i++)body+=renderBlock(tp.blocks[i]);
  box.innerHTML='<article class="th-art">'+navBar('top')+
    '<header class="th-ah"><p class="th-crumb">'+esc(tp.g)+'</p><h2>'+esc(tp.title)+'</h2></header>'+
    '<div class="th-body">'+body+'</div>'+
    navBar('bot')+'</article>';
  var backs=box.querySelectorAll('.th-back');
  for(var i=0;i<backs.length;i++)backs[i].onclick=function(){renderIndex(box);root.scrollTo(0,0);};
  var prevs=box.querySelectorAll('.th-prev');
  for(var i=0;i<prevs.length;i++)prevs[i].onclick=function(){if(prev){openTopic(prev);root.scrollTo(0,0);}};
  var nexts=box.querySelectorAll('.th-next');
  for(var i=0;i<nexts.length;i++)nexts[i].onclick=function(){if(next){openTopic(next);root.scrollTo(0,0);}};
  var zooms=box.querySelectorAll('[data-zoom]');
  for(var i=0;i<zooms.length;i++)zooms[i].onclick=function(){openLightbox(this.getAttribute('data-zoom'),this.getAttribute('data-cap'));};
  root.scrollTo(0,0);
}

doc.addEventListener('keydown',function(e){if(e.key==='Escape'&&lbEl)closeLightbox();});

root.MPTheory={
  show:function(id){
    var box=$('th-panel');if(!box)return;
    if(!initData()){box.innerHTML='<p class="muted">Данные теории не загружены.</p>';return;}
    if(id&&BYID[id])openTopic(id);
    else if(curId&&BYID[curId])openTopic(curId);
    else renderIndex(box);
  },
  index:function(){var box=$('th-panel');if(box&&initData())renderIndex(box);},
  open:openTopic,
  count:function(){return initData()?ORDER.length:0;}
};
})(typeof window!=='undefined'?window:global);
