/* ============================================================
   REPAIR — service worker
   شغلتين في نفس الملف:
   1) كاش الموقع عشان يفتح من غير نت
   2) إشعارات البوش (لما حد يرد أو يقبل الطلب)
   ملاحظة مهمة: لو عملت تعديل كبير في الموقع وغيّرته،
   غيّر رقم VERSION اللي تحت (خليه 2، 3، 4...) عشان المتصفح
   ينزّل نسخة جديدة بدل القديمة.
   ============================================================ */

const VERSION = 'repair-2026-12-12-1';   /* خلي الاسم بيبدأ بـ repair- */
const CACHE_NAME = VERSION;

/* مفتاح البوش العام (نفس اللي في push.js) — بيتحط بعد ما تعمل المفاتيح */
const VAPID_PUBLIC_KEY = 'BIzNHqRE5mveCYvmTo7-zAOXrnAetD2oJFAxScsW7PZI9kU1gzRU5b8_7i2Ap2H2W-DSHGRDApxU3p6w6uLZtsk';

/* الملفات اللي بنخزنها أول مرة */
const PRECACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './pwa.js',
  './push.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

/* ============ 1) التنزيل ============ */
self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    /* كل ملف لوحده، لو واحد ناقص ميكسرش التنزيل */
    await Promise.all(PRECACHE.map(async function (url) {
      try {
        await cache.add(new Request(url, { cache: 'reload' }));
      } catch (e) { /* الملف مش موجود — نتخطاه */ }
    }));
    await self.skipWaiting();
  })());
});

/* ============ 2) التنشيط: نمسح الكاش القديم ============ */
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k.indexOf('repair-') === 0 && k !== CACHE_NAME) return caches.delete(k);
      return null;
    }));
    await self.clients.claim();
  })());
});

/* ============ 3) الطلبات ============ */
/* أي حاجة على سوبابيز أو أي دومين تاني مش بنلمسها خالص:
   المتصفح بيجيبها زي ما هي، فمفيش أي رد محمي بيتخزن. */
function sameOrigin(url) {
  return url.origin === self.location.origin;
}

function isHTML(request, url) {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  if (accept.indexOf('text/html') !== -1) return true;
  const p = url.pathname;
  return p.endsWith('/') || p.endsWith('.html');
}

/* صور وأيقونات وخطوط: من الكاش الأول (مش بتتغير) */
function isStaticImage(url) {
  return /\.(png|jpg|jpeg|webp|gif|svg|ico|woff2?|ttf)$/i.test(url.pathname);
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.status === 200 && fresh.type === 'basic') {
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (e) {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    const fallback = (await cache.match('./index.html')) || (await cache.match('./'));
    if (fallback) return fallback;
    return new Response(
      '<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
      '<body style="font-family:Arial;padding:40px;text-align:center;color:#4C1D95">' +
      '<h2>مفيش نت دلوقتي</h2><p>افتح النت وجرّب تاني.</p></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.status === 200 && fresh.type === 'basic') {
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (e) {
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }

  /* مش نفس الدومين (سوبابيز، جوجل فونتس، jsdelivr...): سيبها للمتصفح */
  if (!sameOrigin(url)) return;

  /* صفحة HTML: من النت الأول، ولو مفيش نت من الكاش */
  if (isHTML(request, url)) {
    event.respondWith(networkFirst(request));
    return;
  }

  /* صور وأيقونات: من الكاش الأول */
  if (isStaticImage(url)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  /* ملفات CSS و JS: من النت الأول كمان، عشان أي تعديل جديد يبان
     على طول مش بعد يوم. الكاش هنا بس للطوارئ وقت انقطاع النت. */
  if (/\.(css|js|webmanifest|json)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(request));
  }
});

/* ============ 4) إشعارات البوش ============ */
self.addEventListener('push', function (event) {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : '' };
  }

  const title = data.title || 'REPAIR';
  const options = {
    body: data.body || '',
    icon: './icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    data: { url: data.url || './' },
    tag: data.tag || 'repair',
    vibrate: [90, 50, 90]
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  const target = (event.notification.data && event.notification.data.url) || './';
  let url;
  try { url = new URL(target, self.registration.scope).href; } catch (e) { url = self.registration.scope; }

  event.waitUntil((async function () {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });

    for (let i = 0; i < all.length; i++) {
      if (all[i].url === url && 'focus' in all[i]) return all[i].focus();
    }
    for (let i = 0; i < all.length; i++) {
      const c = all[i];
      if (c.url.indexOf(self.registration.scope) === 0 && 'navigate' in c) {
        try {
          const opened = await c.navigate(url);
          if (opened && 'focus' in opened) return opened.focus();
        } catch (e) { /* نجرب اللي بعده */ }
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
    return null;
  })());
});

/* لو المتصفح جدّد الاشتراك لوحده، نسجله تاني */
self.addEventListener('pushsubscriptionchange', function (event) {
  event.waitUntil((async function () {
    try {
      const sub = await self.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      all.forEach(function (c) {
        c.postMessage({ type: 'repair-push-resubscribed', subscription: sub.toJSON() });
      });
    } catch (e) { /* مفيش حاجة نقدر نعملها هنا */ }
  })());
});

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = self.atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
/* ============================================================
   REPAIR — service worker
   شغلتين في نفس الملف:
   1) كاش الموقع عشان يفتح من غير نت
   2) إشعارات البوش (لما حد يرد أو يقبل الطلب)
   ملاحظة مهمة: لو عملت تعديل كبير في الموقع وغيّرته،
   غيّر رقم VERSION اللي تحت (خليه 2، 3، 4...) عشان المتصفح
   ينزّل نسخة جديدة بدل القديمة.
   ============================================================ */

const VERSION = 'repair-2026-12-18-1';   /* خلي الاسم بيبدأ بـ repair- */
const CACHE_NAME = VERSION;

/* مفتاح البوش العام (نفس اللي في push.js) — بيتحط بعد ما تعمل المفاتيح */
const VAPID_PUBLIC_KEY = 'BIzNHqRE5mveCYvmTo7-zAOXrnAetD2oJFAxScsW7PZI9kU1gzRU5b8_7i2Ap2H2W-DSHGRDApxU3p6w6uLZtsk';

/* الملفات اللي بنخزنها أول مرة */
const PRECACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './pwa.js',
  './push.js',
  './topbar.js',
  './branding.js',
  './live.js',
  './login.html',
  './signup.html',
  './customer.html',
  './cust-profile.html',
  './technician.html',
  './technician.js',
  './technicians.html',
  './technicians-list.js',
  './tech-profile.html',
  './profile.html',
  './rate.html',
  './center.html',
  './center.js',
  './center-login.html',
  './center-profile.html',
  './admin.html',
  './admin.js',
  './verify-badge.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

/* ============ 1) التنزيل ============ */
self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    /* كل ملف لوحده، لو واحد ناقص ميكسرش التنزيل */
    await Promise.all(PRECACHE.map(async function (url) {
      try {
        await cache.add(new Request(url, { cache: 'reload' }));
      } catch (e) { /* الملف مش موجود — نتخطاه */ }
    }));
    await self.skipWaiting();
  })());
});

/* ============ 2) التنشيط: نمسح الكاش القديم ============ */
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k.indexOf('repair-') === 0 && k !== CACHE_NAME) return caches.delete(k);
      return null;
    }));
    await self.clients.claim();
  })());
});

/* ============ 3) الطلبات ============ */
/* أي حاجة على سوبابيز أو أي دومين تاني مش بنلمسها خالص:
   المتصفح بيجيبها زي ما هي، فمفيش أي رد محمي بيتخزن. */
function sameOrigin(url) {
  return url.origin === self.location.origin;
}

function isHTML(request, url) {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  if (accept.indexOf('text/html') !== -1) return true;
  const p = url.pathname;
  return p.endsWith('/') || p.endsWith('.html');
}

/* صور وأيقونات وخطوط: من الكاش الأول (مش بتتغير) */
function isStaticImage(url) {
  return /\.(png|jpg|jpeg|webp|gif|svg|ico|woff2?|ttf)$/i.test(url.pathname);
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.status === 200 && fresh.type === 'basic') {
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (e) {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    const fallback = (await cache.match('./index.html')) || (await cache.match('./'));
    if (fallback) return fallback;
    return new Response(
      '<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
      '<body style="font-family:Arial;padding:40px;text-align:center;color:#4C1D95">' +
      '<h2>مفيش نت دلوقتي</h2><p>افتح النت وجرّب تاني.</p></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  /* الصور: مطابقة بالمسار الكامل — ignoreSearch كان بيرجّع صورة تانية بنفس الاسم */
  const hit = await cache.match(request);
  if (hit) return hit;
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.status === 200 && fresh.type === 'basic') {
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (e) {
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }

  /* مش نفس الدومين (سوبابيز، جوجل فونتس، jsdelivr...): سيبها للمتصفح */
  if (!sameOrigin(url)) return;

  /* صفحة HTML: من النت الأول، ولو مفيش نت من الكاش */
  if (isHTML(request, url)) {
    event.respondWith(networkFirst(request));
    return;
  }

  /* صور وأيقونات: من الكاش الأول */
  if (isStaticImage(url)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  /* ملفات CSS و JS: من النت الأول كمان، عشان أي تعديل جديد يبان
     على طول مش بعد يوم. الكاش هنا بس للطوارئ وقت انقطاع النت. */
  if (/\.(css|js|webmanifest|json)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(request));
  }
});

/* ============ 4) إشعارات البوش ============ */
self.addEventListener('push', function (event) {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : '' };
  }

  const title = data.title || 'REPAIR';
  const options = {
    body: data.body || '',
    icon: './icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    data: { url: data.url || './' },
    tag: data.tag || 'repair',
    vibrate: [90, 50, 90]
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  const target = (event.notification.data && event.notification.data.url) || './';
  let url;
  try { url = new URL(target, self.registration.scope).href; } catch (e) { url = self.registration.scope; }

  event.waitUntil((async function () {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });

    for (let i = 0; i < all.length; i++) {
      if (all[i].url === url && 'focus' in all[i]) return all[i].focus();
    }
    for (let i = 0; i < all.length; i++) {
      const c = all[i];
      if (c.url.indexOf(self.registration.scope) === 0 && 'navigate' in c) {
        try {
          const opened = await c.navigate(url);
          if (opened && 'focus' in opened) return opened.focus();
        } catch (e) { /* نجرب اللي بعده */ }
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
    return null;
  })());
});

/* لو المتصفح جدّد الاشتراك لوحده، نسجله تاني */
self.addEventListener('pushsubscriptionchange', function (event) {
  event.waitUntil((async function () {
    try {
      const sub = await self.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      all.forEach(function (c) {
        c.postMessage({ type: 'repair-push-resubscribed', subscription: sub.toJSON() });
      });
    } catch (e) { /* مفيش حاجة نقدر نعملها هنا */ }
  })());
});

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = self.atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
