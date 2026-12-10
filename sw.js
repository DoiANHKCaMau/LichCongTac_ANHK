/* Service worker trang khởi động LCT-ANHK_CM: lưu sẵn trang + biểu tượng; nhận thông báo đẩy (Firebase). Không lưu dữ liệu cán bộ. */
var CACHE='lct-start-v1119';
var SHELL=['./','./index.html','./config.js','./manifest.webmanifest'];
var CRITICAL=['./logo-xnc.webp','./trongdong.webp','./favicon.png'];
var ASSETS=CRITICAL.concat(['./icon-192.png','./icon-512.png','./apple-touch-icon.png','./icon-maskable-512.png','./canghk.webp','./canghk_m.webp','./canghk.jpg','./canghk_m.jpg']);
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.concat(CRITICAL))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('lct-start-')===0&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;
  var match=(a)=>a.some(f=>new URL(f,self.registration.scope).pathname===u.pathname),asset=match(ASSETS),shell=match(SHELL);
  if(!asset&&!shell)return;
  // Explicit static allowlist. Cache no business data, no API or iframe.
  var key=u.origin+u.pathname;
  var offline=()=>new Response('Không có kết nối. Vui lòng thử lại.',{status:503,headers:{'Content-Type':'text/plain;charset=UTF-8'}});
  var fetchAndSave=()=>fetch(e.request).then(r=>{if(r.ok){var copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)).catch(()=>{}));}return r;});
  if(asset){e.respondWith(caches.match(key).then(r=>r||fetchAndSave()).catch(offline));return;}
  e.respondWith(Promise.race([fetchAndSave(),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),3000))]).then(r=>r.ok?r:caches.match(key).then(c=>c||r)).catch(()=>caches.match(key).then(r=>r||offline())));
});
/* Thông báo đẩy: máy chủ gửi gói "data" {title, body, link, badge} */
self.addEventListener('push', function (e) {
  var d = {};
  try { var j = e.data ? e.data.json() : {}; d = j.data || (j.notification ? { title: j.notification.title, body: j.notification.body } : j); } catch (x) { d = { title: 'LCT-ANHK_CM', body: e.data ? e.data.text() : '' }; }
  var n = parseInt(d.badge, 10) || 0;
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'Lịch công tác', { body: d.body || '', icon: 'icon-192.png', badge: 'favicon.png', tag:d.eventId||(d.title||'')+(d.body||'').slice(0,30), data: { link: d.link || '' }, vibrate: [120, 60, 120] }),
    (self.navigator && self.navigator.setAppBadge && n) ? self.navigator.setAppBadge(n).catch(function () { }) : Promise.resolve()
  ]));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var link=(e.notification.data&&e.notification.data.link)||'';if(!/^(home|mine|week|live|leave|tasks|contacts|lists|stats|flights|fdata|away|notes|book|holidays|rules|accounts|config|more)$/.test(link))link='';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if(!list[i].url.startsWith(self.registration.scope))continue;list[i].postMessage({ type: 'lct-open', link: link }); return list[i].focus(); }
    return self.clients.openWindow('./' + (link ? '#' + link : ''));
  }));
});
