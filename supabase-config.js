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

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: { fetch: __sbFetch },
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
