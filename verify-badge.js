/* ===== شارة «موثّق» =====
   بتظهر بس للحساب اللي الإدارة وثّقته، ومفيش أي لافتة للحساب اللي لسه.
   الاستخدام: حط الملف في أي صفحة، وبعدها vrfInto(element, isVerified) أو vrfHtml() */
(function () {
  var CSS = '.vrf{display:inline-flex;align-items:center;gap:3px;background:#E9F7EE;color:#15803D;' +
    'border:1px solid #C6EBD2;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:700;' +
    'line-height:1.8;vertical-align:middle;margin-inline-start:6px;white-space:nowrap}' +
    '.vrf svg{width:11px;height:11px;flex:none}';
  if (!document.getElementById('vrfCss')) {
    var st = document.createElement('style');
    st.id = 'vrfCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" ' +
    'stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>';

  window.vrfHtml = function () {
    return '<span class="vrf">' + SVG + 'موثّق</span>';
  };

  window.vrfChip = function () {
    var s = document.createElement('span');
    s.className = 'vrf';
    s.innerHTML = SVG + 'موثّق';
    return s;
  };

  // بتحط الشارة جوه العنصر لو الحساب متوثّق، وبتسيب العنصر زي ما هو لو مش متوثّق
  window.vrfInto = function (node, isVerified) {
    if (!node || !isVerified) return;
    if (node.querySelector && node.querySelector('.vrf')) return;
    node.appendChild(window.vrfChip());
  };

  // خريطة «id → متوثّق» من أي جدول فيه عمود verified. لو العمود لسه مش موجود بترجع فاضية
  window.vrfMap = function (table, key) {
    key = key || 'id';
    try {
      return supabaseClient.from(table).select(key + ', verified').then(function (r) {
        var m = {};
        ((r && r.data) || []).forEach(function (x) { if (x && x.verified) m[String(x[key])] = true; });
        return m;
      }, function () { return {}; });
    } catch (e) {
      return Promise.resolve({});
    }
  };
})();
