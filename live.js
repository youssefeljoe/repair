// ============ تحديث الصفحة تلقائيًا من غير ريفريش ============
(function () {
  var firstSig = null;
  var lastTyped = 0;
  var checking = false;
  var LOADED_AT = Date.now();
  var lastRefresh = 0;

  /* الأرقام دي متظبطة عشان الصفحة متعملش تحديث كتير:
     - بنبص على الداتا كل ٢٠ ثانية (كانت ٧)
     - أول ١٥ ثانية بعد فتح الصفحة مفيش أي تحديث
     - مفيش تحديثين أقرب من ٦٠ ثانية لبعض
     - ومفيش تحديث خالص وانت بتكتب أو فاتح شات أو كارت طلب */
  var TICK_MS = 20000;
  var FIRST_GRACE_MS = 15000;
  var MIN_GAP_MS = 60000;
  var TYPING_GRACE_MS = 15000;

  document.addEventListener('input', function () { lastTyped = Date.now(); }, true);
  document.addEventListener('keydown', function () { lastTyped = Date.now(); }, true);

  function busy() {
    try { return !!window.repairLiveBusy; } catch (e) { return false; }
  }

  /* في طلب معلّق بقاله أكتر من ١٢ ثانية؟ منلمسش الصفحة ولا نعمل ريفريش */
  function netStuck() {
    try {
      var n = window.repairNet;
      if (!n || !n.pending) return false;
      return (Date.now() - (n.since || 0)) > 12000;
    } catch (e) { return false; }
  }

  function chatOpen() {
    var ids = ['chatOverlay', 'chatBox', 'chatPanel', 'chatModal',
               'ad-ov', 'reqModal', 'ofm', 'gp-ov', 'photoModal', 'rm-overlay'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (!el) continue;
      var st = window.getComputedStyle(el);
      if (st.display !== 'none' && st.visibility !== 'hidden' && el.offsetHeight > 0) return true;
    }
    var c = document.querySelector('.chat-box, .ad-box, .rm-sheet, .ofm-box, .gp-card, .modal.on');
    if (c) {
      var s2 = window.getComputedStyle(c);
      if (s2.display !== 'none' && c.offsetHeight > 0) return true;
    }
    return false;
  }

  async function signature() {
    try {
      var a = await supabaseClient
        .from('repair_requests')
        .select('id, status, technician_id')
        .order('created_at', { ascending: false })
        .limit(100);

      var b = await supabaseClient
        .from('request_messages')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(20);

      if (a.error && b.error) return null;

      return JSON.stringify({
        r: (a.data || []).map(function (x) { return [x.id, x.status, x.technician_id]; }),
        m: (b.data || []).map(function (x) { return x.id; })
      });
    } catch (e) {
      return null;
    }
  }

  async function tick() {
    if (checking || document.hidden) return;
    if (busy()) return;                     /* فيه قبول أو حفظ شغال — منلمسش الصفحة */
    if (netStuck()) return;                 /* في طلب معلّق — الحارس بيتصرف */
    checking = true;

    /* لو الاستعلام علّق لأي سبب، الحارس ده بيفكّ القفل عشان الصفحة متقفلش */
    var unlock = setTimeout(function () { checking = false; }, 40000);

    var s = null;
    try { s = await signature(); } catch (e) { s = null; }

    clearTimeout(unlock);
    checking = false;

    if (!s) return;

    if (firstSig === null) { firstSig = s; return; }
    if (s === firstSig) return;

    /* فيه جديد فعلاً — لكن قبل ما نعمل أي حاجة بنتأكد إن الوقت مناسب */
    if (Date.now() - LOADED_AT < FIRST_GRACE_MS) { firstSig = s; return; }
    if (Date.now() - lastRefresh < MIN_GAP_MS) { return; }
    if (chatOpen()) return;
    if (Date.now() - lastTyped < TYPING_GRACE_MS) return;

    firstSig = s;
    lastRefresh = Date.now();

    /* لو الصفحة عندها تحديث ناعم (زي لوحة الفني) بنستخدمه — مفيش ريفريش خالص */
    if (typeof window.repairSoftRefresh === 'function') {
      try {
        await window.repairSoftRefresh();
        return;
      } catch (e) {}
    }

    location.reload();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 2500); });
  } else {
    setTimeout(tick, 2500);
  }

  setInterval(tick, TICK_MS);
})();
