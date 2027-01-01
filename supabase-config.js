const SUPABASE_URL = "https://oytkpvhpodgqpkcnddab.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_5m36SAs_8zxcibUcCco2oA_x65AYsZQ";

/* عدّاد بسيط للطلبات الشغالة.
   حارس الصفحة (boot-guard.js) بيقرأ منه عشان يعرف إن في طلب معلّق
   بقاله أكتر من ١٢ ثانية — وساعتها يعمل ريفريش بدل ما الصفحة تقف. */
window.repairNet = { pending: 0, since: 0, lastOk: Date.now(), lastError: '' };

/* مهلة لأي طلب رايح لسوبابيز.
   من غيرها، لو النت فصل لحظة أو التطبيق رجع من الخلفية بعد ما الجهاز جمّد الصفحة،
   الطلب يفضل معلّق للأبد والصفحة تتحول لهياكل فاضية (سكيلتون) ومتتحركش. */
const __sbFetch = function (input, init) {
  init = init || {};
  var ctrl = new AbortController();
  var url = String((input && input.url) || input || '');
  /* رفع الصور ممكن ياخد وقت — نديه مهلة أطول.
     ورفع الصور مش بنحسبه ضمن «الطلبات المعلّقة»: الرفع بياخد وقت بطبيعته
     ومش بيوقف الصفحة، فمش عايزين الحارس يعمل ريفريش في نص رفع. */
  var isUpload = url.indexOf('/storage/v1/') !== -1;
  var ms = isUpload ? 60000 : 15000;

  var net = window.repairNet;
  try {
    if (!isUpload) {
      net.pending++;
      if (!net.since) net.since = Date.now();
    }
  } catch (e) {}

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

  var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms);
  var opts = {};
  for (var k in init) { if (Object.prototype.hasOwnProperty.call(init, k)) opts[k] = init[k]; }
  opts.signal = ctrl.signal;
  return fetch(input, opts).then(function (r) { clearTimeout(timer); done(true); return r; },
    function (err) { clearTimeout(timer); done(false, err); throw err; });
};

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: { fetch: __sbFetch }
});

window.supabaseClient = supabaseClient;
window.repairSbReady = true;

/* ملاحظة مهمة: كنا بنوقف ونشغّل تجديد التوكن بإيدينا مع كل visibilitychange.
   سوبابيز 2.121 بيعمل ده بنفسه صح (بيسيب الجلسة في الخلفية ويرجّعها لما ترجع)،
   والنسخة اليدوية كانت بتلغي معالجته الداخلية (startAutoRefresh بيشيل
   visibilitychange بتاعه) فكانت بتزوّد احتمال إن الجلسة تفضل معلّقة.
   اتشالت — التجديد بقى مسؤولية المكتبة نفسها. */
