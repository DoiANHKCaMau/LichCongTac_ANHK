/* Service worker trang khởi động LCT-ANHK_CM: lưu sẵn trang + biểu tượng; nhận thông báo đẩy (Firebase). Không lưu dữ liệu cán bộ. */
var CACHE = 'lct-start-v1106';
var FILES = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon.png', './canghk.webp', './logo-xnc.webp', './canghk_m.webp', './trongdong.webp', './icon-maskable-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function(x){return x.indexOf('lct-start-')===0&&x!==CACHE;}).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  // Chỉ các tài nguyên khởi động tĩnh. Không lưu API, dữ liệu nghiệp vụ hoặc iframe.
  if(!FILES.some(function(f){return new URL(f,location.href).href===u.href;}))return;
  e.respondWith(fetch(e.request).then(function(r){
    if(!r.ok)return r;var copy=r.clone();return caches.open(CACHE).then(function(c){return c.put(e.request,copy);}).then(function(){return r;},function(){return r;});
  }).catch(function(){return caches.match(e.request).then(function(r){return r||new Response('Không có kết nối. Vui lòng thử lại.',{status:503,headers:{'Content-Type':'text/plain;charset=UTF-8'}});});}));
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
  var link=(e.notification.data&&e.notification.data.link)||'';if(!/^(home|mine|week|live|leave|lists|stats|flights|fdata|away|notes|book|holidays|rules|accounts|config|more)$/.test(link))link='';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if(!list[i].url.startsWith(self.registration.scope))continue;list[i].postMessage({ type: 'lct-open', link: link }); return list[i].focus(); }
    return self.clients.openWindow('./' + (link ? '#' + link : ''));
  }));
});
