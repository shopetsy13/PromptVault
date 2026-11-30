var CACHE="emoji-mosaic-v4";
var FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","privacy.html","terms.html","contact.html"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}));
  self.skipWaiting();
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
function fromCache(req){
  return caches.match(req,{ignoreSearch:true}).then(function(m){return m||caches.match("index.html");});
}
// Online: fetch fresh copy (so updates arrive). Offline or slow (>3s): use the saved copy.
self.addEventListener("fetch",function(e){
  var req=e.request;
  if(req.method!=="GET"||new URL(req.url).origin!==self.location.origin)return;
  e.respondWith(new Promise(function(resolve){
    var done=false;
    var timer=setTimeout(function(){fromCache(req).then(function(m){if(m&&!done){done=true;resolve(m);}});},3000);
    fetch(req).then(function(r){
      clearTimeout(timer);
      var copy=r.clone();
      caches.open(CACHE).then(function(c){c.put(req,copy);});
      if(!done){done=true;resolve(r);}
    }).catch(function(){
      clearTimeout(timer);
      fromCache(req).then(function(m){if(!done){done=true;resolve(m||Response.error());}});
    });
  }));
});
