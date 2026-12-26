/* تفاصيل الخطأ التقنية للمطوّر بس — المستخدم بيشوف كلام عربي مفهوم */
window.REPAIR_DEV = window.REPAIR_DEV || /[?&]dev=1/.test(location.search) || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
function devErr(e) {
  if (!window.REPAIR_DEV) return '';
  var m = (e && e.message) ? e.message : (e ? String(e) : '');
  return m ? ' [' + m + ']' : '';
}

/* =====================================================================
   REPAIR — لوحة المركز
   كل البيانات بتيجي من دوال السيرفر (SECURITY DEFINER): المركز بيشوف
   فنيينه وطلباتهم هو بس. مفيش أي قراءة مباشرة لجداول العملاء.
   ===================================================================== */

var CENTER = null;
var TECHS = [];
var ORDERS = [];
var NEWREQS = [];

var STATE_TEXT = {
  accepted: 'مقبول',
  in_progress: 'جاري التنفيذ',
  done: 'مكتمل',
  cancelled: 'ملغي',
  declined: 'اعتذر',
  pending: 'قيد الانتظار'
};

function $(id) { return document.getElementById(id); }

function el(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function fmt(s) {
  if (!s) return '';
  try {
    var d = new Date(s);
    return d.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit' }) + ' — ' +
           d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  } catch (e) { return ''; }
}

function msg(node, text, ok) {
  if (!node) return;
  node.textContent = text;
  node.style.color = ok ? '#15803d' : '#b91c1c';
  setTimeout(function () { if (node.textContent === text) node.textContent = ''; }, 5000);
}

function rpcError(err) {
  var m = (err && err.message) ? err.message : '';
  if (m.indexOf('Could not find') !== -1 || m.indexOf('does not exist') !== -1 ||
      m.indexOf('schema cache') !== -1) {
    return 'خدمة المركز مش جاهزة دلوقتي — كلم الإدارة.' + (window.REPAIR_DEV ? ' [centers-sql.txt]' : '');
  }
  if (m.indexOf('permission') !== -1 || m.indexOf('denied') !== -1) {
    return 'مش مسموح — اتأكد إنك داخل بحساب المركز.';
  }
  return 'حصل خطأ — جرّب تاني.' + devErr(err);
}

/* فنيين معتمدين بس: المعلّق واللي اترفض ما يتحسبوش ضمن فنيين المركز */
function isRejectedTech(t) { return String(t.acc_status || '') === 'rejected'; }
function approvedTechs() {
  return TECHS.filter(function (t) { return !isPendingTech(t) && !isRejectedTech(t); });
}
function myTechIds() {
  var m = {};
  TECHS.forEach(function (t) { if (t && t.user_id != null) m[String(t.user_id)] = 1; });
  return m;
}
/* الطلبات اللي بتخص المركز ده: الجديدة + اللي موجّهة لفني من فنيينه.
   الطلب الموجّه لفني مركز تاني مش من شغله ومش بيتحسب عليه */
function visibleNewReqs() {
  var ids = myTechIds();
  return NEWREQS.filter(function (r) {
    return !r.offered_to || ids[String(r.offered_to)];
  });
}

function baseUrl() {
  if (location.protocol === 'file:') return 'signup.html?center=';
  return location.origin + location.pathname.replace(/[^/]*$/, '') + 'signup.html?center=';
}

/* ---------------- التنقل بين الخانات ---------------- */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.adm-tab'));
  var PANELS = ['overview', 'techs', 'orders', 'newreq', 'profile', 'account'];

  function show(name) {
    tabs.forEach(function (t) { t.classList.toggle('active', t.dataset.panel === name); });
    Array.prototype.forEach.call(document.querySelectorAll('.adm-panel'), function (p) {
      p.classList.toggle('active', p.id === 'panel-' + name);
    });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      show(t.dataset.panel);
      window.scrollTo(0, 0);
    });
  });

  var start = (location.hash || '').replace('#', '');
  show(PANELS.indexOf(start) !== -1 ? start : 'overview');

  // الجرس بره بيحتاج يفتح تاب معيّن
  window.__centerShow = show;

  var out = $('centerLogout');
  if (out) {
    out.addEventListener('click', function (e) {
      e.preventDefault();
      out.disabled = true;
      supabaseClient.auth.signOut().then(function () {
        window.location.replace('center-login.html');
      }, function () {
        window.location.replace('center-login.html');
      });
    });
  }
})();

/* ---------------- لينك الفنيين ---------------- */
function inviteUrl() {
  return (CENTER && CENTER.tech_code) ? (baseUrl() + CENTER.tech_code) : '';
}

function renderLink() {
  var a = $('inviteLink');
  var b = $('ovLink');
  if (a) a.value = inviteUrl();
  if (b) b.value = inviteUrl();
}

function copyText(text, node) {
  if (!text) return;
  function done() { msg(node, 'اتنسخ ✓', true); }
  function fail() { msg(node, 'مش قادر أنسخ — اضغط على اللينك وانسخه بإيدك', false); }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fail);
      return;
    }
  } catch (e) {}
  fail();
}

var copyBtn = $('copyLink');
if (copyBtn) copyBtn.addEventListener('click', function () { copyText(inviteUrl(), $('linkMsg')); });

var ovCopy = $('ovCopy');
if (ovCopy) ovCopy.addEventListener('click', function () { copyText(inviteUrl(), $('ovLinkMsg')); });

var newCodeBtn = $('newCode');
if (newCodeBtn) {
  newCodeBtn.addEventListener('click', async function () {
    if (!confirm('لو غيّرت اللينك، اللينك القديم هيبطل شغل. الفنيين اللي سجلوا خلاص مش هيتأثروا. نكمل؟')) return;
    newCodeBtn.disabled = true;
    msg($('linkMsg'), 'جاري التغيير...', true);
    var res = await supabaseClient.rpc('center_new_tech_code');
    newCodeBtn.disabled = false;
    if (res.error || !res.data) { msg($('linkMsg'), rpcError(res.error), false); return; }
    CENTER.tech_code = res.data;
    renderLink();
    msg($('linkMsg'), 'اللينك اتغير ✓', true);
  });
}

/* ---------------- نظرة عامة ---------------- */
function renderOverview() {
  var approved = approvedTechs();
  var active = 0, acc = 0, run = 0, done = 0, dec = 0;
  approved.forEach(function (t) {
    if (t.is_active !== false) active++;
    acc += Number(t.active_count || 0);
    done += Number(t.done_count || 0);
    dec += Number(t.declined_count || 0);
  });
  ORDERS.forEach(function (o) { if (o.state === 'in_progress') run++; });

  var mineReqs = visibleNewReqs();
  var directed = mineReqs.filter(function (r) { return !!r.offered_to; }).length;
  var pend = TECHS.filter(isPendingTech).length;

  if ($('stTechs')) $('stTechs').textContent = approved.length;
  if ($('stPending')) $('stPending').textContent = pend;
  if ($('stActive')) $('stActive').textContent = active;
  if ($('stAccepted')) $('stAccepted').textContent = acc;
  if ($('stRunning')) $('stRunning').textContent = run;
  if ($('stDone')) $('stDone').textContent = done;
  if ($('stDeclined')) $('stDeclined').textContent = dec;
  if ($('stNew')) $('stNew').textContent = mineReqs.length;
  if ($('stDirected')) $('stDirected').textContent = directed;

  var box = $('ovRecent');
  if (!box) return;
  box.innerHTML = '';

  if (!ORDERS.length) {
    box.appendChild(el('div', 'empty', 'لسه مفيش طلبات على فنيينك.'));
    return;
  }

  ORDERS.slice(0, 5).forEach(function (r) {
    var item = el('div', 'req');

    var head = el('div', 'head');
    head.appendChild(el('span', 'ttl', '#' + (r.order_no || '—') + ' — ' + (r.device_type || 'طلب')));
    head.appendChild(el('span', 'st ' + (r.state || 'accepted'), STATE_TEXT[r.state] || r.state || ''));
    item.appendChild(head);

    var meta = [];
    meta.push(r.technician_name || 'فني');
    if (r.area) meta.push(r.area);
    meta.push(fmt(r.at));
    item.appendChild(el('div', 'meta', meta.join(' • ')));

    box.appendChild(item);
  });
}

/* ---------------- الفنيين ---------------- */
function isPendingTech(t) {
  var st = String(t.acc_status || '');
  if (st === 'pending_center' || st === 'pending') return true;
  // حساب قديم مفيهوش سطر في accounts وموقوف: لسه محتاج قرار من المركز
  if (!st && t.is_active === false) return true;
  return false;
}

function isRejectedTech(t) {
  return String(t.acc_status || '') === 'rejected';
}

async function decideTech(t, approve) {
  var nm = t.full_name || 'الفني';
  var q = approve
    ? 'توافق على «' + nm + '»؟ هيدخل يشتغل ويظهر في قايمة الفنيين.'
    : 'ترفض «' + nm + '»؟ حسابه هيتوقف ومش هيدخل الموقع (مش بيتمسح).';
  if (!confirm(q)) return;

  var res = await supabaseClient.rpc('center_decide_technician', {
    p_tech_user: t.user_id,
    p_approve: approve
  });

  if (res.error || res.data !== true) {
    alert(res.error ? rpcError(res.error) : 'مش قادر أنفّذ الطلب — جرّب تاني.');
    return;
  }
  await loadTechs();
  renderOverview();
}

function renderPending() {
  var box = $('pendingList');
  var wrap = $('pendingBox');
  if (!box || !wrap) return;

  var pend = TECHS.filter(isPendingTech);

  if ($('pendTechBadge')) $('pendTechBadge').textContent = pend.length ? String(pend.length) : '';

  if (!pend.length) {
    wrap.style.display = 'none';
    box.innerHTML = '';
    return;
  }

  wrap.style.display = 'block';
  box.innerHTML = '';

  pend.forEach(function (t) {
    var card = el('div', 'tech-card');

    var top = el('div', 'top');
    top.appendChild(el('span', 'nm', t.full_name || 'فني'));
    top.appendChild(el('span', 'pill wait', 'مستني موافقتك'));
    card.appendChild(top);

    card.appendChild(el('div', 'line', 'الموبايل: ' + (t.phone || '—')));
    card.appendChild(el('div', 'line', 'التخصص: ' + (t.specialty || '—')));
    if (t.address) card.appendChild(el('div', 'line', 'العنوان: ' + t.address));
    card.appendChild(el('div', 'line', 'اتسجل: ' + fmt(t.created_at)));

    var acts = el('div', 'acts');
    var ok = el('button', 'cn-mini ok', 'قبول ✓');
    ok.type = 'button';
    var no = el('button', 'cn-mini danger', 'رفض');
    no.type = 'button';

    ok.addEventListener('click', function () { decideTech(t, true); });
    no.addEventListener('click', function () { decideTech(t, false); });

    acts.appendChild(ok);
    acts.appendChild(no);
    card.appendChild(acts);

    box.appendChild(card);
  });
}

function renderTechs() {
  var box = $('techList');
  if (!box) return;
  box.innerHTML = '';

  renderPending();

  var list = TECHS.filter(function (t) { return !isPendingTech(t); });

  if (!list.length) {
    box.appendChild(el('div', 'empty', 'لسه مفيش فنيين مقبولين في المركز. ابعت لينك الفنيين لفني وهتلاقيه هنا أوتوماتيك.'));
    return;
  }

  list.forEach(function (t) {
    var card = el('div', 'tech-card');
    var rejected = isRejectedTech(t);

    var top = el('div', 'top');
    top.appendChild(el('span', 'nm', t.full_name || 'فني'));
    top.appendChild(el('span', 'pill ' + (rejected ? 'rej' : (t.is_active === false ? 'off' : 'on')),
      rejected ? 'مرفوض / موقوف' : (t.is_active === false ? 'موقوف' : 'شغال')));
    card.appendChild(top);

    card.appendChild(el('div', 'line', 'الموبايل: ' + (t.phone || '—')));
    card.appendChild(el('div', 'line', 'التخصص: ' + (t.specialty || '—')));
    if (t.address) card.appendChild(el('div', 'line', 'العنوان: ' + t.address));
    card.appendChild(el('div', 'line',
      'طلبات مقبولة: ' + (t.active_count || 0) +
      ' • مكتملة: ' + (t.done_count || 0) +
      ' • اعتذارات: ' + (t.declined_count || 0)));
    card.appendChild(el('div', 'line', 'اتسجل: ' + fmt(t.created_at)));

    var acts = el('div', 'acts');
    var btn = el('button', 'cn-mini' + (rejected || t.is_active === false ? ' ok' : ' danger'),
      (rejected || t.is_active === false) ? 'تشغيل تاني' : 'إيقاف');
    btn.type = 'button';
    btn.addEventListener('click', function () { decideTech(t, rejected || t.is_active === false); });
    acts.appendChild(btn);
    card.appendChild(acts);

    box.appendChild(card);
  });
}

async function loadTechs() {
  var tRes = await supabaseClient.rpc('center_technicians');
  TECHS = (!tRes.error && tRes.data) ? tRes.data : [];
  renderTechs();
  fillFilter();
}

/* ---------------- طلبات الفنيين ---------------- */
function fillFilter() {
  var sel = $('techFilter');
  if (!sel) return;
  var keep = sel.value;
  sel.innerHTML = '';
  var all = document.createElement('option');
  all.value = '';
  all.textContent = 'كل الفنيين';
  sel.appendChild(all);

  approvedTechs().forEach(function (t) {
    var o = document.createElement('option');
    o.value = String(t.user_id);
    o.textContent = t.full_name || 'فني';
    sel.appendChild(o);
  });

  sel.value = keep || '';
}

function renderOrders() {
  var box = $('ordersList');
  if (!box) return;
  box.innerHTML = '';

  var filter = $('techFilter') ? $('techFilter').value : '';
  var rows = ORDERS.filter(function (o) {
    return !filter || String(o.technician_user_id) === filter;
  });

  if (!rows.length) {
    box.appendChild(el('div', 'empty', 'مفيش طلبات على الفنيين لسه. أول ما فني يقبل طلب هتلاقيه هنا.'));
    return;
  }

  var groups = {};
  var order = [];
  rows.forEach(function (o) {
    var k = String(o.technician_user_id);
    if (!groups[k]) {
      groups[k] = { name: o.technician_name || 'فني', rows: [] };
      order.push(k);
    }
    groups[k].rows.push(o);
  });

  order.forEach(function (k) {
    var g = groups[k];
    var wrap = el('div', 'grp');
    wrap.appendChild(el('h3', '', g.name));

    var acc = g.rows.filter(function (r) { return r.state === 'accepted' || r.state === 'in_progress'; }).length;
    var dn = g.rows.filter(function (r) { return r.state === 'done'; }).length;
    var de = g.rows.filter(function (r) { return r.state === 'declined'; }).length;
    var pe = g.rows.filter(function (r) { return r.state === 'pending'; }).length;
    wrap.appendChild(el('div', 'cnt',
      'مقبول/جاري: ' + acc + ' • مكتمل: ' + dn + ' • اعتذر: ' + de + ' • قيد الانتظار: ' + pe));

    g.rows.forEach(function (r) {
      var item = el('div', 'req');

      var head = el('div', 'head');
      head.appendChild(el('span', 'ttl', '#' + (r.order_no || '—') + ' — ' + (r.device_type || 'طلب')));
      head.appendChild(el('span', 'st ' + (r.state || 'accepted'), STATE_TEXT[r.state] || r.state || ''));
      item.appendChild(head);

      var meta = [];
      if (r.customer_name) meta.push('العميل: ' + r.customer_name);
      if (r.area) meta.push(r.area);
      if (r.problem) meta.push(String(r.problem).slice(0, 160));
      meta.push(fmt(r.at));
      item.appendChild(el('div', 'meta', meta.join(' • ')));

      if (r.state === 'declined') {
        item.appendChild(el('div', 'why',
          'سبب الاعتذار: ' + (r.reason ? r.reason : 'اعتذر من غير سبب')));
      }
      if (r.state === 'pending') {
        item.appendChild(el('div', 'why', 'الطلب موجّه للفني ده ولسه محدش قبلها.'));
      }

      wrap.appendChild(item);
    });

    box.appendChild(wrap);
  });
}

/* ---------------- الطلبات الجديدة ---------------- */
function renderNewReqs() {
  var box = $('newReqList');
  if (!box) return;
  box.innerHTML = '';

  var list = visibleNewReqs();
  if (!list.length) {
    box.appendChild(el('div', 'empty', 'مفيش طلبات جديدة دلوقتي — كل الطلبات اتقبلت.'));
    return;
  }

  var wrap = el('div', 'grp');
  list.forEach(function (r) {
    var item = el('div', 'req');

    var head = el('div', 'head');
    head.appendChild(el('span', 'ttl', '#' + (r.order_no || '—') + ' — ' + (r.device_type || 'طلب')));

    var mine = r.offered_to && TECHS.some(function (t) { return String(t.user_id) === String(r.offered_to); });
    if (mine) {
      head.appendChild(el('span', 'st mine', 'موجّه لـ ' + (r.offered_to_name || 'فني')));
    } else if (r.offered_to) {
      head.appendChild(el('span', 'st pending', 'موجّه لفني من مركز تاني'));
    } else {
      head.appendChild(el('span', 'st pending', 'لسه محدش قبلها'));
    }
    item.appendChild(head);

    var meta = [];
    if (r.area) meta.push(r.area);
    if (r.problem) meta.push(String(r.problem).slice(0, 180));
    meta.push(fmt(r.created_at));
    item.appendChild(el('div', 'meta', meta.join(' • ')));

    var act = el('div', 'act');
    var assignable = approvedTechs();
    if (!assignable.length) {
      act.appendChild(el('span', 'meta', 'ضيف فنيين الأول من خانة «الفنيين» عشان تقدر توجّه الطلبات.'));
    } else {
      var sel = document.createElement('select');
      var first = document.createElement('option');
      first.value = '';
      first.textContent = 'اختار فني...';
      sel.appendChild(first);
      assignable.forEach(function (t) {
        var o = document.createElement('option');
        o.value = String(t.user_id);
        o.textContent = t.full_name || 'فني';
        if (mine && String(t.user_id) === String(r.offered_to)) o.selected = true;
        sel.appendChild(o);
      });

      var go = el('button', 'cn-mini', mine ? 'غيّر الفني' : 'وجّه الطلب');
      go.type = 'button';
      go.addEventListener('click', async function () {
        if (!sel.value) { msg($('newReqMsg'), 'اختار الفني الأول.', false); return; }
        go.disabled = true;
        var res = await supabaseClient.rpc('center_assign_request', {
          p_request: r.request_id,
          p_tech_user: sel.value
        });
        go.disabled = false;
        if (res.error || res.data !== true) {
          msg($('newReqMsg'), res.error ? rpcError(res.error) : 'مش اتحوّل — الطلب ممكن يكون اتقبل خلاص.', false);
          await loadNewReqs();
          return;
        }
        msg($('newReqMsg'), 'الطلب اتوجّه ✓', true);
        await loadNewReqs();
        await loadOrders();
        renderOverview();
      });
      act.appendChild(sel);
      act.appendChild(go);

      if (mine) {
        var clr = el('button', 'cn-mini danger', 'إلغاء التوجيه');
        clr.type = 'button';
        clr.addEventListener('click', async function () {
          clr.disabled = true;
          var res = await supabaseClient.rpc('center_clear_request', { p_request: r.request_id });
          clr.disabled = false;
          if (res.error) { msg($('newReqMsg'), rpcError(res.error), false); return; }
          msg($('newReqMsg'), 'اتشال التوجيه ✓', true);
          await loadNewReqs();
          renderOverview();
        });
        act.appendChild(clr);
      }
    }

    item.appendChild(act);
    wrap.appendChild(item);
  });

  box.appendChild(wrap);
}

/* ---------------- تحميل ---------------- */
async function loadNewReqs() {
  var res = await supabaseClient.rpc('center_new_requests');
  if (res.error) {
    $('newReqList').innerHTML = '';
    $('newReqList').appendChild(el('div', 'empty', rpcError(res.error)));
    return;
  }
  NEWREQS = res.data || [];
  renderNewReqs();
}

async function loadOrders() {
  var res = await supabaseClient.rpc('center_requests');
  if (res.error) {
    $('ordersList').innerHTML = '';
    $('ordersList').appendChild(el('div', 'empty', rpcError(res.error)));
    return;
  }
  ORDERS = res.data || [];
  renderOrders();
}

async function loadAll() {
  var meRes = await supabaseClient.rpc('center_me');
  if (meRes.error) {
    // الخطأ بيظهر في الصندوق المخصص (centerBlocked) — الصفحة كانت بتفضل فاضية
    var box = $('centerBlocked');
    if (box) {
      box.innerHTML = '';
      box.appendChild(el('div', 'empty', rpcError(meRes.error)));
      box.style.display = 'block';
    }
    var sh = $('centerShell');
    if (sh) sh.style.visibility = 'hidden';
    return;
  }

  CENTER = (meRes.data && meRes.data[0]) || null;
  if (!CENTER) {
    $('centerShell').style.visibility = 'hidden';
    $('centerBlocked').style.display = 'block';
    return;
  }

  $('centerBlocked').style.display = 'none';
  $('centerShell').style.visibility = 'visible';

  if ($('ovTitle')) $('ovTitle').textContent = 'نظرة عامة — ' + (CENTER.name || 'المركز');
  if ($('ovSub')) $('ovSub').textContent = (CENTER.city || CENTER.governorate || '') + ' • كل حاجة عن مركزك في مكان واحد.';
  if ($('centerHello')) $('centerHello').textContent = 'فنيين ' + (CENTER.name || 'المركز');
  renderLink();

  if ($('meName')) $('meName').value = CENTER.name || '';
  if ($('mePhone')) $('mePhone').value = CENTER.phone || '';
  if ($('meGov')) $('meGov').value = CENTER.governorate || '';
  if ($('meCity')) $('meCity').value = CENTER.city || '';
  if ($('meAddress')) $('meAddress').value = CENTER.address || '';
  if ($('meAbout')) $('meAbout').value = CENTER.about || '';

  var pub = $('myPublicLink');
  if (pub) pub.setAttribute('href', 'center-profile.html?id=' + encodeURIComponent(CENTER.id));

  await loadTechs();
  await loadNewReqs();
  await loadOrders();
  renderOverview();
  renderBell();
  await loadCenterLogo();
}

/* ---------------- الجرس ---------------- */
var BELL_ICONS = {
  new: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.7 21a2 2 0 0 1-3.4 0"></path></svg>',
  accepted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>'
};

function bellRead() {
  try { return JSON.parse(localStorage.getItem('repair_bell_read') || '{}') || {}; }
  catch (e) { return {}; }
}
function bellMark(keys) {
  var m = bellRead();
  keys.forEach(function (k) { m[k] = 1; });
  try { localStorage.setItem('repair_bell_read', JSON.stringify(m)); } catch (e) {}
}
var BELL_KEYS = [];
var BELL_LAST = [];

function bellItem(o) {
  var read = !!bellRead()[o.key];
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'bell-item' + (read ? ' read' : '');

  var ico = document.createElement('span');
  ico.className = 'bell-ico ' + (o.kind || 'new');
  ico.innerHTML = BELL_ICONS[o.kind] || BELL_ICONS.new;

  var txt = document.createElement('span');
  txt.className = 'bell-txt';
  var t = document.createElement('b');
  t.textContent = o.title || '';
  txt.appendChild(t);
  if (o.sub) {
    var sp = document.createElement('span');
    sp.textContent = o.sub;
    txt.appendChild(sp);
  }

  b.appendChild(ico);
  b.appendChild(txt);
  if (!read) {
    var d = document.createElement('span');
    d.className = 'bell-dot';
    b.appendChild(d);
  }

  b.addEventListener('click', function () {
    bellMark([o.key]);
    closeBell();
    if (window.__centerShow && o.tab) window.__centerShow(o.tab);
  });
  return b;
}

function renderBell() {
  var pend = TECHS.filter(isPendingTech).length;
  var news = visibleNewReqs().length;
  var total = pend + news;

  var countEl = $('bellCount');
  var read = bellRead();
  var items = [];
  if (pend) items.push({ key: 'ctech:' + pend, kind: 'accepted', title: 'فنيين مستنيين موافقتك', sub: pend + (pend === 1 ? ' فني مستني' : ' فنيين مستنيين') + ' — اضغط للمراجعة', tab: 'techs' });
  if (news) items.push({ key: 'cnew:' + news, kind: 'new', title: 'طلبات جديدة', sub: news + (news === 1 ? ' طلب لسه محدش قبله' : ' طلبات لسه محدش قبلها') + ' — اضغط للتوجيه', tab: 'newreq' });
  BELL_LAST = items;
  BELL_KEYS = items.map(function (o) { return o.key; });

  var unread = BELL_KEYS.filter(function (k) { return !read[k]; }).length;

  if (countEl) {
    // الرقم اللي على الجرس = اللي لسه ما اتقراش، مش كل حاجة موجودة
    if (unread) {
      countEl.textContent = unread > 9 ? '9+' : String(unread);
      countEl.style.display = 'flex';
    } else {
      countEl.style.display = 'none';
    }
  }

  var listEl = $('bellList');
  if (!listEl) return;
  listEl.innerHTML = '';
  var ra = $('bellReadAll');
  if (!items.length) {
    listEl.innerHTML = '<div class="bell-empty">' + BELL_ICONS.new +
      'مفيش إشعارات لسه<br><span style="font-size:12px">لما يكون فيه فنيين مستنيين موافقة أو طلبات جديدة هيظهر هنا.</span></div>';
    if (ra) ra.disabled = true;
    return;
  }
  if (ra) ra.disabled = false;
  items.forEach(function (o) { listEl.appendChild(bellItem(o)); });
}

function openBell() {
  var panel = $('bellPanel');
  var ov = $('bellOv');
  var btn = $('bellBtn');
  if (!panel) return;
  panel.classList.add('on');
  if (ov) ov.classList.add('on');
  document.body.classList.add('bell-lock');
  if (window.innerWidth > 640 && btn) {
    var r = btn.getBoundingClientRect();
    var w = Math.min(400, window.innerWidth - 24);
    panel.style.width = w + 'px';
    var left = r.left + (r.width / 2) - (w / 2);
    if (left < 12) left = 12;
    if (left + w > window.innerWidth - 12) left = window.innerWidth - w - 12;
    panel.style.left = left + 'px';
    panel.style.right = 'auto';
    panel.style.top = (r.bottom + 10) + 'px';
  }
  renderBell();
}

function closeBell() {
  var panel = $('bellPanel');
  var ov = $('bellOv');
  if (panel) panel.classList.remove('on');
  if (ov) ov.classList.remove('on');
  document.body.classList.remove('bell-lock');
}

function bellMarkAllRead() {
  bellMark(BELL_KEYS);
  renderBell();
}

(function () {
  var btn = $('bellBtn');
  var panel = $('bellPanel');
  if (!btn || !panel) return;

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (panel.classList.contains('on')) closeBell(); else openBell();
  });

  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest) return;
    if (e.target.closest('#bellReadAll')) { bellMarkAllRead(); return; }
    if (e.target.closest('#bellClose')) { closeBell(); return; }
    if (e.target.id === 'bellOv') { closeBell(); return; }
    if (e.target.closest('#bellBtn') || e.target.closest('#bellPanel')) return;
    closeBell();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeBell();
  });
})();

/* ---------------- ملف المركز ---------------- */
var meSave = $('meSave');
if (meSave) {
  meSave.addEventListener('click', async function () {
    meSave.disabled = true;
    msg($('meMsg'), 'جاري الحفظ...', true);

    var res = await supabaseClient.rpc('center_update_me', {
      p_name: $('meName').value.trim(),
      p_phone: $('mePhone').value.trim(),
      p_governorate: $('meGov').value.trim(),
      p_city: $('meCity').value.trim(),
      p_address: $('meAddress').value.trim(),
      p_about: $('meAbout') ? $('meAbout').value.trim() : ''
    });

    meSave.disabled = false;
    if (res.error) { msg($('meMsg'), rpcError(res.error), false); return; }

    // الدالة بترجّع true / false / {ok:false, error} — بنقرا النتيجة نفسها
    var out = res.data;
    var ok = (out === true) || (out && typeof out === 'object' && out.ok === true) || (typeof out === 'string' && out === 'ok');
    if (!ok) {
      var why = (out && typeof out === 'object' && out.error) ? out.error
              : (typeof out === 'string' && out && out !== 'ok') ? out
              : 'مش قادر أحفظ بيانات المركز.';
      msg($('meMsg'), String(why), false);
      return;
    }
    msg($('meMsg'), 'اتحفظ ✓', true);
    CENTER.name = $('meName').value.trim() || CENTER.name;
    if ($('centerHello')) $('centerHello').textContent = 'فنيين ' + CENTER.name;
    if ($('ovTitle')) $('ovTitle').textContent = 'نظرة عامة — ' + CENTER.name;
  });
}

/* ---------------- لوجو المركز (من لوحة المركز) — بيروح للإدارة للموافقة ---------------- */
var LOGO_BUCKET = 'centers';
var CENTER_LOGO = { url: '', ver: '', pending: null, rejected: null };

function centerLogoSrc() {
  if (!CENTER_LOGO.url) return '';
  return CENTER_LOGO.url + (CENTER_LOGO.ver ? '?v=' + encodeURIComponent(CENTER_LOGO.ver) : '');
}

/* الحالة تحت الصندوق: مستني موافقة / مرفوض */
function paintCenterLogoState() {
  var box = $('meLogoState');
  if (!box) return;
  if (CENTER_LOGO.pending) {
    box.className = 'logo-state pend';
    box.textContent = 'اللوجو الجديد اتبعت للإدارة ومستني الموافقة. لحد ما توافق، الموقع بيعرض ' +
      (CENTER_LOGO.url ? 'اللوجو المعتمد الحالي.' : 'أول حرف من اسم المركز.');
  } else if (CENTER_LOGO.rejected) {
    box.className = 'logo-state rej';
    box.textContent = 'الإدارة رفضت آخر لوجو رفعته. اللوجو المعتمد زي ما هو — جرّب صورة تانية.';
    if (CENTER_LOGO.rejected.note) {
      var w = document.createElement('span');
      w.className = 'why';
      w.textContent = 'السبب: ' + CENTER_LOGO.rejected.note;
      box.appendChild(w);
    }
  } else {
    box.className = 'logo-state';
    box.textContent = '';
  }
}

function paintCenterLogo() {
  var prev = $('meLogoPrev');
  if (prev) {
    prev.innerHTML = '';
    prev.classList.remove('is-letter');
    var letter = ((CENTER && CENTER.name) || '؟').trim().charAt(0);
    if (CENTER_LOGO.url) {
      var im = document.createElement('img');
      im.alt = '';
      im.src = centerLogoSrc();
      im.onerror = function () { prev.innerHTML = ''; prev.textContent = letter; prev.classList.add('is-letter'); };
      prev.appendChild(im);
    } else {
      prev.textContent = letter;
      prev.classList.add('is-letter');
    }
  }
  var up = $('meLogoUp');
  if (up) up.textContent = CENTER_LOGO.url ? 'غيّر اللوجو' : 'أضف لوجو';
  var del = $('meLogoDel');
  if (del) del.style.display = CENTER_LOGO.url ? 'inline-block' : 'none';
  paintCenterLogoState();
}

async function loadCenterLogo() {
  if (!CENTER || !CENTER.id) return;
  var got = false;
  try {
    var r = await supabaseClient.rpc('center_logo_state');
    if (r && !r.error && r.data && r.data.ok === true) {
      CENTER_LOGO.url = r.data.live_url || '';
      CENTER_LOGO.ver = r.data.live_ver || '';
      CENTER_LOGO.pending = r.data.pending || null;
      CENTER_LOGO.rejected = r.data.pending ? null : (r.data.rejected || null);
      got = true;
    }
  } catch (e) {}
  if (!got) {
    // قبل تشغيل ملف center-logo-approval-sql: بنعرض اللوجو الحالي من الفيو العام على الأقل
    try {
      var r2 = await supabaseClient.from('public_center_cards').select('logo_url,logo_ver').eq('id', CENTER.id).limit(1);
      if (r2 && !r2.error && r2.data && r2.data[0]) {
        CENTER_LOGO.url = r2.data[0].logo_url || '';
        CENTER_LOGO.ver = r2.data[0].logo_ver || '';
      }
    } catch (e2) {}
  }
  paintCenterLogo();
}

/* بتبعت اللوجو للإدارة. p_url فاضي = امسح اللوجو الحالي. */
async function submitCenterLogo(url, ver) {
  var r = await supabaseClient.rpc('center_submit_logo', { p_url: url, p_ver: ver });
  if (r && !r.error) {
    var out = r.data;
    if (out && typeof out === 'object' && out.ok === true) return { ok: true, mode: out.mode || '' };
    var why = (out && typeof out === 'object' && out.error) ? String(out.error) : 'مش قادر أبعت اللوجو.';
    return { ok: false, error: why };
  }
  var em = String((r.error && r.error.message) || '');
  var code = String((r.error && r.error.code) || '');
  if (code === 'PGRST202' || /could not find the function|does not exist|schema cache/i.test(em)) {
    return { ok: false, error: 'خدمة اللوجو لسه مش متظبطة — كلم الإدارة.' };
  }
  if (/permission|denied/i.test(em)) return { ok: false, error: 'مش مسموح — اتأكد إنك داخل بحساب المركز.' };
  return { ok: false, error: rpcError(r.error) };
}

(function centerLogoWire() {
  var up = $('meLogoUp');
  var del = $('meLogoDel');
  var pick = $('meLogoFile');
  if (!up || !pick) return;

  up.addEventListener('click', function () { pick.click(); });

  pick.addEventListener('change', async function () {
    var f = pick.files && pick.files[0];
    if (!f) return;
    var box = $('meLogoMsg');
    if (!CENTER || !CENTER.id) { msg(box, 'استنى تحميل بيانات المركز.', false); pick.value = ''; return; }
    if (f.size > 2 * 1024 * 1024) { msg(box, 'اللوجو كبير — خليه أقل من 2 ميجا.', false); pick.value = ''; return; }

    var ext = (String(f.name || '').split('.').pop() || 'png').toLowerCase();
    if (['png', 'svg', 'webp', 'jpg', 'jpeg'].indexOf(ext) === -1) ext = 'png';

    up.disabled = true;
    msg(box, 'جاري الرفع...', true);
    try {
      // مسار منفصل عن اللوجو المعروض: الرفع ما بيدوسش على اللوجو الحالي
      var stamp = String(Date.now());
      var path = 'centers/pending/' + CENTER.id + '-' + stamp + '.' + ext;
      var res = await supabaseClient.storage.from(LOGO_BUCKET).upload(path, f, {
        upsert: false,
        contentType: f.type || 'image/png',
        cacheControl: '300'
      });
      if (res.error) throw res.error;

      var pub = supabaseClient.storage.from(LOGO_BUCKET).getPublicUrl(path);
      var url = (pub && pub.data ? pub.data.publicUrl : '') || '';
      if (!url) throw new Error('مفيش لينك للصورة');

      var sent = await submitCenterLogo(url, stamp);
      if (!sent.ok) throw new Error(sent.error || 'مش قادر أبعت اللوجو.');

      CENTER_LOGO.pending = { url: url, ver: stamp };
      CENTER_LOGO.rejected = null;
      paintCenterLogo();
      msg(box, 'اتبعت للإدارة ✓', true);
    } catch (e) {
      var m = (e && e.message) ? e.message : String(e);
      var low = m.toLowerCase();
      if (low.indexOf('row-level security') !== -1 || low.indexOf('permission') !== -1 || low.indexOf('bucket') !== -1) {
        m = 'مش مسموح بالرفع — كلم الإدارة.';
      }
      msg(box, 'مش اتبعت: ' + m, false);
    }
    up.disabled = false;
    pick.value = '';
  });

  if (del) {
    del.addEventListener('click', async function () {
      if (!CENTER_LOGO.url) return;
      if (!confirm('تمسح لوجو المركز؟ هيختفي من الموقع فورًا.')) return;
      var box = $('meLogoMsg');
      del.disabled = true;
      msg(box, 'جاري المسح...', true);
      var saved = await submitCenterLogo(null, null);
      del.disabled = false;
      if (!saved.ok) { msg(box, saved.error || 'مش قادر أمسح اللوجو.', false); return; }
      CENTER_LOGO.url = '';
      CENTER_LOGO.ver = '';
      CENTER_LOGO.pending = null;
      paintCenterLogo();
      msg(box, 'اتمسح ✓', true);
    });
  }
})();

/* ---------------- حسابي ---------------- */
var pwSave = $('pwSave');
if (pwSave) {
  pwSave.addEventListener('click', async function () {
    var a = $('pwNew').value;
    var b = $('pwNew2').value;

    if (a.length < 6) { msg($('pwMsg'), 'الباسورد لازم 6 حروف أو أرقام على الأقل.', false); return; }
    if (a !== b) { msg($('pwMsg'), 'الباسوردين مش زي بعض.', false); return; }

    pwSave.disabled = true;
    msg($('pwMsg'), 'جاري الحفظ...', true);

    var res = await supabaseClient.auth.updateUser({ password: a });
    pwSave.disabled = false;

    if (res.error) { msg($('pwMsg'), 'مش قادر أغيّر الباسورد — جرّب تاني.' + devErr(res.error), false); return; }
    $('pwNew').value = '';
    $('pwNew2').value = '';
    msg($('pwMsg'), 'الباسورد اتغير ✓', true);
  });
}

var filterSel = $('techFilter');
if (filterSel) filterSel.addEventListener('change', renderOrders);

/* ---------------- التشغيل ---------------- */
(async function () {
  var session = await (function () {
    return new Promise(function (res2) {
      var done = false;
      function fin(s) { if (!done) { done = true; res2(s); } }
      try {
        supabaseClient.auth.onAuthStateChange(function (ev, s) {
          if (ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED') fin(s);
        });
      } catch (e) {}
      try {
        supabaseClient.auth.getSession().then(function (r) { fin(r && r.data ? r.data.session : null); },
                                              function () { fin(null); });
      } catch (e) { fin(null); }
      setTimeout(function () {
        // مهلة: بنحاول مرة كمان قبل ما نقرر إن مفيش جلسة (الشبكة بتتأخر على الموبايل)
        try {
          supabaseClient.auth.getSession().then(function (r2) {
            fin(r2 && r2.data ? r2.data.session : null);
          }, function () { fin(null); });
        } catch (e2) { fin(null); }
      }, 4000);
    });
  })();
  if (!session) { window.location.replace('login.html'); return; }

  if ($('meEmail')) $('meEmail').textContent = session.user.email || '—';

  await loadAll();
})();
