/* ============================================================
   REPAIR — حارس الصفحة (boot-guard.js)
   مهمته حاجة واحدة: الصفحة ما تعلّقش أبدًا.
   بيراقب تلات حاجات — وكلها إشارات قاطعة، مش تخمين:
   1) سوبابيز اتحمّل ولا لأ (لو ملف الجافاسكريبت مشيء أو اتخدم مكانه صفحة HTML
      = الصفحة ميتة، ودي بالظبط اللي كانت بتحصل)
   2) في طلب سوبابيز معلّق بقاله أكتر من ١٢ ثانية (الصفحة مش هتتحرك)
   3) صفحة العميل لسه في وضع التحميل (cust-boot) بعد ما وقتها القانوني خلص
   ولو حصل أي واحد فيهم: يعمل ريفريش مرة واحدة لوحده.
   ولو الريفريش ما نفعش (٣ مرات على الأكثر)، بيوريك زر «إعادة تحميل»
   بدل ما تقف قدام صفحة ميتة ومفيش إيدك حاجة.
   ============================================================ */
(function () {
  if (window.__rbGuard) return;
  window.__rbGuard = 1;

  var N_KEY = 'rb_guard_n';       /* عدد الريفريشات اللي عملها الحارس */
  var T_KEY = 'rb_guard_t';       /* وقت آخر ريفريش */
  var MAX_AUTO = 3;
  var MIN_GAP = 20000;

  function num(k) { try { return parseInt(sessionStorage.getItem(k) || '0', 10) || 0; } catch (e) { return 0; } }
  function stamp() { try { return parseInt(sessionStorage.getItem(T_KEY) || '0', 10) || 0; } catch (e) { return 0; } }
  function bump() {
    try {
      sessionStorage.setItem(N_KEY, String(num(N_KEY) + 1));
      sessionStorage.setItem(T_KEY, String(Date.now()));
    } catch (e) {}
  }

  var busy = false;

  /* سوبابيز موجود؟ (لو ملفه مشيء أو رجع HTML مكانه، الدالة دي بترجع false) */
  function clientOk() {
    try { return typeof window.supabaseClient !== 'undefined' && !!window.supabaseClient; } catch (e) { return false; }
  }

  /* في طلب معلّق بقاله أكتر من ١٢ ثانية؟ */
  function netStuck() {
    try {
      var n = window.repairNet;
      if (!n || !n.pending) return false;
      return (Date.now() - (n.since || 0)) > 12000;
    } catch (e) { return false; }
  }

  /* صفحة العميل لسه بتقول «بتحمّل»؟ (وقتها القانوني ٨ ثواني وبعدها لازم تتشال) */
  function bootStuck() {
    try { return !!(document.body && document.body.classList.contains('cust-boot')); } catch (e) { return false; }
  }

  /* الرئيسية لسه بتقول «جاري تحميل الطلبات…»؟ render() بيستبدل النص ده
     دايمًا (بطلبات أو بـ«مفيش طلبات دلوقتي») — فلو النص لسه موجود يبقى
     الطلب فشل والسكشن مش هيتحرك لوحده أبدًا. */
  function homeStuck() {
    try {
      if (!/\/(index\.html)?$/i.test(location.pathname)) return false;
      var l = document.getElementById('ofList');
      if (!l) return false;
      return /جاري تحميل الطلبات/.test(l.textContent || '');
    } catch (e) { return false; }
  }

  function stuck() { return !clientOk() || netStuck() || bootStuck() || homeStuck(); }

  /* ===== الزر اللي بيظهر لو الريفريش التلقائي ما نفعش ===== */
  function banner() {
    try {
      if (document.getElementById('rbGuardBar')) return;
      var bar = document.createElement('div');
      bar.id = 'rbGuardBar';
      bar.setAttribute('role', 'alert');
      bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;' +
        'display:flex;align-items:center;justify-content:space-between;gap:10px;' +
        'padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:#3F1676;color:#fff;' +
        'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif;font-size:13px;' +
        'box-shadow:0 -6px 22px rgba(20,10,40,.28)';
      var txt = document.createElement('span');
      txt.textContent = 'الصفحة مش راضية تفتح — اضغط للتحديث';
      txt.style.cssText = 'flex:1;line-height:1.5';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'إعادة تحميل';
      btn.style.cssText = 'flex:0 0 auto;background:#F97316;color:#fff;border:0;border-radius:10px;' +
        'padding:10px 16px;font-family:inherit;font-size:13px;font-weight:800;cursor:pointer';
      btn.addEventListener('click', function () {
        try { sessionStorage.setItem(T_KEY, '0'); } catch (e) {}
        try { sessionStorage.setItem(N_KEY, '0'); } catch (e) {}
        try { location.reload(); } catch (e) {}
      });
      bar.appendChild(txt);
      bar.appendChild(btn);
      (document.body || document.documentElement).appendChild(bar);
    } catch (e) {}
  }

  function recover(why) {
    if (busy) return;
    busy = true;
    var n = num(N_KEY);
    if (n < MAX_AUTO && (Date.now() - stamp()) > MIN_GAP) {
      bump();
      try { location.reload(); return; } catch (e) {}
    }
    busy = false;
    banner();
  }

  /* ١) ملف سوبابيز مشيء (اتخدم مكانه صفحة HTML مثلًا) */
  window.addEventListener('error', function (e) {
    try {
      var t = e && e.target;
      if (!t || t.tagName !== 'SCRIPT') return;
      var src = String(t.src || '');
      if (/supabase-(js\.min|config)\.js/.test(src)) {
        setTimeout(function () { if (!clientOk()) recover('script'); }, 900);
      }
    } catch (err) {}
  }, true);

  /* ٢) بعد التحميل: سوبابيز موجود؟ وفي طلب معلّق؟ */
  function afterLoad() {
    setTimeout(function () { if (!clientOk()) recover('no-client'); }, 1500);
    setTimeout(function () { if (netStuck() || bootStuck()) recover('stuck'); }, 9000);
    setTimeout(function () { if (homeStuck()) recover('home'); }, 20000);
  }
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad);

  /* شبكة أمان لو حدث load نفسه ما وصلش */
  setTimeout(function () { if (!clientOk()) recover('no-client-late'); }, 9000);

  /* ٣) الرجوع من تطبيق تاني (تيك توك/فيسبوك) */
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!hiddenAt) return;
    var away = Date.now() - hiddenAt;
    hiddenAt = 0;
    if (away < 15000) return;
    setTimeout(function () { if (stuck()) recover('resume'); }, 4000);
  });

  /* رجوع من الكاش الخلفي للمتصفح */
  window.addEventListener('pageshow', function (e) {
    if (e && e.persisted) setTimeout(function () { if (stuck()) recover('pageshow'); }, 800);
  });

  /* للاختبار من الكونسول */
  window.repairGuardState = function () {
    return { clientOk: clientOk(), netStuck: netStuck(), bootStuck: bootStuck(), homeStuck: homeStuck(), reloads: num(N_KEY) };
  };
})();
