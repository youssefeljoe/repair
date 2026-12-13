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
    return 'الدوال مش موجودة في السيرفر — شغّل ملف centers-sql.txt في Supabase → SQL Editor.';
  }
  if (m.indexOf('permission') !== -1 || m.indexOf('denied') !== -1) {
    return 'مش مسموح — اتأكد إنك داخل بحساب المركز.';
  }
  return m || 'حصل خطأ';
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

  var out = $('centerLogout');
  if (out) {
    out.addEventListener('click', function (e) {
      e.preventDefault();
      supabaseClient.auth.signOut().then(function () { window.location.href = 'index.html'; });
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
  var active = 0, acc = 0, run = 0, done = 0, dec = 0;
  TECHS.forEach(function (t) {
    if (t.is_active !== false) active++;
    acc += Number(t.active_count || 0);
    done += Number(t.done_count || 0);
    dec += Number(t.declined_count || 0);
  });
  ORDERS.forEach(function (o) { if (o.state === 'in_progress') run++; });

  var directed = NEWREQS.filter(function (r) { return !!r.offered_to; }).length;
  var pend = TECHS.filter(isPendingTech).length;

  if ($('stTechs')) $('stTechs').textContent = TECHS.length;
  if ($('stPending')) $('stPending').textContent = pend;
  if ($('stActive')) $('stActive').textContent = active;
  if ($('stAccepted')) $('stAccepted').textContent = acc;
  if ($('stRunning')) $('stRunning').textContent = run;
  if ($('stDone')) $('stDone').textContent = done;
  if ($('stDeclined')) $('stDeclined').textContent = dec;
  if ($('stNew')) $('stNew').textContent = NEWREQS.length;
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

  TECHS.forEach(function (t) {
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

  if (!NEWREQS.length) {
    box.appendChild(el('div', 'empty', 'مفيش طلبات جديدة دلوقتي — كل الطلبات اتقبلت.'));
    return;
  }

  var wrap = el('div', 'grp');
  NEWREQS.forEach(function (r) {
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
    if (!TECHS.length) {
      act.appendChild(el('span', 'meta', 'ضيف فنيين الأول من خانة «الفنيين» عشان تقدر توجّه الطلبات.'));
    } else {
      var sel = document.createElement('select');
      var first = document.createElement('option');
      first.value = '';
      first.textContent = 'اختار فني...';
      sel.appendChild(first);
      TECHS.forEach(function (t) {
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
    $('ovRecent').innerHTML = '';
    $('ovRecent').appendChild(el('div', 'empty', rpcError(meRes.error)));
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

  await loadTechs();
  await loadNewReqs();
  await loadOrders();
  renderOverview();
}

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
    msg($('meMsg'), 'اتحفظ ✓', true);
    CENTER.name = $('meName').value.trim() || CENTER.name;
    if ($('centerHello')) $('centerHello').textContent = 'فنيين ' + CENTER.name;
    if ($('ovTitle')) $('ovTitle').textContent = 'نظرة عامة — ' + CENTER.name;
  });
}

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

    if (res.error) { msg($('pwMsg'), res.error.message, false); return; }
    $('pwNew').value = '';
    $('pwNew2').value = '';
    msg($('pwMsg'), 'الباسورد اتغير ✓', true);
  });
}

var filterSel = $('techFilter');
if (filterSel) filterSel.addEventListener('change', renderOrders);

/* ---------------- التشغيل ---------------- */
(async function () {
  var res = await supabaseClient.auth.getSession();
  var session = res && res.data ? res.data.session : null;
  if (!session) { window.location.replace('login.html'); return; }

  if ($('meEmail')) $('meEmail').textContent = session.user.email || '—';

  await loadAll();
})();
