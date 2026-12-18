// ============ تحديث الصفحة تلقائيًا من غير ريفريش ============
(function () {
  var firstSig = null;
  var lastTyped = 0;
  var checking = false;
  var LOADED_AT = Date.now();
  var lastReload = 0;

  document.addEventListener('input', function () { lastTyped = Date.now(); }, true);
  document.addEventListener('keydown', function () { lastTyped = Date.now(); }, true);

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
    checking = true;

    var s = await signature();
    checking = false;

    if (!s) return;

    if (firstSig === null) { firstSig = s; return; }
    if (s === firstSig) return;

    // أول ١٢ ثانية بعد فتح الصفحة مفيش ريفريش: الصفحة لسه بترسم،
    // والريفريش في اللحظة دي هو اللي بيعمل الرفة.
    if (Date.now() - LOADED_AT < 12000) { firstSig = s; return; }
    if (Date.now() - lastReload < 30000) { firstSig = s; return; }

    // فيه جديد: نستنى لو بيكتب أو فاتح شات
    if (chatOpen()) return;
    // اللوحة على تاب مش افتراضي؟ الريفريش بيرجّعه لأول تاب — فبنستنى
    try {
      if (document.querySelector('.adm-panel.active') && String(location.hash || '').replace('#','') !== '' &&
          String(location.hash || '') !== '#requests') return;
    } catch (e) {}
    if (Date.now() - lastTyped < 15000) return;

    lastReload = Date.now();
    location.reload();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 1500); });
  } else {
    setTimeout(tick, 1500);
  }

  setInterval(tick, 7000);
})();
