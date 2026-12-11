/* Bộ lưu offline của app "Dịu mắt – Luyện não".
   Lần đầu mở app khi có mạng: lưu toàn bộ app vào điện thoại.
   Những lần sau: có mạng thì lấy bản mới nhất (và lưu đè), mất mạng thì dùng bản đã lưu.
   MỖI LẦN SỬA index.html: tăng số PHIEN_BAN bên dưới để điện thoại cập nhật. */
const PHIEN_BAN = 'dmln-v1';
const TEP = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(PHIEN_BAN).then(c => c.addAll(TEP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ds => Promise.all(ds.filter(k => k.startsWith('dmln-') && k !== PHIEN_BAN).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const yc = e.request;
  if (yc.method !== 'GET' || new URL(yc.url).origin !== self.location.origin) return;
  if (yc.mode === 'navigate') {
    // Trang chính: ưu tiên mạng (để có bản mới), mất mạng thì dùng bản đã lưu
    e.respondWith(
      fetch(yc).then(tl => {
        const ban = tl.clone();
        caches.open(PHIEN_BAN).then(c => c.put('./index.html', ban));
        return tl;
      }).catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }
  // Biểu tượng, tệp khai báo: dùng bản đã lưu, chưa có thì lấy mạng
  e.respondWith(caches.match(yc, { ignoreSearch: true }).then(c => c || fetch(yc)));
});
