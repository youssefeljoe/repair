/* ===== علامة التوثيق =====
   زي علامة التوثيق في فيسبوك/إنستجرام/تيك توك: ختم دائري مسنن بلون الموقع البنفسجي،
   وجواه علامة صح بيضا. SVG جوه الصفحة — مش صورة ولا إيموجي، فبتكبر وتصغر من غير ما تتكسر.
   الاستخدام: vrfInto(element, isVerified) — أو vrfHtml() لو بتبني HTML بنفسك.
   المتغير: window.vrfStyle = 'seal' | 'circle' | 'ring'  (الافتراضي seal) */
(function () {
  var PURPLE = '#5B21B6';   // بنفسجي الموقع
  var PURPLE_LIGHT = '#A78BFA'; // درجة تانية لعلامة الفني التابع لمركز
  // مفتاح واحد: اقفله بـ false فترجع علامة الفني التابع لمركز زي أي فني
  window.VRF_CENTER_SEAL = (typeof window.VRF_CENTER_SEAL === 'boolean') ? window.VRF_CENTER_SEAL : true;
  var CSS = '.vrf{display:inline-flex;align-items:center;vertical-align:middle;margin-inline-start:5px;line-height:0}' +
    '.vrf svg{width:17px;height:17px;display:block}' +
    '.vrf.with-word{display:inline-flex;align-items:center;gap:4px;line-height:1;margin-inline-start:6px;' +
    'font-size:11.5px;font-weight:700;color:' + PURPLE + '}' +
    '.vrf.with-word svg{width:15px;height:15px}';

  if (!document.getElementById('vrfCss')) {
    var st = document.createElement('style');
    st.id = 'vrfCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  // ختم مسنن: ١٢ كورة صغيرة حوالين دايرة كبيرة — بيدوبوا في شكل واحد لما يبقوا نفس اللون
  function scallop() {
    var s = '';
    for (var i = 0; i < 12; i++) {
      var a = (i * 30) * Math.PI / 180;
      s += '<circle cx="' + (12 + 9 * Math.cos(a)).toFixed(2) + '" cy="' + (12 + 9 * Math.sin(a)).toFixed(2) + '" r="2.45"/>';
    }
    return s + '<circle cx="12" cy="12" r="8.7"/>';
  }

  // ===== أشكال الختم =====
  function sealCore(mode, color) {
    color = color || PURPLE;
    if (mode === 'hollow') {
      return '<g fill="' + color + '">' + scallop() + '</g>' +
        '<circle cx="12" cy="12" r="6.9" fill="#fff"/>';
    }
    if (mode === 'ring') {
      return '<g fill="' + color + '">' + scallop() + '</g>' +
        '<circle cx="12" cy="12" r="7.3" fill="none" stroke="#fff" stroke-opacity=".92" stroke-width="2"/>';
    }
    if (mode === 'duo') {
      return '<g fill="' + PURPLE_LIGHT + '">' + scallop() + '</g>' +
        '<circle cx="12" cy="12" r="8.2" fill="' + color + '"/>';
    }
    if (mode === 'circle') return '<circle cx="12" cy="12" r="10.4" fill="' + color + '"/>';
    return '<g fill="' + color + '">' + scallop() + '</g>';
  }

  function checkPath(color) {
    return '<path d="M7.5 12.3l3 3 6-6.6" fill="none" stroke="' + (color || '#fff') + '" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round"/>';
  }

  /* ===== خريطة الدور → الختم =====
     دور جديد (تاجر قطع غيار مثلاً) = سطر واحد هنا، مفيش رسم جديد.
     أي دور مش موجود في الخريطة بياخد الختم المسنن. */
  window.VRF_ROLE_NAMES = {
    customer: 'عميل',
    tech: 'فني حر',
    center_tech: 'فني تابع لمركز',
    center: 'مركز',
    parts: 'تاجر قطع غيار'
  };
  window.VRF_ROLES = {
    customer:    { mode: 'circle' },  // دايرة مليانة
    tech:        { mode: 'fill' },    // ختم مسنن (الافتراضي)
    center:      { mode: 'ring' },    // ختم + حلقة جواه
    parts:       { mode: 'ring' },    // التجار زي المركز
    center_tech: { mode: 'ring' }     // تابع لمركز = نفس عيلة المركز
  };
  var ROLE_DEFAULT = { mode: 'fill' };

  window.vrfRoleSvg = function (role, withWord) {
    var spec = (window.VRF_ROLES && window.VRF_ROLES[role]) || ROLE_DEFAULT;
    var roleName = window.VRF_ROLE_NAMES[role] || '';
    var color = spec.color || PURPLE;
    var checkColor = (spec.mode === 'hollow') ? color : '#fff';
    return '<svg class="vrf-svg" viewBox="0 0 24 24" role="img" aria-label="موثّق" focusable="false">' +
      '<title>' + ('موثّق' + (roleName ? ' · ' + roleName : '')) + '</title>' +
      sealCore(spec.mode, color) + checkPath(checkColor) + '</svg>' +
      (withWord ? '<span class="vrf-word">موثّق</span>' : '');
  };

  // توافق قديم: vrfSvg(style, withWord, isCenter)
  window.vrfSvg = function (style, withWord, isCenter) {
    if (isCenter && window.VRF_CENTER_SEAL !== false) return window.vrfRoleSvg('center_tech', withWord);
    style = style || window.vrfStyle || 'seal';
    var mode = (style === 'center') ? 'duo' : style;
    var checkColor = (mode === 'hollow') ? PURPLE : '#fff';
    return '<svg class="vrf-svg" viewBox="0 0 24 24" role="img" aria-label="موثّق" focusable="false">' +
      '<title>موثّق</title>' + sealCore(mode, PURPLE) + checkPath(checkColor) + '</svg>' +
      (withWord ? '<span class="vrf-word">موثّق</span>' : '');
  };

  window.vrfHtml = function (withWord, role) {
    return '<span class="vrf' + (withWord ? ' with-word' : '') + '">' +
      (typeof role === 'string' ? window.vrfRoleSvg(role, withWord) : window.vrfSvg(null, withWord, !!role)) + '</span>';
  };

  window.vrfChip = function (withWord, role) {
    var s = document.createElement('span');
    s.className = 'vrf' + (withWord ? ' with-word' : '');
    s.innerHTML = (typeof role === 'string' ? window.vrfRoleSvg(role, withWord) : window.vrfSvg(null, withWord, !!role));
    return s;
  };

  window.vrfInto = function (node, isVerified, withWord, role) {
    if (!node || !isVerified) return;
    if (node.querySelector && node.querySelector('.vrf')) return;
    node.appendChild(window.vrfChip(withWord, role));
  };

  /* ===== اختصار اسم المركز (أدمن) =====
     بيتولد أوتوماتيك من اسم المركز — مفيش كتابة بالإيد.
     «مركز النور للصيانة» → «النور» ، «ورشة الأمانة» → «الأمانة» */
  var CENTER_WORDS = ['مركز', 'شركة', 'مؤسسة', 'ورشة', 'مصنع', 'محل', 'مجموعة', 'مراكز', 'لـ', 'لل'];
  window.vrfCenterCode = function (name) {
    var parts = String(name == null ? '' : name).trim().split(/\s+/).filter(Boolean);
    var words = parts.filter(function (w) {
      var t = w.replace(/[\u064B-\u065F\u0670]/g, '');
      return CENTER_WORDS.indexOf(t) === -1;
    });
    var pick = (words.length ? words : parts)[0] || '';
    if (pick.length > 10) pick = pick.slice(0, 10);
    return pick || 'مركز';
  };

  window.vrfCenterTag = function (centerName) {
    var s = document.createElement('span');
    s.className = 'vrf-center';
    s.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin-inline-start:6px;padding:1px 7px;' +
      'border-radius:999px;border:1px solid #C9B6F5;background:#F5F1FF;color:#4C1D95;font-size:10.5px;font-weight:700;white-space:nowrap';
    s.title = 'تابع لـ ' + (centerName || 'مركز');
    s.textContent = 'مركز · ' + window.vrfCenterCode(centerName);
    return s;
  };

  // خريطة «id → متوثّق» من أي جدول فيه عمود verified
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
