/* Зум и панорамирование чертежей. ES5, без внешних библиотек.
   Chromium 50 (NW.js 0.14.7): мышь, колесо, касания; Pointer Events — если есть, иначе запасной вариант. */
(function(root){
'use strict';
function $(el,sel){return el.querySelector(sel);}
function on(el,typ,fn){if(el.addEventListener)el.addEventListener(typ,fn,false);else if(el.attachEvent)el.attachEvent('on'+typ,fn);}
function off(el,typ,fn){if(el.removeEventListener)el.removeEventListener(typ,fn,false);}
function px(e,port){var t=e.touches&&e.touches.length?e.touches[0]:(e.changedTouches&&e.changedTouches.length?e.changedTouches[0]:e);var r=port.getBoundingClientRect();var x=t.clientX,y=t.clientY;if(x==null){x=t.pageX;y=t.pageY;}return {x:x-r.left,y:y-r.top,r:r};}
function tdist(e){var a=e.touches[0],b=e.touches[1],dx=a.clientX-b.clientX,dy=a.clientY-b.clientY;return Math.sqrt(dx*dx+dy*dy)||1;}
function tmid(e,port){var a=e.touches[0],b=e.touches[1],r=port.getBoundingClientRect();return {x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top};}
function parseVB(svg){var v=svg.getAttribute('viewBox')||svg.getAttribute('data-cbox')||'0 0 100 100',p=v.split(/[\s,]+/);return {x:+p[0],y:+p[1],w:+p[2],h:+p[3]};}
function setVB(svg,vb){svg.setAttribute('viewBox',[vb.x,vb.y,vb.w,vb.h].join(' '));}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}

function syncSizes(svg,port){var vb=parseVB(svg),cw=port.clientWidth||420,ch=port.clientHeight||420,u=Math.max(vb.w/cw,vb.h/ch);
  if(!(port.clientWidth>2))u=1;
  /* 1.1.0: на узком экране (телефон) подписи чуть мельче, чтобы не закрывать построение */
  var small=Math.max(0.72,Math.min(1,Math.min(cw,ch)/560));u*=small;
  var ts=svg.querySelectorAll('text'),i,el,want,halo;
  for(i=0;i<ts.length;i++){el=ts[i];want=parseFloat(el.getAttribute('data-fs')||el.getAttribute('font-size')||'16');if(!el.getAttribute('data-fs'))el.setAttribute('data-fs',String(want));el.setAttribute('font-size',(want*u).toFixed(2));
    if(el.getAttribute('stroke')||(el.style&&el.style.stroke)){halo=parseFloat(el.getAttribute('data-halo')||'4');el.setAttribute('data-halo',String(halo));el.setAttribute('stroke-width',(halo*u).toFixed(2));}}
  var cs=svg.querySelectorAll('g.num circle, circle.labdot, g.stepbadge circle');
  for(i=0;i<cs.length;i++){el=cs[i];want=parseFloat(el.getAttribute('data-r')||el.getAttribute('r')||'11');if(!el.getAttribute('data-r'))el.setAttribute('data-r',String(want));el.setAttribute('r',(want*u).toFixed(2));}
}

function labRect(el,pad){var r=el.getBoundingClientRect();pad=pad==null?3:pad;return {l:r.left-pad,t:r.top-pad,r:r.right+pad,b:r.bottom+pad};}
function labHit(a,b,g){g=g==null?2:g;return !(a.r<b.l+g||b.r<a.l+g||a.b<b.t+g||b.b<a.t+g);}
function setLead(svg,el,x,y,ax,ay){var id=el.getAttribute('data-lead-id'),ln,cx,cy,b,d;
  if(!id){ln=el._lead;}else ln=svg.querySelector('line.leader[data-lead-id="'+id+'"]');
  if(!ln){/* nearest leader with same anchor */var all=svg.querySelectorAll('line.leader[data-lead]'),i;
    for(i=0;i<all.length;i++){if(Math.abs(parseFloat(all[i].getAttribute('x1'))-ax)<0.6&&Math.abs(parseFloat(all[i].getAttribute('y1'))-ay)<0.6){ln=all[i];break;}}}
  b=el.getBBox?el.getBBox():null;if(b){cx=b.x+b.width/2;cy=b.y+b.height/2;}else{cx=x;cy=y;}
  d=Math.sqrt((cx-ax)*(cx-ax)+(cy-ay)*(cy-ay));
  if(!ln){if(d>20){ln=document.createElementNS('http://www.w3.org/2000/svg','line');ln.setAttribute('class','leader');ln.setAttribute('data-lead','1');ln.setAttribute('stroke','#5a6b7d');ln.setAttribute('stroke-width','1');ln.setAttribute('vector-effect','non-scaling-stroke');ln.setAttribute('x1',ax);ln.setAttribute('y1',ay);el.parentNode.insertBefore(ln,el);}else return;}
  if(d<=18){if(ln.parentNode)ln.parentNode.removeChild(ln);return;}
  ln.setAttribute('x1',ax);ln.setAttribute('y1',ay);ln.setAttribute('x2',cx.toFixed(1));ln.setAttribute('y2',cy.toFixed(1));
}
function moveLab(el,x,y){var c,t;
  if(el.tagName==='g'||el.tagName==='G'){c=el.querySelector('circle');t=el.querySelector('text');if(c){c.setAttribute('cx',x.toFixed(1));c.setAttribute('cy',y.toFixed(1));}if(t){t.setAttribute('x',x.toFixed(1));t.setAttribute('y',(y+5).toFixed(1));}}
  else{el.setAttribute('x',x.toFixed(1));el.setAttribute('y',y.toFixed(1));}
}
function curLab(el){var c;
  if(el.tagName==='g'||el.tagName==='G'){c=el.querySelector('circle');return {x:parseFloat(c?c.getAttribute('cx'):0),y:parseFloat(c?c.getAttribute('cy'):0)};}
  return {x:parseFloat(el.getAttribute('x')),y:parseFloat(el.getAttribute('y'))};}
function reflowLabs(svg,port){
  var labs=svg.querySelectorAll('[data-lab]'),i,j,k,el,b,ax,ay,ok,dirs,dist,u,vb,cw,ch,placed=[],p,cands,cur,dx,dy,sx,sy,best,nHit,h,sc;
  if(!labs.length)return;
  cw=port.clientWidth||420;ch=port.clientHeight||420;if(!(port.clientWidth>2))return;
  vb=parseVB(svg);u=Math.max(vb.w/cw,vb.h/ch)*Math.max(0.72,Math.min(1,Math.min(cw,ch)/560));var pr=null;try{pr=port.getBoundingClientRect();}catch(e){}
  sc=svg.querySelector('g.scale');if(sc){try{b=labRect(sc);if(b.r-b.l>2&&b.b-b.t>2)placed.push(b);}catch(e){}}
  /* 1.1.0: подписи сетки планшета и точки построения — тоже препятствия для подписей элементов */
  var obs=svg.querySelectorAll('text.blab, g.it circle, g.fx circle');for(i=0;i<obs.length;i++){if(obs[i].tagName.toLowerCase()==='circle'&&parseFloat(obs[i].getAttribute('r'))>16)continue;try{b=labRect(obs[i],0);if(b.r-b.l>0.5&&b.b-b.t>0.5)placed.push(b);}catch(e){}}
  dirs=[[1,-1],[1,0],[1,1],[0,-1],[0,1],[-1,-1],[-1,0],[-1,1],[2,-1],[2,1],[-2,-1],[-2,1],[1,-2],[1,2],[-1,-2],[-1,2]];
  for(i=0;i<labs.length;i++){
    el=labs[i];ax=parseFloat(el.getAttribute('data-ax'));ay=parseFloat(el.getAttribute('data-ay'));
    cur=curLab(el);cands=[{x:cur.x,y:cur.y}];
    for(k=0;k<8;k++){dist=(22+k*18)*u;for(j=0;j<dirs.length;j++)cands.push({x:ax+dirs[j][0]*dist,y:ay+dirs[j][1]*dist});}
    ok=null;best=null;
    for(j=0;j<cands.length;j++){
      moveLab(el,cands[j].x,cands[j].y);
      try{b=labRect(el);}catch(e){b=null;}
      if(!b||b.r-b.l<1||b.b-b.t<1)continue;
      nHit=0;for(p=0;p<placed.length;p++)if(labHit(b,placed[p]))nHit++;
      if(pr&&(b.l<pr.left+2||b.r>pr.right-2||b.t<pr.top+2||b.b>pr.bottom-2))nHit+=3;
      if(nHit===0){ok=cands[j];ok.b=b;break;}
      if(!best||nHit<best.n){best={x:cands[j].x,y:cands[j].y,b:b,n:nHit};}
    }
    if(!ok)ok=best||cands[0];
    moveLab(el,ok.x,ok.y);
    try{b=ok.b||labRect(el);}catch(e){b=null;}
    if(b)placed.push(b);
    setLead(svg,el,ok.x,ok.y,ax,ay);
  }
}

function enhance(box){if(!box||!box.querySelector)return;var svg=box.querySelector('svg.oms-fig')||box.querySelector('svg');if(!svg)return;
  var prev=box._zoom||null;
  if(box.getAttribute('data-z')){/* already: if svg replaced, rebuild */ if(box.querySelector('.zoomport svg')===svg)return;box.removeAttribute('data-z');if(box._zclean)box._zclean();
    var oldp=box.querySelector('.zoomport'),oldb=box.querySelector('.zoombtns');if(oldp&&oldp.parentNode){while(oldp.firstChild)box.appendChild(oldp.firstChild);oldp.parentNode.removeChild(oldp);}if(oldb&&oldb.parentNode)oldb.parentNode.removeChild(oldb);}
  box.setAttribute('data-z','1');box.setAttribute('data-zoom','1');
  var tools=document.createElement('div');tools.className='zoombtns';
  var ruler=svg.getAttribute('data-ruler')||'',step=svg.getAttribute('data-step')||'';
  tools.innerHTML=(step?'<span class="z-step">'+esc(step)+'</span>':'')+
    '<button type="button" class="z-in" aria-label="Увеличить">+</button>'+
    '<button type="button" class="z-out" aria-label="Уменьшить">−</button>'+
    '<button type="button" class="z-fit">Вписать</button>'+
    (ruler?'<span class="z-ruler">'+esc(ruler)+'</span>':'');
  var port=document.createElement('div');port.className='zoomport';
  svg.parentNode.insertBefore(tools,svg);svg.parentNode.insertBefore(port,svg);port.appendChild(svg);
  var fit=parseVB(svg);svg.setAttribute('data-cbox',[fit.x,fit.y,fit.w,fit.h].join(' '));
  var st={k:1,vb:{x:fit.x,y:fit.y,w:fit.w,h:fit.h},fit:fit};
  /* 1.1.0: при переходе к следующему шагу масштаб и сдвиг сохраняются */
  if(prev&&prev.fit&&prev.fit.x===fit.x&&prev.fit.w===fit.w&&prev.fit.h===fit.h){st.k=prev.k;st.vb={x:prev.vb.x,y:prev.vb.y,w:prev.vb.w,h:prev.vb.h};}
  function apply(){setVB(svg,st.vb);box.setAttribute('data-zoom',String(st.k));syncSizes(svg,port);reflowLabs(svg,port);}
  function zoomAt(sx,sy,fac){var pw=port.clientWidth||1,ph=port.clientHeight||1,k=st.k*fac;if(k<0.4)fac=0.4/st.k;if(k>12)fac=12/st.k;k=st.k*fac;if(Math.abs(fac-1)<1e-9)return;
    var u0=st.vb.x+st.vb.w*(sx/pw),v0=st.vb.y+st.vb.h*(sy/ph);st.vb.w/=fac;st.vb.h/=fac;st.vb.x=u0-st.vb.w*(sx/pw);st.vb.y=v0-st.vb.h*(sy/ph);st.k=k;apply();}
  function doFit(){st.k=1;st.vb={x:st.fit.x,y:st.fit.y,w:st.fit.w,h:st.fit.h};apply();}
  function doBtn(fac){zoomAt((port.clientWidth||1)/2,(port.clientHeight||1)/2,fac);}
  tools.querySelector('.z-in').onclick=function(){doBtn(1.35);};
  tools.querySelector('.z-out').onclick=function(){doBtn(1/1.35);};
  tools.querySelector('.z-fit').onclick=function(){doFit();};
  var drag=null,pinch=null;
  function down(e,isT){if(pinch)return;if(!isT&&e.button&&e.button!==0)return;var p=px(e,port);drag={x:p.x,y:p.y,vx:st.vb.x,vy:st.vb.y};if(port.setPointerCapture&&e.pointerId!=null)try{port.setPointerCapture(e.pointerId);}catch(ex){}if(e.preventDefault)e.preventDefault();}
  function move(e,isT){if(pinch)return;if(!drag)return;var p=px(e,port),pw=port.clientWidth||1,ph=port.clientHeight||1,dx=p.x-drag.x,dy=p.y-drag.y;st.vb.x=drag.vx-dx*st.vb.w/pw;st.vb.y=drag.vy-dy*st.vb.h/ph;apply();if(e.preventDefault)e.preventDefault();}
  function up(){drag=null;pinch=null;}
  function wheel(e){var d=e.deltaY!=null?e.deltaY:-(e.wheelDelta||0),p=px(e,port);zoomAt(p.x,p.y,d>0?(1/1.2):1.2);if(e.preventDefault)e.preventDefault();if(e.stopPropagation)e.stopPropagation();return false;}
  function tStart(e){if(e.touches&&e.touches.length===2){drag=null;pinch={d:tdist(e),k:st.k,m:tmid(e,port)};if(e.preventDefault)e.preventDefault();}else if(e.touches&&e.touches.length===1)down(e,true);}
  function tMove(e){if(pinch&&e.touches&&e.touches.length===2){var d=tdist(e),fac=(d/pinch.d),m=tmid(e,port);var target=pinch.k*fac,cur=st.k;if(target>0.4&&target<12){zoomAt(m.x,m.y,target/cur);pinch.d=d;pinch.k=st.k;pinch.m=m;}if(e.preventDefault)e.preventDefault();}else if(drag)move(e,true);}
  function tEnd(e){if(!e.touches||e.touches.length===0){drag=null;pinch=null;}else if(e.touches.length===1){pinch=null;down(e,true);}}
  if(root.PointerEvent){on(port,'pointerdown',function(e){down(e,false);});on(port,'pointermove',function(e){move(e,false);});on(port,'pointerup',up);on(port,'pointercancel',up);}
  else{on(port,'mousedown',function(e){down(e,false);});on(document,'mousemove',function(e){if(drag)move(e,false);});on(document,'mouseup',up);}
  on(port,'touchstart',tStart);on(port,'touchmove',tMove);on(port,'touchend',tEnd);on(port,'touchcancel',up);
  on(port,'wheel',wheel);on(port,'mousewheel',wheel);
  function onRe(){apply();}
  if(root.addEventListener)root.addEventListener('resize',onRe,false);
  box._zclean=function(){if(root.removeEventListener)root.removeEventListener('resize',onRe,false);};
  box._zoom=st;apply();
}
function enhanceAll(rootEl){var scope=rootEl||document,boxes=scope.querySelectorAll?scope.querySelectorAll('.chartbox'):[],i;for(i=0;i<boxes.length;i++)enhance(boxes[i]);}
root.OMSZoom={enhance:enhance,enhanceAll:enhanceAll};
})(this);
