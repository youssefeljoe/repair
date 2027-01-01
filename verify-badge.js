/* ===== علامة التوثيق =====
   ختم/درع/كبسولة بلون الموقع، وجواه علامة صح بيضا. SVG جوه الصفحة — مش صورة
   ولا إيموجي، فبتكبر وتصغر من غير ما تتكسر.

   الشكل واللون بقوا إعداد بيتقرا من جدول verify_style (ملف verify-style-sql)،
   ولو الجدول مش موجود أو فاضي بترجع الأشكال الافتراضية اللي جوه الملف ده.
   يعني تغيير شكل «فني حر» مرة واحدة بيغيّرها لكل الفنيين في كل الصفحات.

   الاستخدام: vrfInto(element, isVerified, withWord, role) — أو vrfHtml(withWord, role) */
(function () {
  var PURPLE = '#481A8F';        // بنفسجي الموقع
  var PURPLE_LIGHT = '#6B3BF7';
  var GOLD = '#B45309';          // علامة الإدارة (مالك + مشرفين)

  var CSS = '.vrf{display:inline-flex !important;align-items:center;vertical-align:middle;margin-inline-start:5px;line-height:0;opacity:1 !important}' +
    '.vrf svg{width:17px;height:17px;display:block}' +
    '.vrf.with-word{display:inline-flex;align-items:center;gap:4px;line-height:1;margin-inline-start:6px;font-size:11.5px;font-weight:700;color:' + PURPLE + '}' +
    '.vrf.with-word svg{width:15px;height:15px}' +
    '.vrf.sm svg{width:13px;height:13px}' +
    '.vrf.sm{margin-inline-start:4px}';

  if (!document.getElementById('vrfCss')) {
    var st = document.createElement('style');
    st.id = 'vrfCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ===== الأشكال ===== */
  function scallop(teeth, color, r) {
    teeth = teeth || 12; r = r || 9;
    var s = '';
    for (var i = 0; i < teeth; i++) {
      var a = (i * (360 / teeth)) * Math.PI / 180;
      s += '<circle cx="' + (12 + r * Math.cos(a)).toFixed(2) + '" cy="' + (12 + r * Math.sin(a)).toFixed(2) + '" r="' + (teeth > 12 ? 2.15 : 2.45) + '"/>';
    }
    return '<g fill="' + color + '">' + s + '</g>';
  }
  var CHECK = 'M7.5 12.3l3 3 6-6.6';
  function check(color) {
    return '<path d="' + CHECK + '" fill="none" stroke="' + (color || '#fff') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function shieldPath() {
    return 'M12 2.4l7.4 3v6.1c0 4.4-3 7.7-7.4 9.6-4.4-1.9-7.4-5.2-7.4-9.6V5.4z';
  }

  /* على الخلفية الغامقة (الدرج وهيدر الشات): العلامة بتبقى كريمي والصح بلون الشريط.
     الذهبي (الإدارة) بيبقى ذهبي فاتح عشان يفضل مميّز عن باقي الأدوار. */
  var BAR_PURPLE = '#3F1676';
  var CREAM = '#FDF7EC';
  var GOLD_LIGHT = '#F5B54A';
  function darkPair(color) {
    var gold = String(color || '').toUpperCase() === GOLD;
    return gold ? { color: GOLD_LIGHT, check: BAR_PURPLE } : { color: CREAM, check: BAR_PURPLE };
  }

  /* بيرسم الشكل. filled=false يعني مفرّغ (خط بلون العلامة والجوه شفاف) */
  function shapeSvg(shape, color, filled, teeth, onDark) {
    var checkColor = '#fff';
    if (onDark) {
      var dp = darkPair(color);
      color = dp.color;
      checkColor = dp.check;
      if (!filled) checkColor = color;
    }
    var fill = filled ? color : 'none';
    var stroke = filled ? '' : ' stroke="' + color + '" stroke-width="2.1" stroke-linejoin="round"';
    if (!onDark) checkColor = filled ? '#fff' : color;

    if (shape === 'circle') {
      return '<circle cx="12" cy="12" r="10.3" fill="' + fill + '"' + (filled ? '' : ' stroke="' + color + '" stroke-width="2.1"') + '/>' + check(checkColor);
    }
    if (shape === 'shield') {
      return '<path d="' + shieldPath() + '" fill="' + fill + '"' + stroke + '/>' + check(checkColor);
    }
    if (shape === 'pill') {
      return '<rect x="2.6" y="6.4" width="18.8" height="11.2" rx="5.6" fill="' + fill + '"' + (filled ? '' : ' stroke="' + color + '" stroke-width="2"') + '/>' + check(checkColor);
    }
    if (shape === 'hex') {
      var pts = [];
      for (var i = 0; i < 6; i++) {
        var a = (Math.PI / 180) * (60 * i - 90);
        pts.push((12 + 10.2 * Math.cos(a)).toFixed(2) + ',' + (12 + 10.2 * Math.sin(a)).toFixed(2));
      }
      return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"' + stroke + '/>' + check(checkColor);
    }
    var ringStroke = onDark ? checkColor : '#fff';
    if (shape === 'ring') {
      // الختم + حلقة جواه (شكل المركز)
      return scallop(teeth || 12, color, 9) + '<circle cx="12" cy="12" r="8.7" fill="' + color + '"/>' +
        '<circle cx="12" cy="12" r="6.4" fill="none" stroke="' + ringStroke + '" stroke-opacity=".95" stroke-width="1.5"/>' + check(checkColor);
    }
    // الافتراضي: ختم مسنن
    return scallop(teeth || 12, color, 9) + '<circle cx="12" cy="12" r="8.7" fill="' + color + '"/>' + check(checkColor);
  }

  /* ===== الافتراضي (مجموعة A) — بيستخدم لو الجدول مش موجود ===== */
  var DEFAULT_STYLE = {
    admin:      { shape: 'scallop', color: GOLD,   filled: true, teeth: 16 },
    owner:      { shape: 'scallop', color: GOLD,   filled: true, teeth: 16 },
    moderator:  { shape: 'scallop', color: GOLD,   filled: true, teeth: 16 },
    center:     { shape: 'ring',    color: PURPLE, filled: true },
    center_tech:{ shape: 'ring',    color: PURPLE, filled: true },
    parts:      { shape: 'ring',    color: PURPLE, filled: true },
    tech:       { shape: 'scallop', color: PURPLE, filled: true },
    customer:   { shape: 'circle',  color: PURPLE, filled: true }
  };

  window.VRF_ROLE_NAMES = {
    admin: 'إدارة',
    owner: 'مالك الموقع / إدارة',
    moderator: 'مشرف / إدارة',
    customer: 'عميل',
    tech: 'فني حر',
    center_tech: 'فني تابع لمركز',
    center: 'مركز',
    parts: 'تاجر قطع غيار'
  };

  /* أسماء الدور بتيجي من مصادر مختلفة (الدالة في السيرفر، جدول الفنيين،
     الصفحة نفسها). بنوحّدها هنا مرة واحدة عشان أي اسم زي technician أو centre
     يترسم بالشكل الصح بدل ما يختفي أو يطلع بعلم غلط. */
  var ROLE_ALIAS = {
    technician: 'tech', tech_free: 'tech', free_tech: 'tech', freelance: 'tech',
    freelancer: 'tech', freelancetech: 'tech', technician_free: 'tech',
    center_technician: 'center_tech', centertech: 'center_tech', affiliated_tech: 'center_tech',
    centre: 'center', markaz: 'center',
    merchant: 'parts', store: 'parts', seller: 'parts', trader: 'parts',
    client: 'customer', user: 'customer',
    owner: 'admin', moderator: 'admin', management: 'admin'
  };
  window.vrfNormRole = function (role) {
    var s = String(role == null ? '' : role).trim().toLowerCase();
    if (!s) return '';
    if (window.VRF_ROLE_NAMES[s]) return s;
    return ROLE_ALIAS[s] || '';
  };

  // أسماء الشكل والألوان المسموحة — نفس القوايم اللي في لوحة الأدمن
  window.VRF_SHAPES = ['scallop', 'ring', 'circle', 'shield', 'pill', 'hex'];
  window.VRF_COLORS = [
    { hex: '#481A8F', name: 'بنفسجي' },
    { hex: '#6B3BF7', name: 'بنفسجي فاتح' },
    { hex: '#B45309', name: 'ذهبي' },
    { hex: '#0F766E', name: 'أخضر' },
    { hex: '#1E3A8A', name: 'كحلي' },
    { hex: '#111827', name: 'أسود' }
  ];

  var STYLE = null;   // { role: {shape,color,filled} } من الجدول

  window.vrfSpec = function (role) {
    var r = window.vrfNormRole(role) || String(role || '');
    if (STYLE && STYLE[r]) return STYLE[r];
    if (DEFAULT_STYLE[r]) return DEFAULT_STYLE[r];
    // دور جديد مش معروف: ختم بنفسجي (زي الفني الحر)
    return DEFAULT_STYLE.tech;
  };

  function svgFor(role, onDark) {
    var spec = window.vrfSpec(role);
    var name = window.VRF_ROLE_NAMES[role] || '';
    return '<svg class="vrf-svg" viewBox="0 0 24 24" role="img" aria-label="موثّق" focusable="false">' +
      '<title>' + ('موثّق' + (name ? ' · ' + name : '')) + '</title>' +
      shapeSvg(spec.shape, spec.color, spec.filled !== false, spec.teeth, onDark) + '</svg>';
  }

  window.vrfRoleSvg = function (role, withWord, onDark) {
    role = window.vrfNormRole(role) || role;
    if (!role || !window.VRF_ROLE_NAMES[role]) return '';
    var spec = window.vrfSpec(role);
    var name = window.VRF_ROLE_NAMES[role] || '';
    return '<svg class="vrf-svg" viewBox="0 0 24 24" role="img" aria-label="موثّق" focusable="false">' +
      '<title>' + ('موثّق' + (name ? ' · ' + name : '')) + '</title>' +
      shapeSvg(spec.shape, spec.color, spec.filled !== false, spec.teeth, onDark) + '</svg>' +
      (withWord ? '<span class="vrf-word">موثّق</span>' : '');
  };

  // معاينة للوحة الأدمن: الشكل بلون معيّن قبل الحفظ
  window.vrfPreview = function (shape, color, filled, onDark) {
    return '<svg viewBox="0 0 24 24" style="width:100%;height:100%;display:block">' +
      shapeSvg(shape, color, filled !== false, null, onDark) + '</svg>';
  };

  // توافق قديم: vrfSvg(style, withWord, isCenter)
  window.vrfSvg = function (style, withWord, isCenter) {
    if (isCenter) return window.vrfRoleSvg('center_tech', withWord);
    return window.vrfRoleSvg(style === 'circle' ? 'customer' : 'tech', withWord);
  };

  // نداء من غير دور معروف = مفيش علامة (عشان ما تظهرش علامة في أي مكان بالغلط)
  function knownRole(role) {
    role = window.vrfNormRole(role) || role;
    return typeof role === 'string' && role !== '' && !!window.VRF_ROLE_NAMES[role];
  }

  window.vrfHtml = function (withWord, role, size, onDark) {
    if (!knownRole(role)) return '';
    return '<span class="vrf' + (withWord ? ' with-word' : '') + (size === 'sm' ? ' sm' : '') + (onDark ? ' on-dark' : '') + '">' +
      window.vrfRoleSvg(role, withWord, onDark) + '</span>';
  };

  window.vrfChip = function (withWord, role, size, onDark) {
    role = window.vrfNormRole(role) || role;
    var s = document.createElement('span');
    if (!knownRole(role)) { s.className = 'vrf-empty'; return s; }
    s.className = 'vrf' + (withWord ? ' with-word' : '') + (size === 'sm' ? ' sm' : '') + (onDark ? ' on-dark' : '');
    s.setAttribute('data-vrf-role', role);
    s.innerHTML = window.vrfRoleSvg(role, withWord, onDark);
    if (onDark) s.setAttribute('data-vrf-dark', '1');
    return s;
  };

  // نطاق اختياري: لو الصفحة حددت window.VRF_SCOPE، مفيش علامة تترسم برّه العنصر ده.
  // لوحة الأدمن بتستخدمه عشان العلامة تظهر في تاب «التوثيق» بس.
  function inScope(node) {
    // الدرج/الهيدر بتاع الموقع مش جوه اللوحة — العلامة فيهم بتظهر في كل الصفحات
    try {
      if (node && node.closest && node.closest('.tb-acc, .tb-drawer, header')) return true;
    } catch (e) {}
    var sel = window.VRF_SCOPE;
    if (!sel) return true;
    try {
      var root = document.querySelector(sel);
      return !!(root && node && root.contains(node));
    } catch (e) { return true; }
  }


  /* ===== علامة الإدارة: من الدور، مش من التوثيق =====
     أي حساب في admin_roles (مالك أو مشرف — الاتنين نفس العلامة الذهبية)
     بياخدها أوتوماتيك، حتى لو مش متوثّق. ولو اتشال، بترجع حالته هو.
     السؤال بيتم عن الـids اللي على الشاشة بس، والرد boolean — مفيش أدوار
     ومفيش ليستة إدارة بتترجع لأي حد. */
  var STAFF_KEY = 'repair_staff_ids_v2';
  var STAFF_TTL = 5 * 60 * 1000;
  var staffMap = {};       // id -> true | false (اتسأل عنه)
  var staffPending = {};   // id -> true

  function readStaffCache() {
    try {
      var raw = localStorage.getItem(STAFF_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.at || (Date.now() - o.at) > STAFF_TTL) return null;
      return o.map || null;
    } catch (e) { return null; }
  }
  function writeStaffCache() {
    try { localStorage.setItem(STAFF_KEY, JSON.stringify({ at: Date.now(), map: staffMap })); } catch (e) {}
  }
  function pickSb() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }

  window.vrfStaffFetch = function (ids) {
    var list = (ids || []).filter(Boolean).map(String);
    if (!list.length) return Promise.resolve(staffMap);
    if (!Object.keys(staffMap).length) {
      var c = readStaffCache();
      if (c) staffMap = c;
    }
    var need = list.filter(function (id) { return !(id in staffMap) && !staffPending[id]; });
    if (!need.length) return Promise.resolve(staffMap);
    var sb = pickSb();
    if (!sb || !sb.rpc) return Promise.resolve(staffMap);
    need.forEach(function (id) { staffPending[id] = true; });
    return sb.rpc('staff_ids_for', { p_ids: need }).then(function (r) {
      need.forEach(function (id) { delete staffPending[id]; staffMap[id] = false; });
      if (r && !r.error && Array.isArray(r.data)) {
        r.data.forEach(function (x) {
          var id = (x && typeof x === 'object') ? (x.user_id || x.staff_ids_for || '') : x;
          if (id) staffMap[String(id)] = true;
        });
      }
      if (r && !r.error) writeStaffCache();
      return staffMap;
    }).catch(function () {
      need.forEach(function (id) { delete staffPending[id]; });
      return staffMap;
    });
  };

  /* vrfRoleFor(uid, roleIfVerified) — 'admin' لو من الإدارة، وإلا دور التوثيق العادي */
  window.vrfRoleFor = function (uid, fallbackRole) {
    var k = uid ? String(uid) : '';
    if (k && staffMap[k] === true) return 'admin';
    /* نوع الحساب الحقيقي من السيرفر (users_badge_types) بيغلب أي تخمين محلي:
       إدارة > مركز > فني > عميل */
    try { if (k && typeof BTYPE !== 'undefined' && BTYPE[k]) return BTYPE[k]; } catch (e) {}
    return window.vrfNormRole(fallbackRole) || fallbackRole || '';
  };

  window.vrfApplyStaff = function (ids, repaint) {
    return window.vrfStaffFetch(ids).then(function () {
      try { if (typeof repaint === 'function') repaint(); } catch (e) {}
    });
  };

  /* ===== نوع الحساب الحقيقي =====
     الشارة بتترسم من نوع الحساب (إدارة / مركز / فني / عميل) اللي بترجّعه دالة
     users_badge_types في سوبابيز، وبنكمّلها بجدول الفنيين العام (public_techs)
     لأن الدالة ساعات مابتلاقيش صف الفني (صف بـ user_id فاضي أو لسه مش مفعّل)
     فبترجّع «عميل» — وده اللي كان بيخلي الفني يطلع بعلامة العميل.
     السؤال مرة واحدة لكل اللي على الشاشة، والرد بيتخزن ١٠ دقايق في المتصفح
     عشان الصفحة تفتح بالعلامة الصح من غير ما تستنى. */
  var BTYPE = {}, BTYPE_MISS = {}, BTYPE_WAIT = {}, BTYPE_IDS = [], BTYPE_T = null;
  var BTYPE_KEY = 'repair_btype_v2';
  var BTYPE_TTL = 10 * 60 * 1000;

  (function readBtypeCache() {
    try {
      var raw = localStorage.getItem(BTYPE_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (!o || !o.at || (Date.now() - o.at) > BTYPE_TTL || !o.map) return;
      for (var k in o.map) { if (o.map[k]) BTYPE[k] = window.vrfNormRole(o.map[k]) || 'customer'; }
    } catch (e) {}
  })();

  function writeBtypeCache() {
    try { localStorage.setItem(BTYPE_KEY, JSON.stringify({ at: Date.now(), map: BTYPE })); } catch (e) {}
  }

  window.vrfBadgeFor = function (uid, fallback) {
    var k = String(uid || '');
    var fb = window.vrfNormRole(fallback) || fallback || '';
    if (!k) return fb;
    var base = BTYPE[k] || fb;
    try { return window.vrfRoleFor(k, base) || base; } catch (e) { return base; }
  };

  /* بيعيد رسم شارة واحدة في مكانها (من غير ما يشيلها ويحطها تاني) */
  function paintChip(n, role) {
    if (!n || !window.VRF_ROLE_NAMES[role]) return;
    n.setAttribute('data-vrf-role', role);
    n.innerHTML = window.vrfRoleSvg(role, (n.className || '').indexOf('with-word') >= 0, n.getAttribute('data-vrf-dark') === '1');
    n.removeAttribute('data-vrf-guess');
  }

  function repaintUid(k) {
    if (!k || !BTYPE[k]) return;
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.vrf[data-vrf-uid]'), function (n) {
        if (n.getAttribute('data-vrf-uid') === k) paintChip(n, BTYPE[k]);
      });
    } catch (e) {}
  }

  /* أي شارة اترسمت بالتخمين قبل ما الرد يوصل بتتصحّح كلها مرة واحدة */
  function repaintGuesses() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.vrf[data-vrf-guess="1"]'), function (n) {
        var k = n.getAttribute('data-vrf-uid') || '';
        if (k && BTYPE[k]) paintChip(n, BTYPE[k]);
      });
    } catch (e) {}
  }

  function btypeFlush() {
    BTYPE_T = null;
    var ids = BTYPE_IDS.slice(0, 200);
    BTYPE_IDS = [];
    var c = pickSb();
    if (!ids.length || !c || !c.rpc) return;
    var answered = false;
    c.rpc('users_badge_types', { p_ids: ids }).then(function (r) {
      if (!r || r.error || !r.data) return;
      answered = true;
      r.data.forEach(function (x) {
        var k = String((x && (x.user_id || x.users_badge_types)) || '');
        if (!k) return;
        BTYPE[k] = window.vrfNormRole(x.badge_type) || 'customer';
      });
      /* تكملة من جدول الفنيين العام: لو الدالة قالت «عميل» والحساب عنده صف فني
         فالفني هو الصح (الفني اللي بيطلب كعميل بيفضل بعلامة الفني). */
      var p = null;
      try {
        p = c.from('public_techs').select('user_id,center_id,verified').in('user_id', ids)
          .then(function (t) {
            ((t && !t.error && t.data) || []).forEach(function (row) {
              var k = String((row && row.user_id) || '');
              if (!k) return;
              if (!BTYPE[k] || BTYPE[k] === 'customer') BTYPE[k] = row.center_id ? 'center_tech' : 'tech';
            });
          }, function () {});
      } catch (e) {}
      return p;
    }).then(function () {
      writeBtypeCache();
      ids.forEach(function (k) {
        if (BTYPE[k]) { repaintUid(k); BTYPE_WAIT[k] = []; }
        else if (answered) { BTYPE_MISS[k] = 1; }
      });
      repaintGuesses();
    }, function () {});
  }

  /* vrfBadgePaint(node, uid, fallback, isVerified)
     isVerified === false → مفيش علامة خالص (والتخمين مابيتسجّلش عشان مايتحوّلش
     لعلامة بعد كده بالغلط). isVerified فاضية → بنعتبر فيه توثيق لو فيه دور. */
  window.vrfBadgePaint = function (node, uid, fallback, isVerified) {
    if (!node) return;
    var k = String(uid || '');
    var fb = window.vrfNormRole(fallback) || fallback || '';
    var ok = (isVerified === true) || (isVerified === undefined && !!fb);
    if (!ok) {
      try { var o = node.querySelector ? node.querySelector('.vrf') : null; if (o) o.remove(); } catch (e) {}
      return;
    }
    try { window.vrfPaint(node, window.vrfBadgeFor(k, fb), 'sm'); } catch (e) {}
    var chip = node.querySelector ? node.querySelector('.vrf') : null;
    if (chip) {
      if (k) chip.setAttribute('data-vrf-uid', k);
      if (k && !BTYPE[k]) chip.setAttribute('data-vrf-guess', '1');
      else chip.removeAttribute('data-vrf-guess');
    }
    if (!k || BTYPE[k] || BTYPE_MISS[k]) return;
    (BTYPE_WAIT[k] = BTYPE_WAIT[k] || []).push(node);
    if (BTYPE_IDS.indexOf(k) < 0) BTYPE_IDS.push(k);
    if (BTYPE_T) clearTimeout(BTYPE_T);
    BTYPE_T = setTimeout(btypeFlush, 140);
  };

  window.vrfInto = function (node, isVerified, withWord, role, size, onDark) {
    if (!node || isVerified !== true || !inScope(node)) return;
    if (node.querySelector && node.querySelector('.vrf')) return;
    node.appendChild(window.vrfChip(withWord, role, size, onDark));
  };

  /* vrfPaint(node, role, size, onDark) — بيحط العلامة أو بيشيلها لو الدور فاضي */
  window.vrfPaint = function (node, role, size, onDark) {
    if (!node) return;
    if (!inScope(node)) return;
    role = window.vrfNormRole(role) || role;
    var old = node.querySelector ? node.querySelector('.vrf') : null;
    if (!role || !window.VRF_ROLE_NAMES[role]) { if (old) old.remove(); return; }
    if (old) old.remove();
    var chip = window.vrfChip(false, role, size || 'sm', onDark);
    // لو جوه العنصر سطر تاني (زي #chatSub) بنحط العلامة جنب الاسم مش تحته
    var sub = node.querySelector ? node.querySelector('#chatSub') : null;
    if (sub && sub.parentNode === node) node.insertBefore(chip, sub);
    else node.appendChild(chip);
  };

  /* ===== قراءة الإعداد من الداتابيز =====
     بيتقرا مرة، بيتخزن في المتصفح ١٠ دقايق، ولو أي حاجة فشلت بنكمل بالافتراضي.
     التغيير من لوحة الأدمن بيوصل لكل الناس في خلال المدة دي بدون ريفريش للكود. */
  var KEY = 'repair_vrf_style_v1';
  var TTL = 10 * 60 * 1000;

  function fromCache() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.at || (Date.now() - o.at) > TTL) return null;
      return o.rows || null;
    } catch (e) { return null; }
  }
  function toCache(rows) {
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), rows: rows })); } catch (e) {}
  }
  window.vrfClearCache = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    try { localStorage.removeItem(BTYPE_KEY); } catch (e) {}
    BTYPE = {}; BTYPE_MISS = {};
    STYLE = null;
  };

  function applyRows(rows) {
    if (!rows || !rows.length) return;
    var m = {};
    rows.forEach(function (r) {
      if (!r || !r.role) return;
      m[String(r.role)] = {
        shape: String(r.shape || 'scallop'),
        color: String(r.color || PURPLE),
        filled: r.filled !== false
      };
    });
    // الإدارة: المالك والمشرف ليهم نفس العلامة
    if (m.admin) { m.owner = m.admin; m.moderator = m.admin; }
    STYLE = m;
  }
  window.vrfApplyStyle = applyRows;

  (function loadStyle() {
    var cached = fromCache();
    if (cached) { applyRows(cached); return; }
    try {
      var c = (typeof supabaseClient !== 'undefined' && supabaseClient) ? supabaseClient : window.supabaseClient;
      if (!c || !c.from) return;
      c.from('verify_style').select('role,shape,color,filled').then(function (r) {
        if (!r || r.error || !r.data || !r.data.length) return;
        applyRows(r.data);
        toCache(r.data);
        // نعيد رسم العلامات اللي اتكتبت قبل ما نوصل للجدول
        try {
          Array.prototype.forEach.call(document.querySelectorAll('.vrf'), function (n) {
            var role = n.getAttribute('data-vrf-role');
            if (!role) return;
            n.innerHTML = window.vrfRoleSvg(role, false, n.getAttribute('data-vrf-dark') === '1');
          });
        } catch (e) {}
      }, function () {});
    } catch (e) {}
  })();

  /* ===== اختصار اسم المركز (أدمن) ===== */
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
      'border-radius:999px;border:1px solid #8E66EA;background:#F5F1FF;color:#3F1676;font-size:10.5px;font-weight:700;white-space:nowrap';
    s.title = 'تابع لـ ' + (centerName || 'مركز');
    s.textContent = 'مركز · ' + window.vrfCenterCode(centerName);
    return s;
  };

  // خريطة «id → متوثّق» من أي جدول فيه عمود verified
  // الجداول الأصلية مبقتش مقروءة للزائر — بنقرا من العروض العامة، ولو لسه مش موجودة نرجع للجدول
  var VRF_VIEW = { technicians: 'public_techs', customers: 'public_customers' };
  window.vrfMap = function (table, key) {
    key = key || 'id';
    var view = VRF_VIEW[table] || table;
    function read(src) {
      return supabaseClient.from(src).select(key + ', verified').then(function (r) {
        if (r && r.error) throw new Error('view-missing');
        var m = {};
        ((r && r.data) || []).forEach(function (x) { if (x && x.verified) m[String(x[key])] = true; });
        return m;
      });
    }
    try {
      return read(view).catch(function () {
        return (view === table) ? {} : read(table).catch(function () { return {}; });
      });
    } catch (e) {
      return Promise.resolve({});
    }
  };

  /* أي حاجة رسمت علامة قبل ما الملف ده يوصل (زي الدرج) بتعيد الرسم هنا */
  try {
    setTimeout(function () {
      try { window.dispatchEvent(new Event('repair:badge-ready')); } catch (e) {}
    }, 0);
  } catch (e) {}
})();
