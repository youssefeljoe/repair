const SUPABASE_URL = "https://oytkpvhpodgqpkcnddab.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_5m36SAs_8zxcibUcCco2oA_x65AYsZQ";

/* عدّاد بسيط للطلبات الشغالة.
   حارس الصفحة (boot-guard.js) بيقرأ منه عشان يعرف إن في طلب معلّق
   بقاله أكتر من ١٢ ثانية — وساعتها يعمل ريفريش بدل ما الصفحة تقف. */
window.repairNet = { pending: 0, since: 0, lastOk: Date.now(), lastError: '', authRetries: 0 };

/* ============================================================
   أهم حاجة في الملف ده: توكن الدخول المنتهي.
   لو التوكن خلص (بعد ساعة، أو بعد ما التطبيق يقعد في الخلفية)
   ولسه ما اتجددش، سوبابيز بترفض كل الطلبات بـ401 PGRST301 —
   حتى الجداول العامة. الصفحة بتـcatch الغلط وبتسيب السكيلتون،
   فالصفحة تفضل «جاري التحميل…» للأبد من غير أي رسالة.
   الحل: أول 401 بنجدّد التوكن مرة واحدة ونعيد نفس الطلب مرة واحدة.
   ============================================================ */

function __sbHeadersCopy(h) {
  var out = {};
  try {
    if (!h) return out;
    if (typeof h.forEach === 'function') { h.forEach(function (v, k) { out[k] = v; }); return out; }
    for (var k in h) { if (Object.prototype.hasOwnProperty.call(h, k)) out[k] = h[k]; }
  } catch (e) {}
  return out;
}

function __sbAuthOf(h) {
  try {
    for (var k in h) {
      if (!Object.prototype.hasOwnProperty.call(h, k)) continue;
      if (String(k).toLowerCase() === 'authorization') return String(h[k]);
    }
  } catch (e) {}
  return '';
}

/* التوكن ده مش توكن مستخدم؟ (يعني anon) — ساعتها مفيش تجديد نعمله */
function __sbIsUserToken(auth) {
  if (!auth) return false;
  var v = auth.replace(/^Bearer\s+/i, '');
  return v && v !== SUPABASE_ANON_KEY;
}

/* سوبابيز قالت إن المشكلة في التوكن نفسه؟ */
function __sbJwtProblem(r) {
  try {
    return r.clone().json().then(function (j) {
      var c = String((j && j.code) || '');
      var m = String((j && j.message) || '');
      return c === 'PGRST301' || c === 'PGRST302' || /JWT/i.test(m);
    }).catch(function () { return false; });
  } catch (e) { return Promise.resolve(false); }
}

/* تجديد واحد بس في نفس اللحظة — مهما كترت الطلبات اللي جابت 401.
   (لو كل طلب جدّد لوحده، التوكن المستخدم مرة واحدة في التجديد كان هيتمسح) */
var __sbRefreshP = null;
function __sbRefreshOnce() {
  if (__sbRefreshP) return __sbRefreshP;
  __sbRefreshP = new Promise(function (resolve) {
    var finished = false;
    function fin(v) { if (!finished) { finished = true; resolve(v); } }
    setTimeout(function () { fin(null); }, 12000);
    try {
      supabaseClient.auth.refreshSession().then(function (r) { fin(r); },
        function () { fin(null); });
    } catch (e) { fin(null); }
  }).then(function (r) {
    setTimeout(function () { __sbRefreshP = null; }, 1500);
    return r;
  });
  return __sbRefreshP;
}

const __sbFetch = function (input, init) {
  init = init || {};
  var url = String((input && input.url) || input || '');
  /* رفع الصور ممكن ياخد وقت — نديه مهلة أطول.
     ورفع الصور مش بنحسبه ضمن «الطلبات المعلّقة»: الرفع بياخد وقت بطبيعته
     ومش بيوقف الصفحة، فمش عايزين الحارس يعمل ريفريش في نص رفع. */
  var isUpload = url.indexOf('/storage/v1/') !== -1;
  var ms = isUpload ? 60000 : 15000;

  var net = window.repairNet;
  function start() {
    try {
      if (!isUpload) {
        net.pending++;
        if (!net.since) net.since = Date.now();
      }
    } catch (e) {}
  }
  function done(ok, err) {
    try {
      if (!isUpload) {
        net.pending = Math.max(0, net.pending - 1);
        if (!net.pending) net.since = 0;
      }
      if (ok) net.lastOk = Date.now();
      else if (err) net.lastError = String((err && (err.name || err.message)) || err || '');
    } catch (e) {}
  }

  function doFetch(extraHeaders) {
    var ctrl = new AbortController();
    var opts = {};
    for (var k in init) { if (Object.prototype.hasOwnProperty.call(init, k)) opts[k] = init[k]; }
    if (extraHeaders) opts.headers = extraHeaders;
    opts.signal = ctrl.signal;
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms);
    return fetch(input, opts).then(function (r) { clearTimeout(timer); return r; },
      function (err) { clearTimeout(timer); throw err; });
  }

  var baseHeaders = __sbHeadersCopy(init.headers);
  var auth = __sbAuthOf(baseHeaders);
  /* طلبات الدخول نفسها (auth/v1) مش بنعيدها — تجديد توكن غلط بيرجّع 400 مش 401 */
  var canRetry = !isUpload && url.indexOf('/auth/v1/') === -1 && __sbIsUserToken(auth);

  start();
  return doFetch(null).then(function (r) {
    if (!canRetry || !r || r.status !== 401) { done(true); return r; }
    return __sbJwtProblem(r).then(function (jwtBad) {
      if (!jwtBad) { done(true); return r; }
      /* التوكن خلص: نجدده مرة واحدة ونعيد الطلب مرة واحدة بالتوكن الجديد */
      return __sbRefreshOnce().then(function (res) {
        var tok = res && res.data && res.data.session && res.data.session.access_token;
        if (!tok) { done(true); return r; }
        var h2 = __sbHeadersCopy(baseHeaders);
        for (var k in h2) {
          if (Object.prototype.hasOwnProperty.call(h2, k) && String(k).toLowerCase() === 'authorization') h2[k] = 'Bearer ' + tok;
        }
        h2.Authorization = 'Bearer ' + tok;
        try { net.authRetries++; } catch (e) {}
        return doFetch(h2).then(function (r2) { done(true); return r2; });
      });
    });
  }, function (err) { done(false, err); throw err; });
};


/* ============================================================
   كاش الطلبات — نفس السؤال ما يتسألش مرتين
   ------------------------------------------------------------
   المشكلة اللي الملف ده بيحلها:
   كل مرة الصفحة الرئيسية تفتح، الصفحة بتضرب حوالي ٣٢ طلب لسوبابيز،
   منهم حوالي ٢٠ طلب مكرر لنفس الجداول (site_content خمس مرات،
   admin_roles_me أربع مرات، technicians و public_techs و public_customers
   تلات مرات لكل واحد). الطلبات بتتصفّ ورا بعض، فآخر بيانات كانت بتوصل
   بعد ~٦ ثواني، والصفحة تفضل ناقصة وبتترسم على مراحل.

   الطبقة دي بتعمل تلات حاجات:
   ١) نفس الطلب اللي شغال دلوقتي بيرجع لنفس اللي سأله — مش طلب تاني.
   ٢) نفس الطلب خلال ١٠ ثواني بيرجع من الذاكرة — من غير نت.
   ٣) أول ما تفتح الصفحة (أو ترجع لها من صفحة تانية) بترسم من آخر لقطة
      محفوظة على طول، والطلب بيكمل في الخلفية ويحدّث اللقطة.

   أي كتابة (إضافة/تعديل/حذف) بتفضّي الكاش كله، عشان مفيش داتا قديمة تفضل.
   للطوارئ: افتح أي صفحة بـ ?nocache=1 أو حط window.REPAIR_Q_CACHE = false.
   ============================================================ */
var __sbQ = (function () {
  var MEM_MS = 4000;             /* نفس الطلب في نفس الصفحة: ٤ ثواني */
  var SNAP_MS = 5 * 60 * 1000;   /* اللقطة المحفوظة: ٥ دقايق */
  var SNAP_MAX = 45;             /* أقصى عدد لقطات محفوظة */
  var SNAP_BYTES = 300000;       /* مش بنحفظ رد أكبر من كده */
  var PFX = 'rq1:';

  var mem = {};
  var fly = {};

  /* الجداول اللي بنحفظ لها لقطة عشان الرسمة الأولى تبقى فورية.
     الجداول الحساسة (الحسابات، الشات، الإشعارات) مش هنا عن قصد. */
  /* RPC مقروءة بنسمح بتخزينها ٥ ثواني (الدور والصلاحيات مش بتتغير في نص الجلسة).
     site_prompt_take مش هنا عن قصد: ده بياخد حاجة من السيرفر مش بيقراها. */
  var RPC_MEM = { admin_roles_me: 1, is_staff: 1, my_profile_row: 1, staff_ids_for: 1 };

  var SNAP_TABLES = {};
  ('site_content,services,banners,nav_links,contact_links,offers,offers_live,' +
   'public_techs,technicians,customers,public_customers,trending_techs,public_tech_stats,' +
   'technician_ratings,public_centers,public_saha_orders,public_orders')
    .split(',').forEach(function (t) { SNAP_TABLES[t] = 1; });

  function on() {
    try {
      if (window.REPAIR_Q_CACHE === false) return false;
      if (/[?&]nocache=1/.test(location.search || '')) return false;
      return true;
    } catch (e) { return true; }
  }

  /* روابط فيها وقت متغيّر (زي offers_live?expires_at=gt.2027-01-01T20:29:31Z)
     بتتغير كل تحميل، فبنوحّد الوقت في مفتاح الكاش بس.
     الطلب نفسه بيفضل بالوقت الحقيقي — التوحيد ده للكاش فقط. */
  function norm(u) {
    return String(u).replace(
      /\d{4}-\d{2}-\d{2}T\d{2}(?::|%3A)\d{2}(?::|%3A)\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}(?::|%3A)\d{2})?/gi,
      '__T__'
    );
  }

  function hash(s) {
    var h = 5381, i = s.length;
    while (i) { h = ((h * 33) ^ s.charCodeAt(--i)) >>> 0; }
    return h.toString(36);
  }

  function hdrsObj(h) {
    var o = {};
    try { h.forEach(function (v, k) { o[k] = v; }); } catch (e) {}
    return o;
  }

  /* بنعيد بناء الرد من اللي حفظناه — Response جديد كل مرة
     عشان كل اللي سأل يقدر يقرا الجسم بتاعه */
  function mk(rec) {
    var st = rec.st || 200;
    var body = (st === 204 || st === 205 || st === 304) ? null : (rec.bd || '');
    try {
      return new Response(body, { status: st, statusText: rec.sx || '', headers: rec.hd || {} });
    } catch (e) {
      try { return new Response(body, { status: 200 }); }
      catch (e2) { return new Response('', { status: 200 }); }
    }
  }

  function memGet(key) {
    var r = mem[key];
    if (!r) return null;
    if (Date.now() - r.t > MEM_MS) { delete mem[key]; return null; }
    return r;
  }
  function memSet(key, rec) { mem[key] = rec; }

  function snapGet(key) {
    try {
      var sk = PFX + hash(key);
      var raw = localStorage.getItem(sk);
      if (!raw) return null;
      var rec = JSON.parse(raw);
      if (!rec || rec.k !== key) return null;          /* تصادم هاش — نتجاهله */
      if (Date.now() - (rec.t || 0) > SNAP_MS) { localStorage.removeItem(sk); return null; }
      return rec;
    } catch (e) { return null; }
  }

  function snapSet(key, rec) {
    if (!rec || !rec.bd || rec.bd.length > SNAP_BYTES) return;
    try {
      localStorage.setItem(PFX + hash(key), JSON.stringify({
        k: key, t: rec.t, st: rec.st, sx: rec.sx, hd: rec.hd, bd: rec.bd
      }));
      prune();
    } catch (e) { /* المتصفح رافض التخزين أو المساحة مليانة */ }
  }

  function prune() {
    try {
      var keys = [], i, k;
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if (k && k.indexOf(PFX) === 0) keys.push(k);
      }
      if (keys.length <= SNAP_MAX) return;
      var items = keys.map(function (kk) {
        var t = 0;
        try { t = (JSON.parse(localStorage.getItem(kk)) || {}).t || 0; } catch (e) {}
        return { k: kk, t: t };
      }).sort(function (a, b) { return a.t - b.t; });
      var extra = items.length - SNAP_MAX;
      for (i = 0; i < extra; i++) localStorage.removeItem(items[i].k);
    } catch (e) {}
  }

  function clear() {
    mem = {};
    fly = {};
    try {
      var dead = [], i, k;
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if (k && k.indexOf(PFX) === 0) dead.push(k);
      }
      for (i = 0; i < dead.length; i++) localStorage.removeItem(dead[i]);
    } catch (e) {}
  }

  return {
    on: on, hash: hash, norm: norm, hdrsObj: hdrsObj, mk: mk,
    memGet: memGet, memSet: memSet,
    snapGet: snapGet, snapSet: snapSet,
    snapTable: function (t) { return !!SNAP_TABLES[t]; },
    rpcMem: function (n) { return !!RPC_MEM[n]; },
    flyGet: function (k) { return fly[k] || null; },
    flySet: function (k, p) { fly[k] = p; },
    flyDone: function (k) { delete fly[k]; },
    memClear: function () { mem = {}; fly = {}; },
    clear: clear,
    stats: function () { return { mem: Object.keys(mem).length, fly: Object.keys(fly).length }; }
  };
})();

/* الطبقة اللي سوبابيز بتستخدمها بدل fetch المباشر */
function __sbCachedFetch(input, init) {
  init = init || {};
  var url = String((input && input.url) || input || '');

  /* auth و storage وأي دومين تاني: مفيش كاش خالص */
  if (!__sbQ.on() || url.indexOf('/rest/v1/') === -1) return __sbFetch(input, init);

  var method = String(init.method || (input && input.method) || 'GET').toUpperCase();
  var hd = __sbHeadersCopy(init.headers);
  var after = url.split('/rest/v1/')[1] || '';
  var table = after.split('?')[0];
  var isRpc = table.indexOf('rpc/') === 0;
  var isRead = (method === 'GET');

  /* أي كتابة: الكاش كله يتفضّى والطلب يمشي زي ما هو */
  if (!isRead && !isRpc) {
    __sbQ.clear();
    return __sbFetch(input, init);
  }

  var auth = __sbAuthOf(hd) || 'anon';
  /* جسم الطلب داخل المفتاح — عشان نداءين rpc بنفس الاسم وبارامترات مختلفة
     ما يتلخبطوش في بعض */
  var bodyTxt = (typeof init.body === 'string') ? init.body : (init.body ? String(init.body) : '');
  var key = method + '|' + __sbQ.norm(url) +
            '|' + (hd.Range || hd.range || '') +
            '|' + (hd.Prefer || hd.prefer || '') +
            '|' + (hd['Accept-Profile'] || hd['accept-profile'] || '') +
            '|' + __sbQ.hash(auth) +
            '|' + (bodyTxt ? __sbQ.hash(bodyTxt) : '');

  /* rpc مقروءة مسموح لها بكاش قصير */
  var rpcName = isRpc ? table.slice(4) : '';
  var cacheable = isRead || (isRpc && __sbQ.rpcMem(rpcName));

  /* ١) نفس الطلب اتسأل قريب؟ نرجّعه من الذاكرة */
  var hit = __sbQ.memGet(key);
  if (hit) return Promise.resolve(__sbQ.mk(hit));

  /* ٢) نفس الطلب شغال دلوقتي؟ نستنى نفس الرد بدل ما نعمل طلب تاني */
  var flying = __sbQ.flyGet(key);
  if (flying) {
    return flying.then(function (rec) { return __sbQ.mk(rec); },
      function () { return __sbFetch(input, init); });
  }

  /* ٣) عندنا لقطة من زيارة سابقة؟ نرسم بيها على طول والطلب يكمل في الخلفية */
  var allowSnap = isRead && __sbQ.snapTable(table);
  var snap = allowSnap ? __sbQ.snapGet(key) : null;

  var p = __sbFetch(input, init).then(function (r) {
    return r.clone().text().then(function (txt) {
      var rec = { t: Date.now(), st: r.status, sx: r.statusText, hd: __sbQ.hdrsObj(r.headers), bd: txt };
      __sbQ.flyDone(key);
      if (cacheable && (r.status === 200 || r.status === 206)) {
        __sbQ.memSet(key, rec);
        if (allowSnap) __sbQ.snapSet(key, rec);
      }
      return { rec: rec, res: r };
    }, function () {
      __sbQ.flyDone(key);
      return { rec: { t: 0, st: r.status, sx: r.statusText, hd: __sbQ.hdrsObj(r.headers), bd: '' }, res: r };
    });
  }, function (err) {
    __sbQ.flyDone(key);
    throw err;
  });

  /* اللي مستني نفس الطلب بياخد نسخة من الرد، وصاحب الطلب بياخد الرد الأصلي */
  __sbQ.flySet(key, p.then(function (x) { return x.rec; }));

  if (snap) {
    p.catch(function () {});
    return Promise.resolve(__sbQ.mk(snap));
  }
  return p.then(function (x) { return x.res; });
}


const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: { fetch: __sbCachedFetch },
  /* مكتوبة صريحة مش معتمدة على الافتراضي:
     autoRefreshToken هي اللي بتخلّيه فاضل مسجّل دخول لحد ما يعمل خروج،
     وpersistSession هي اللي بتحفظ الجلسة في المتصفح. */
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

window.supabaseClient = supabaseClient;
window.repairSbReady = true;

/* خروج من الحساب = الكاش كله يتمسح (مفيش داتا حساب تفضل للي بعده) */
try {
  supabaseClient.auth.onAuthStateChange(function (ev) {
    if (ev === 'SIGNED_OUT') __sbQ.clear();
  });
} catch (e) {}

/* رجع من تطبيق تاني والتوكن خلص؟ نجدده على طول قبل ما الصفحة تسأل.
   (التجديد العادي مسؤولية سوبابيز نفسها — هنا بس بنسدّ ثغرة الرجوع) */
try {
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    try {
      supabaseClient.auth.getSession().then(function (r) {
        var s = r && r.data && r.data.session;
        if (!s || !s.expires_at) return;
        if ((s.expires_at * 1000) - Date.now() < 60000) {
          __sbRefreshOnce().catch(function () {});
        }
      }, function () {});
    } catch (e) {}
  });
} catch (e) {}
