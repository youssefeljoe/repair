const SUPABASE_URL = "https://oytkpvhpodgqpkcnddab.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_5m36SAs_8zxcibUcCco2oA_x65AYsZQ";

/* مهلة لأي طلب رايح لسوبابيز.
   من غيرها، لو النت فصل لحظة أو التطبيق رجع من الخلفية بعد ما الجهاز جمّد الصفحة،
   الطلب يفضل معلّق للأبد والصفحة تتحول لهياكل فاضية (سكيلتون) ومتتحركش. */
const __sbFetch = function (input, init) {
  init = init || {};
  var ctrl = new AbortController();
  var url = String((input && input.url) || input || '');
  /* رفع الصور ممكن ياخد وقت — نديه مهلة أطول */
  var ms = url.indexOf('/storage/v1/') !== -1 ? 60000 : 15000;
  var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms);
  var opts = {};
  for (var k in init) { if (Object.prototype.hasOwnProperty.call(init, k)) opts[k] = init[k]; }
  opts.signal = ctrl.signal;
  return fetch(input, opts).then(function (r) { clearTimeout(timer); return r; },
    function (err) { clearTimeout(timer); throw err; });
};

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: { fetch: __sbFetch }
});

/* توكن الدخول بيتجدّد أوتوماتيك. لما الصفحة تكون في الخلفية وترجع،
   أحيانًا التجديد بيفضل معلّق ويقفل الصفحة. بنوقفه وهو برّه ونشغّله لما يرجع. */
try {
  document.addEventListener('visibilitychange', function () {
    try {
      if (document.hidden) supabaseClient.auth.stopAutoRefresh();
      else supabaseClient.auth.startAutoRefresh();
    } catch (e) {}
  });
} catch (e) {}
