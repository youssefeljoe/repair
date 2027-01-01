/* ============================================================
   REPAIR — service worker
   شغلتين في نفس الملف:
   1) كاش الموقع عشان يفتح من غير نت
   2) إشعارات البوش (لما حد يرد أو يقبل الطلب)
   ملاحظة مهمة: لو عملت تعديل كبير في الموقع وغيّرته،
   غيّر رقم VERSION اللي تحت (خليه 2، 3، 4...) عشان المتصفح
   ينزّل نسخة جديدة بدل القديمة.
   ============================================================ */

const VERSION = 'repair-2027-01-02-01';   /* خلي الاسم بيبدأ بـ repair- */
const CACHE_NAME = VERSION;

/* مفتاح البوش العام (نفس اللي في push.js) — بيتحط بعد ما تعمل المفاتيح */
const VAPID_PUBLIC_KEY = 'BIzNHqRE5mveCYvmTo7-zAOXrnAetD2oJFAxScsW7PZI9kU1gzRU5b8_7i2Ap2H2W-DSHGRDApxU3p6w6uLZtsk';

/* الملفات اللي بنخزنها أول مرة.
   مهم: سوبابيز نفسه (supabase-js.min.js + supabase-config.js) لازم يكونوا هنا.
   زمان ماكانوش، فكان أي تحميل بطيء بيرجّع صفحة HTML مكانهم → سوبابيز مبيتحمّلش
   → الصفحة تفضل على السكيلتون للأبد. */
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
  './boot-guard.js',
  './supabase-js.min.js',
  './supabase-config.js',
  './verify-badge.js',
  './order-privacy.js',
  './technicians-list.js',
  './gov-picker.js',
  './assistant.js',
  './login.html',
  './login.js',
  './signup.html',
  './customer.html',
  './cust-profile.html',
  './technician.html',
  './technician.js',
  './offer-requests.js',
  './technicians.html',
  './tech-profile.html',
  './user-profile.html',
  './saha.html',
  './news.html',
  './profile.html',
  './card-verify.html',
  './rate.html',
  './center.html',
  './center.js',
  './center-profile.html',
  './admin.html',
  './admin.js',
  './manifest.webmanifest',
  './favicon.ico',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './fonts.css',
  './cairo-arabic.woff2',
  './cairo-latin-ext.woff2',
  './cairo-latin.woff2',
  /* الصفحات اللي بيدخلها كتير — عشان تفتح من الكاش لو النت لسه صاحي */
  './services.html',
  './messages.html',
  './order.html',
  './offers.html',
];

/* ============ 1) التنزيل ============ */
self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    /* كل ملف لوحده، لو واحد ناقص ميكسرش التنزيل */
    await Promise.all(PRECACHE.map(async function (url) {
      try {
        await cache.add(new Request(url, { cache: 'reload' }));
      } catch (e) { /* الملف مش موجود أو النت قطع — نتخطاه */ }
    }));
    await self.skipWaiting();
  })());
});

/* ============ 2) التنشيط: نمسح الكاش القديم ============ */
/* بس لو الكاش الجديد فيه الصفحة الرئيسية فعلاً.
   لو النت كان واقف وقت التنزيل، الكاش الجديد بيبقى فاضي — وساعتها
   مسح القديم معناه إن الموقع يبقى من غير أي كاش خالص. */
async function cleanupOldCaches() {
  try {
    const cache = await caches.open(CACHE_NAME);
    const hasIndex = await cache.match('./index.html');
    if (!hasIndex) return false;
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k.indexOf('repair-') === 0 && k !== CACHE_NAME) return caches.delete(k);
      return null;
    }));
    return true;
  } catch (e) { return false; }
}

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    await cleanupOldCaches();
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

/* ملفات الكود والستايل */
function isCode(url) {
  return /\.(css|js|webmanifest|json)$/i.test(url.pathname);
}

/* fetch بمهلة: لو الشبكة ما ردّتش في الوقت المحدد منروح للكاش على طول. */
function fetchWithTimeout(request, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms);
  const opts = { signal: ctrl.signal };
  try {
    if (request.mode === 'navigate') opts.credentials = 'same-origin';
  } catch (e) {}
  return fetch(request, opts).then(function (r) { clearTimeout(timer); return r; },
    function (err) { clearTimeout(timer); throw err; });
}

function saveInBackground(cache, request, response) {
  try {
    if (response && response.status === 200 && response.type === 'basic') {
      cache.put(request, response.clone()).catch(function () {});
    }
  } catch (e) {}
}

/* بحث في كل الكاشات — لو النسخة الجديدة لسه مش مكتملة نلاقي القديمة */
async function anyCacheMatch(request, ignoreSearch) {
  try {
    const hit = await caches.match(request, { ignoreSearch: !!ignoreSearch });
    if (hit) return hit;
  } catch (e) {}
  return null;
}

function sleep(ms) {
  return new Promise(function (r) { setTimeout(r, ms); });
}

function offlinePage() {
  return new Response(
    '<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
    '<body style="font-family:Arial;padding:40px;text-align:center;color:#3F1676">' +
    '<h2>مفيش نت دلوقتي</h2><p>افتح النت وجرّب تاني.</p></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

const NET_TIMEOUT_HTML = 2500;
const NET_TIMEOUT_ASSET = 3000;
const NET_TIMEOUT_CODE = 8000;
const CODE_CACHE_GRACE = 1200;

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const isPage = isHTML(request, new URL(request.url));

  /* في نفس الوقت: بنحضّر نسخة الكاش قبل ما نبدأ الشبكة */
  const cachedP = cache.match(request, { ignoreSearch: true }).catch(function () { return null; });

  try {
    const fresh = await fetchWithTimeout(request, NET_TIMEOUT_HTML);
    saveInBackground(cache, request, fresh);
    maybeCleanup();
    return fresh;
  } catch (e) {
    const hit = await cachedP;
    if (hit) return hit;

    const any = await anyCacheMatch(request, true);
    if (any) return any;

    /* الصفحة الرئيسية بديل أخير — بس للصفحات، عمرها ما تبقى بديل لملف كود */
    if (isPage) {
      const fallback = (await cache.match('./index.html')) || (await anyCacheMatch('./index.html', true));
      if (fallback) return fallback;
      return offlinePage();
    }
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

/* ملفات الكود (js/css): بنجيب الجديد من النت، بس لو النت اتأخر أكتر من
   ١.٢ ثانية و عندنا نسخة في الكاش بنخدمها على طول ونسيب التحديث في الخلفية.
   ولو مفيش كاش ومفيش نت، بنرجّع فشل صريح — مش صفحة HTML.
   (ده بالظبط الباج اللي كان بيجمّد الصفحة: الـservice worker كان بيرجّع
   صفحة index.html مكان ملف الجافاسكريبت لما التحميل يتأخر.) */
async function codeFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const isCss = /\.css$/i.test(new URL(request.url).pathname);
  const failBody = '/* offline */';
  const failType = isCss ? 'text/css; charset=utf-8' : 'application/javascript; charset=utf-8';

  const cachedP = cache.match(request, { ignoreSearch: true }).catch(function () { return null; });
  const netP = fetchWithTimeout(request, NET_TIMEOUT_CODE);

  const cached = await cachedP;

  if (cached) {
    const fresh = await Promise.race([
      netP.then(function (r) { return r; }).catch(function () { return null; }),
      sleep(CODE_CACHE_GRACE).then(function () { return null; })
    ]);
    if (fresh) { saveInBackground(cache, request, fresh); return fresh; }
    /* الشبكة لسه بتحاول: بنخدم الكاش، والتحديث بيكمّل في الخلفية */
    netP.then(function (r) { if (r) saveInBackground(cache, request, r); }).catch(function () {});
    return cached;
  }

  const old = await anyCacheMatch(request, true);
  if (old) {
    netP.then(function (r) { if (r) saveInBackground(cache, request, r); }).catch(function () {});
    return old;
  }

  try {
    const fresh = await netP;
    saveInBackground(cache, request, fresh);
    return fresh;
  } catch (e) {
    return new Response(failBody, { status: 504, headers: { 'Content-Type': failType } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  /* الصور: مطابقة بالمسار الكامل — ignoreSearch كان بيرجّع صورة تانية بنفس الاسم */
  const hit = await cache.match(request);
  if (hit) {
    /* تحديث في الخلفية من غير ما نستنى الشبكة */
    fetchWithTimeout(request, NET_TIMEOUT_ASSET).then(function (fresh) {
      saveInBackground(cache, request, fresh);
    }).catch(function () {});
    return hit;
  }
  try {
    const fresh = await fetchWithTimeout(request, NET_TIMEOUT_ASSET);
    saveInBackground(cache, request, fresh);
    return fresh;
  } catch (e) {
    const any = await anyCacheMatch(request, false);
    if (any) return any;
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

let cleaned = false;
function maybeCleanup() {
  if (cleaned) return;
  cleanupOldCaches().then(function (ok) { if (ok) cleaned = true; }).catch(function () {});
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

  /* ملفات CSS و JS: من الكاش الأول لو الشبكة اتأخرت، والجديد بيكسب لو ردّ بسرعة */
  if (isCode(url)) {
    event.respondWith(codeFirst(request));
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

/* اللينك اللي هنفتحه: لازم يبقى صفحة حقيقية جوه الموقع، وإلا منفتحش حاجة خالص.
   ده اللي بيمنع صفحة الخطأ لما اللينك ييجي ناقص أو شكله غلط. */
function pushTarget(raw) {
  var s = String(raw == null ? '' : raw).trim();
  if (!s || s === '#' || s === 'null' || s === 'undefined' || s === 'none') return '';

  var scopeUrl;
  try { scopeUrl = new URL(self.registration.scope); } catch (e) { return ''; }

  var base = scopeUrl.pathname;                 /* /repair/ */
  var u;
  try { u = new URL(s, self.registration.scope); } catch (e) { return ''; }

  if (u.origin !== scopeUrl.origin) return '';

  /* لينك جاي من غير مسار الموقع (مثال: /saha.html بدل /repair/saha.html) — بنصلّحه */
  if (u.pathname.indexOf(base) !== 0) {
    var rest = u.pathname.replace(/^\/+/, '');
    u = new URL(base + rest + u.search + u.hash, scopeUrl.origin);
  }

  /* لازم ينتهي بصفحة HTML، وإلا منفتحش */
  if (!/\.html?$/i.test(u.pathname) && u.pathname !== base) return '';

  return u.href;
}

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  var data = event.notification.data || {};
  var url = pushTarget(data.url);

  event.waitUntil((async function () {
    var all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });

    /* إشعار من غير لينك (تحية أو مناسبة): مفيش تنقّل خالص.
       لو التطبيق مفتوح أصلًا بنجيبه لمقدمة الشاشة، ولو مقفول الإشعار بيتقفل وخلاص. */
    if (!url) {
      for (var i = 0; i < all.length; i++) {
        if ('focus' in all[i]) { try { return all[i].focus(); } catch (e) {} }
      }
      return null;
    }

    for (var j = 0; j < all.length; j++) {
      if (all[j].url === url && 'focus' in all[j]) return all[j].focus();
    }
    for (var k = 0; k < all.length; k++) {
      var c = all[k];
      if (c.url.indexOf(self.registration.scope) === 0 && 'navigate' in c) {
        try {
          var opened = await c.navigate(url);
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
