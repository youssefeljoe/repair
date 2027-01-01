/* =====================================================================
   order-privacy.js — خصوصية نص الطلب (قاعدة يوسف ١ يناير)
   ---------------------------------------------------------------------
   ١) أي رقم موبايل مكتوب جوه نص الطلب ما يظهرش كأرقام خالص.
      بداله بيظهر زرارين: «واتساب» و«مكالمة» بيفتحوا على الرقم على طول.
   ٢) العنوان وتفاصيل الطلب ما تظهرش غير بعد ما الفني يقبل الطلب.
   ٣) الطلب اللي بيتعرض في الساحة/الرئيسية/لوحة الفني كلهم بيستخدموا الملف ده.

   الاستخدام:
     OP.mask(text)   -> HTML جاهز (النص متأمّن + زراير واتساب/مكالمة)
     OP.plain(text)  -> نص عادي للعرض (الرقم بيتشال ويحل محله كلام)
     OP.accepted(status) -> true لو الفني قبل الطلب
     OP.canCall()    -> الزراير بتظهر للمسجلين بس
   ===================================================================== */
(function () {
  'use strict';
  if (window.OP) return;

  var AR = '٠١٢٣٤٥٦٧٨٩';
  var FA = '۰۱۲۳۴۵۶۷۸۹';

  /* نسخة من النص بأرقام إنجليزي (نفس الطول بالحرف — عشان المؤشرات تفضل مظبوطة) */
  function asciiCopy(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      var a = AR.indexOf(c);
      var f = FA.indexOf(c);
      out += (a > -1) ? String(a) : ((f > -1) ? String(f) : c);
    }
    return out;
  }

  /* موبايل مصري: 01[0125] + 8 أرقام، وبيتقبل +20 / 0020 / مسافات وشرطات */
  var RE = /(?<!\d)(?:\+|00)?(?:20)?[\s.\-]?0?1[0125](?:[\s.\-]?\d){8}(?!\d)/g;

  function intl(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.indexOf('0020') === 0) d = d.slice(2);
    if (d.indexOf('20') === 0 && d.length >= 12) return d;
    if (d.charAt(0) === '0') return '20' + d.slice(1);
    return d;
  }

  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function found(s) {
    var a = asciiCopy(s);
    var hits = [];
    var m;
    RE.lastIndex = 0;
    while ((m = RE.exec(a)) !== null) {
      var digits = m[0].replace(/\D/g, '');
      if (digits.length < 10) continue;
      hits.push({ start: m.index, end: m.index + m[0].length, intl: intl(m[0]) });
    }
    return hits;
  }

  function hasPhone(s) { return found(String(s || '')).length > 0; }

  /* HTML: النص زي ما هو + زراير مكان الرقم */
  function mask(s) {
    var src = String(s == null ? '' : s);
    var hits = found(src);
    if (!hits.length) return esc(src);
    var out = '';
    var at = 0;
    hits.forEach(function (h) {
      out += esc(src.slice(at, h.start));
      out += buttons(h.intl);
      at = h.end;
    });
    out += esc(src.slice(at));
    return out;
  }

  /* نص رسالة واتساب الجاهزة (نص يوسف المعتمد).
     {اسم} و{تخصص} بيتعبّوا من حساب الفني اللي بيدوس.
     لو واحد منهم مش موجود، الجزء بتاعه بيتشال والجملة تفضل سليمة. */
  var WA_TEXT = 'أهلاً، أنا {اسم} فني {تخصص} من REPAIR. وصلني طلبك وأنا جاهز أساعدك، تحب نتفق على ميعاد؟';
  var WA_NAME = '';
  var WA_SPEC = '';

  function setWaText(t) { WA_TEXT = String(t == null ? '' : t); }

  /* بيتنادى من صفحة الفني أول ما بياناته توصل */
  function setWaIdentity(name, spec) {
    WA_NAME = String(name || '').trim();
    WA_SPEC = String(spec || '').split(/[،,\/|]+/)[0].trim();   /* أول تخصص بس */
  }

  function waMessage() {
    var t = String(WA_TEXT || '');
    var n = WA_NAME || String(window.__waName || '').trim();
    var sp = WA_SPEC || String(window.__profileSpec || '').split(/[،,\/|]+/)[0].trim();
    if (n && sp) return t.replace('{اسم}', n).replace('{تخصص}', sp);
    if (n) return t.replace('أنا {اسم} فني {تخصص} من REPAIR', 'أنا {اسم} من REPAIR')
                     .replace('{اسم}', n).replace(' فني {تخصص}', '');
    if (sp) return t.replace('أنا {اسم} فني {تخصص} من REPAIR', 'أنا فني {تخصص} من REPAIR')
                     .replace('{تخصص}', sp);
    return t.replace('أنا {اسم} فني {تخصص} من REPAIR', 'أنا من REPAIR');
  }

  function waHref(num) {
    var base = 'https://wa.me/' + num;
    var t = String(waMessage() || '').trim();
    return t ? (base + '?text=' + encodeURIComponent(t)) : base;
  }

  /* زراير واتساب/مكالمة لأي رقم تواصل (خانة الموبايل بس) */
  function phoneButtons(raw) {
    var num = intl(raw);
    if (!num) return '';
    return '<span class="op-acts">' +
      '<span class="op-act op-wa" role="button" tabindex="0" data-href="' + esc(waHref(num)) + '" data-new="1">واتساب</span>' +
      '<span class="op-act op-call" role="button" tabindex="0" data-href="' + esc('tel:+' + num) + '">مكالمة</span>' +
      '</span>';
  }

  function buttons(num) {
    if (!canCall()) return '<span class="op-hint">رقم موبايل — بيتواصل عليه بعد القبول</span>';
    return phoneButtons(num);
  }

  /* نص عادي (جوه صفوف مش ممكن يبقى فيها زراير) */
  function plain(s) {
    var src = String(s == null ? '' : s);
    var hits = found(src);
    if (!hits.length) return src;
    var out = '';
    var at = 0;
    hits.forEach(function (h) {
      out += src.slice(at, h.start);
      out += ' [رقم موبايل — واتساب / مكالمة] ';
      at = h.end;
    });
    out += src.slice(at);
    return out.replace(/\s+/g, ' ').trim();
  }

  /* الفني قبل الطلب ولا لأ — قبل القبول مفيش عنوان ولا تفاصيل */
  var ACCEPTED = ['accepted', 'in_progress', 'on_way', 'done', 'completed', 'finished', 'closed'];
  function accepted(status) {
    return ACCEPTED.indexOf(String(status || '').toLowerCase()) !== -1;
  }

  /* زراير التواصل للمسجلين بس — الزائر ما يشوفش وسيلة تواصل بالعميل */
  function canCall() {
    try {
      if (window.ME || window.ME_USER || window.MY_UID || window.ME_CUST) return true;
      var k = Object.keys(window.localStorage);
      for (var i = 0; i < k.length; i++) {
        if (/^sb-.*-auth-token$/.test(k[i])) return true;
      }
    } catch (e) {}
    return false;
  }

  /* تفاصيل الطلب: العنوان والموبايل بعد القبول بس */
  function details(row) {
    var r = row || {};
    var ok = accepted(r.status);
    return {
      ok: ok,
      address: ok ? (r.customer_address || r.address || '') : '',
      area: [r.governorate, r.city].filter(Boolean).join(' - '),
      phone: ok ? (r.customer_phone || '') : ''
    };
  }

  /* ستايل الزراير — بيتحط مرة واحدة */
  function css() {
    if (document.getElementById('opCss')) return;
    var st = document.createElement('style');
    st.id = 'opCss';
    st.textContent =
      '.op-acts{display:inline-flex;gap:6px;vertical-align:middle;margin:0 4px}' +
      '.op-act{display:inline-flex;align-items:center;justify-content:center;padding:5px 12px;border-radius:999px;' +
      'font-size:12px;font-weight:800;line-height:1.4;color:#fff;cursor:pointer;border:0;white-space:nowrap;' +
      'font-family:inherit;box-shadow:0 1px 3px rgba(0,0,0,.14)}' +
      '.op-wa{background:#1FAF54}.op-call{background:#0B5ED7}' +
      '.op-act:active{transform:translateY(1px)}' +
      '.op-hint{display:inline-block;margin:0 4px;font-size:12px;font-weight:700;color:#6b7280;background:#f3f4f6;border-radius:8px;padding:2px 8px}' +
      '.op-phone-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
      '.op-lock{font-size:12px;font-weight:700;color:#92400E;background:#FFF7EC;border-radius:8px;padding:3px 9px}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* الضغط على الزرار: بنوقّف أي كليك تاني (كارت/مودال) وبنفتح على طول */
  function wire() {
    css();
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('.op-act') : null;
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      var href = el.getAttribute('data-href') || '';
      if (!href) return;
      if (el.getAttribute('data-new')) window.open(href, '_blank', 'noopener');
      else window.location.href = href;
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var el = e.target && e.target.classList && e.target.classList.contains('op-act') ? e.target : null;
      if (!el) return;
      e.preventDefault();
      el.click();
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();

  window.OP = {
    phoneButtons: phoneButtons,
    setWaText: setWaText,
    setWaIdentity: setWaIdentity,
    waMessage: waMessage,
    waHref: waHref,
    mask: mask,
    plain: plain,
    hasPhone: hasPhone,
    accepted: accepted,
    canCall: canCall,
    details: details,
    intl: intl
  };
})();
