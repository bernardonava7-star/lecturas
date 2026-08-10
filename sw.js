var C = 'eyp-v3-1';
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(C).then(function(c){
    return c.addAll(['./', './index.html', './icon-192.png', './icon-180.png', './manifest.json']);
  }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C;}).map(function(k){return caches.delete(k);}));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  // La página: primero la red (para que las actualizaciones lleguen de inmediato),
  // y si no hay internet, lo que esté guardado. Todo lo demás: caché primero.
  if(e.request.mode === 'navigate' || (e.request.headers.get('accept')||'').indexOf('text/html') >= 0){
    e.respondWith(
      fetch(e.request).then(function(n){
        if(n && n.ok){ var cl = n.clone(); caches.open(C).then(function(c){c.put(e.request, cl);}); }
        return n;
      }).catch(function(){
        return caches.match(e.request).then(function(r){ return r || caches.match('./index.html'); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function(r){
      var red = fetch(e.request).then(function(n){
        if(n && n.ok){ var cl = n.clone(); caches.open(C).then(function(c){c.put(e.request, cl);}); }
        return n;
      }).catch(function(){ return r || caches.match('./index.html'); });
      return r || red;
    })
  );
});
