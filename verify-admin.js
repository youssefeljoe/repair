/* ===== قسم التوثيق في لوحة الأدمن =====
   أربع ليستات: عملاء / فنيين / فنيين تابعين لمركز / مراكز.
   كل صف بيقول سبب وجوده: البيانات كاملة أو ناقص إيه بالظبط، وفيه زرار توثيق.
   التوثيق بيتحفظ في accounts.verified، وبيتنسخ على technicians.verified عشان الشارة تبان للناس. */
(function () {
  var CSS = [
    '.vrf-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 16px}',
    '.vrf-tab{padding:9px 16px;border:1.5px solid #E4DBF7;background:#fff;color:#3B1578;border-radius:999px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer}',
    '.vrf-tab.on{background:#4C1D95;border-color:#4C1D95;color:#fff}',
    '.vrf-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid #EFEAF9;border-radius:14px;padding:12px 14px;margin-bottom:10px}',
    '.vrf-row .vrf-who{flex:1;min-width:190px}',
    '.vrf-row .vrf-nm{font-size:14.5px;font-weight:700;color:#241056;display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '.vrf-row .vrf-meta{font-size:12.5px;color:#8A83A3;margin-top:3px;line-height:1.7;direction:ltr;text-align:right;unicode-bidi:plaintext}',
    '.vrf-row .vrf-why{flex:1;min-width:170px;font-size:12.5px;line-height:1.8}',
    '.vrf-row .vrf-ok{color:#15803D;font-weight:700}',
    '.vrf-row .vrf-miss{color:#B45309;font-weight:700}',
    '.vrf-row .vrf-btn{padding:9px 16px;border-radius:10px;border:1.5px solid #4C1D95;background:#fff;color:#4C1D95;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}',
    '.vrf-row .vrf-btn.on{background:#4C1D95;color:#fff}',
    '.vrf-row .vrf-btn[disabled]{opacity:.55;cursor:default}',
    '.vrf-empty{font-size:13.5px;color:#8A83A3;padding:14px 0}'
  ].join('\n');

  var TYPES = [
    { key: 'customer', label: 'عملاء' },
    { key: 'tech', label: 'فنيين' },
    { key: 'center_tech', label: 'فنيين تابعين لمركز' },
    { key: 'center', label: 'مراكز' }
  ];

  var cur = 'customer';
  var ITEMS = { customer: [], tech: [], center_tech: [], center: [] };
  var loading = false;

  function injectCss() {
    if (document.getElementById('vrfAdmCss')) return;
    var st = document.createElement('style');
    st.id = 'vrfAdmCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function txt(v) { return String(v == null ? '' : v).trim(); }
  function digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  function phoneOk(v) { var d = digits(v); return d.length === 11 && d.slice(0, 2) === '01'; }

  // قاعدة «البيانات كاملة» — بترجع اللي ناقص، ولو فاضية يبقى الحساب جاهز للتوثيق
  function missing(kind, r) {
    var m = [];
    if (txt(r.full_name || r.name).length < 3) m.push('الاسم');
    if (!phoneOk(r.phone)) m.push('الموبايل 11 رقم');
    if (!txt(r.governorate)) m.push('المحافظة');
    if (!txt(r.city)) m.push('المدينة/المركز');
    if (!txt(r.address)) m.push('العنوان');
    if (kind === 'tech' || kind === 'center_tech') {
      if (!txt(r.specialty)) m.push('التخصص');
    }
    if (kind === 'center_tech' && !txt(r.center_id)) m.push('المركز');
    return m;
  }

  function build(accounts, centers) {
    ITEMS = { customer: [], tech: [], center_tech: [], center: [] };
    (accounts || []).forEach(function (a) {
      var role = String(a.role || '').toLowerCase();
      if (role === 'customer') ITEMS.customer.push(a);
      else if (role === 'technician') {
        if (txt(a.center_id)) ITEMS.center_tech.push(a);
        else ITEMS.tech.push(a);
      }
    });
    (centers || []).forEach(function (c) { ITEMS.center.push(c); });
  }

  function typeLabel(kind) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].key === kind) return TYPES[i].label;
    return '';
  }

  function renderTabs() {
    var wrap = document.getElementById('vrfTabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    TYPES.forEach(function (t) {
      var b = el('button', 'vrf-tab' + (t.key === cur ? ' on' : ''), t.label + ' (' + ITEMS[t.key].length + ')');
      b.type = 'button';
      b.setAttribute('data-vtype', t.key);
      b.addEventListener('click', function () {
        cur = t.key;
        renderTabs();
        renderList();
      });
      wrap.appendChild(b);
    });
  }

  function renderList() {
    var box = document.getElementById('vrfList');
    var countEl = document.getElementById('vrfCount');
    if (!box) return;
    box.innerHTML = '';

    var rows = ITEMS[cur] || [];
    var ready = rows.filter(function (r) { return missing(cur, r).length === 0; }).length;
    if (countEl) countEl.textContent = rows.length + ' حساب · ' + ready + ' بياناتهم كاملة';

    if (!rows.length) {
      box.appendChild(el('div', 'vrf-empty', 'مفيش حسابات في القسم ده لسه.'));
      return;
    }

    // اللي بياناتهم كاملة الأول، وبعدين اللي ناقص
    rows.slice().sort(function (a, b) {
      var ma = missing(cur, a).length, mb = missing(cur, b).length;
      if (ma !== mb) return ma - mb;
      return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    }).forEach(function (r) {
      var miss = missing(cur, r);
      var row = el('div', 'vrf-row');

      var who = el('div', 'vrf-who');
      var nm = el('div', 'vrf-nm', txt(r.full_name || r.name) || 'من غير اسم');
      if (r.verified) {
        var chip = el('span', 'vrf', 'موثّق');
        chip.style.cssText = 'display:inline-flex;align-items:center;background:#E9F7EE;color:#15803D;border:1px solid #C6EBD2;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:700';
        nm.appendChild(chip);
      }
      who.appendChild(nm);
      var metaBits = [];
      if (r.email) metaBits.push(r.email);
      if (r.phone) metaBits.push(r.phone);
      metaBits.push(typeLabel(cur));
      who.appendChild(el('div', 'vrf-meta', metaBits.join(' · ')));
      row.appendChild(who);

      var why = el('div', 'vrf-why');
      if (!miss.length) {
        why.appendChild(el('span', 'vrf-ok', 'البيانات كاملة ✓'));
        why.appendChild(el('div', '', 'الاسم والموبايل والمحافظة والمدينة والعنوان' +
          ((cur === 'tech' || cur === 'center_tech') ? ' والتخصص' : '') +
          (cur === 'center_tech' ? ' والمركز' : '') + ' كلهم موجودين.'));
      } else {
        why.appendChild(el('span', 'vrf-miss', 'ناقص: ' + miss.join('، ')));
        why.appendChild(el('div', '', 'لحد ما يتكمل، الحساب مش بيتوثّق.'));
      }
      row.appendChild(why);

      var btn = el('button', 'vrf-btn' + (r.verified ? ' on' : ''), r.verified ? 'إلغاء التوثيق' : 'توثيق');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        toggle(r, btn);
      });
      row.appendChild(btn);

      box.appendChild(row);
    });
  }

  async function toggle(item, btn) {
    var v = !item.verified;
    btn.disabled = true;
    btn.textContent = '...';
    var table = (cur === 'center') ? 'centers' : 'accounts';
    var payload = { verified: v };
    if (table === 'accounts') payload.verified_at = v ? new Date().toISOString() : null;

    var res = await supabaseClient.from(table).update(payload).eq('id', item.id);
    if (res && res.error) {
      btn.disabled = false;
      btn.textContent = v ? 'توثيق' : 'إلغاء التوثيق';
      alert('مش قادر أحفظ التوثيق: ' + res.error.message);
      return;
    }

    // الفني: الشارة بتقرا من جدول technicians، فبننسخ الحالة عليه
    if (cur === 'tech' || cur === 'center_tech') {
      try {
        await supabaseClient.from('technicians').update({ verified: v }).eq('user_id', item.id);
      } catch (e) {}
    }

    item.verified = v;
    renderTabs();
    renderList();
  }

  async function load() {
    if (loading) return;
    loading = true;
    var box = document.getElementById('vrfList');
    if (box) box.innerHTML = '<div class="vrf-empty">جاري التحميل...</div>';
    try {
      var aRes = await supabaseClient.from('accounts').select('*').order('created_at', { ascending: false });
      var cRes = await supabaseClient.from('centers').select('*').order('created_at', { ascending: false });
      build((aRes && aRes.data) || [], (cRes && cRes.data) || []);
      renderTabs();
      renderList();
      if (aRes && aRes.error) {
        if (box) box.innerHTML = '<div class="vrf-empty">مش قادر أقرا الحسابات: ' + aRes.error.message + '</div>';
      }
    } catch (e) {
      if (box) box.innerHTML = '<div class="vrf-empty">حصل خطأ في التحميل.</div>';
    }
    loading = false;
  }

  injectCss();

  var tabBtn = document.querySelector('.adm-tab[data-panel="verify"]');
  if (tabBtn) tabBtn.addEventListener('click', function () { load(); });

  // لو الصفحة اتفتحت على #verify أو المستخدم رجع للقسم بالزرار، نحمّل
  function maybeLoad() { if ((location.hash || '').replace('#', '') === 'verify') load(); }
  window.addEventListener('hashchange', maybeLoad);
  maybeLoad();

  window.vrfAdminReload = load;
})();
