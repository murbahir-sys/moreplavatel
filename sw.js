var CACHE='moreplavatel-v1.0.1';
var PREFIX='moreplavatel-v';
var ASSETS=["./","app.js","assets/crest.webp","assets/icon.ico","assets/icon.png","fonts/IBMPlexSans-Italic.woff2","fonts/IBMPlexSans-Regular.woff2","fonts/IBMPlexSans-SemiBold.woff2","geo.js","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","manifest.webmanifest","plot.js","style.css","tasks1.js","tasks2.js","tasks3.js","tasks4.js","tasks5.js","theory.js","zoom.js"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf(PREFIX)===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var req=e.request;if(req.method!=='GET')return;
  var url=new URL(req.url);if(url.origin!==location.origin)return;
  var fresh=req.mode==='navigate'||/\.(js|html|webmanifest)$/.test(url.pathname)||/\/$/.test(url.pathname);
  function put(res){if(res&&res.ok){var c=res.clone();caches.open(CACHE).then(function(x){x.put(req,c);});}return res;}
  function fromCache(){return caches.open(CACHE).then(function(c){return c.match(req,{ignoreSearch:true}).then(function(r){if(r)return r;if(req.mode==='navigate')return c.match('index.html');return Response.error();});});}
  if(fresh){e.respondWith(fetch(req).then(put).catch(fromCache));}
  else{e.respondWith(fromCache().then(function(r){return (r&&r.type!=='error')?r:fetch(req).then(put);}));}
});
