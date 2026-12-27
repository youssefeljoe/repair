
/* تفاصيل الخطأ التقنية للمطوّر بس — المستخدم بيشوف كلام عربي مفهوم */
window.REPAIR_DEV = window.REPAIR_DEV || /[?&]dev=1/.test(location.search) || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
function devErr(e) {
  if (!window.REPAIR_DEV) return '';
  var m = (e && e.message) ? e.message : (e ? String(e) : '');
  return m ? ' [' + m + ']' : '';
}

/* تصنيف خطأ قاعدة البيانات لكلام عربي مفهوم — بدل رسالة «حصل خطأ:» الفاضية */
function errKind(e) {
  var m = String((e && e.message) || e || '');
  var c = String((e && e.code) || '');
  if (m.indexOf('self_accept') !== -1) return 'self';
  if (/Failed to fetch|NetworkError|Load failed|fetch failed|abort|timeout/i.test(m)) return 'net';
  if (c === '42501' || /row-level security|permission denied/i.test(m)) return 'perm';
  if (/JWT|token|session/i.test(m)) return 'auth';
  return 'other';
}
function sleepMs(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

/* live.js بيسأل العلم ده قبل أي تحديث تلقائي — عشان ميعملش ريفريش
   وانت في نص قبول أو حفظ */
var TECH_BUSY = false;
function setBusy(v) {
  TECH_BUSY = !!v;
  try { window.repairLiveBusy = TECH_BUSY; } catch (e) {}
}

/* بعد أي إجراء: نزامن الكارت المفتوح في المودال مع النسخة الجديدة.
   بنستنى شوية عشان سكريبت المودال يخلص ترتيب القوايم (compact) الأول،
   وبعدها بنبدّل الكارت — كده الصف المختصر بيفضل موجود في القايمة. */
function syncOpenCard() {
  setTimeout(function () {
    try { if (typeof window.rrSyncModal === 'function') window.rrSyncModal(); } catch (e) {}
  }, 90);
}
/* REPAIR — تحميل سكربت الإشعارات */
(function () {
  if (window.repairPush || document.querySelector('script[src="push.js"]')) return;
  var s = document.createElement('script');
  s.src = 'push.js';
  s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();

async function readySession() {
  return new Promise(function (res) {
    var done = false;
    function fin(s) { if (!done) { done = true; res(s); } }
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
}

async function checkAuth() {
  const session = await readySession();
  if (!session) {
    window.location.replace('login.html');
    return null;
  }
  return session.user;
}

let mySpec = '';
let myName = '';
let myGov = '';
let myCity = '';
let MYID = '';
let MY_REQS = [];
let OFFERED_REQS = [];   // طلبات المركز وجّهها للفني ده — بتظهر إشعار في الجرس
let bellTimer = null;

const generalList = document.getElementById('listGeneral');
const availableList = document.getElementById('listAvailable');
const offeredList = document.getElementById('listOffered');
const nearbyList = document.getElementById('listNearby');
const mineList = document.getElementById('mineList');
const availableCount = document.getElementById('availableCount');
const mineCount = document.getElementById('mineCount');

const STATUS_TEXT = {
  new: 'جديد',
  accepted: 'مقبول',
  in_progress: 'جاري التنفيذ',
  done: 'مكتمل',
  cancelled: 'ملغي'
};

const STATUS_CLASS = {
  accepted: 'b-accepted',
  in_progress: 'b-progress',
  done: 'b-done'
};

// الطلب اللي مركز وجّهه للفني بيفضل في أول القائمة قد إيه (بالساعات).
// بعد كده بيرجع مكانه الطبيعي في القائمة وينزل تحت.
var OFFER_BOOST_HOURS = 6;

function offerFresh(req, userId) {
  if (!req || !userId) return false;
  if (String(req.offered_to || '') !== String(userId)) return false;
  if (!req.offered_at) return false;
  var t = new Date(req.offered_at).getTime();
  if (!t) return false;
  return (Date.now() - t) < (OFFER_BOOST_HOURS * 3600 * 1000);
}


// تطبيع الكلمات العربية للمقارنة (تكييفات ≈ تكييف، غسالات ≈ غسالة)
function norm(t) {
  return String(t || '')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^ال/, '')
    .replace(/(ات|ون|ين|ة|ه)$/, '');
}

function matchesSpecialty(spec, device) {
  if (!spec || !device) return false;
  var b = norm(device);
  if (!b) return false;
  // التخصص ممكن يكون أكتر من واحد مفصولين بفاصلة
  var parts = String(spec).split(/[,\u060C\/|]+/);
  for (var i = 0; i < parts.length; i++) {
    var a = norm(parts[i]);
    if (!a) continue;
    if (a.indexOf(b) !== -1 || b.indexOf(a) !== -1) return true;
  }
  return false;
}

/* الطلب الموجّه بيتحدد بعمود offered_to — مش بنص مكتوب في المشكلة */
function isDirectedTo(req, userId) {
  return !!(req && req.offered_to && userId && String(req.offered_to) === String(userId));
}

/* الطلبات القديمة كان فيها سطر «عايز الفني: اسم» في نص المشكلة.
   بنشيله من العرض عشان مفيش اسم فني يظهر لأي حد — من غير أي تعديل في الداتا. */
function cleanProblem(req) {
  var t = String((req && (req.problem || req.problem_description)) || '');
  return t.replace(/^[ \t]*عايز الفني[^\n\r]*(\r?\n)?/, '').trim();
}

function sortForTech(rows, spec, userId) {
  return rows.slice().sort(function (x, y) {
    // اللي المركز وجّهه للفني ده بيفضل فوق
    var ox = offerFresh(x, userId) ? 0 : 1;
    var oy = offerFresh(y, userId) ? 0 : 1;
    if (ox !== oy) return ox - oy;
    var mx = matchesSpecialty(spec, x.device_type) ? 0 : 1;
    var my = matchesSpecialty(spec, y.device_type) ? 0 : 1;
    if (mx !== my) return mx - my;
    return String(y.created_at || '').localeCompare(String(x.created_at || ''));
  });
}

function row(label, value) {
  const div = document.createElement('div');
  div.className = 'card-row';
  const k = document.createElement('span');
  k.className = 'k';
  k.textContent = label;
  const v = document.createElement('span');
  v.className = 'v';
  v.textContent = value ? String(value) : '—';
  div.appendChild(k);
  div.appendChild(v);
  return div;
}

// صورة العميل + تكبيرها
function photoEl(url) {
  if (!url) return null;
  const img = document.createElement('img');
  img.className = 'req-photo';
  img.src = url;
  img.alt = 'صورة العطل';
  img.loading = 'lazy';
  img.addEventListener('click', function () {
    const modal = document.getElementById('photoModal');
    const big = document.getElementById('photoBig');
    if (!modal || !big) { window.open(url, '_blank'); return; }
    big.src = url;
    modal.classList.add('on');
  });
  return img;
}

function miniBtn(text, cls, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn-mini ' + cls;
  b.textContent = text;
  b.addEventListener('click', onClick);
  return b;
}

/* ===== علامة التوثيق للعميل في كروت الطلبات ===== */
var CUST_VRF = {};
function paintCustBadge(node, uid) {
  if (!node || !uid) return;
  var v = CUST_VRF[String(uid)];
  var role = window.vrfRoleFor ? window.vrfRoleFor(uid, v === true ? 'customer' : '') : (v === true ? 'customer' : '');
  if (window.vrfPaint) window.vrfPaint(node, role, 'sm');
}
async function primeCustVrf(items) {
  var ids = [];
  (items || []).forEach(function (r) { if (r && r.customer_id && ids.indexOf(String(r.customer_id)) === -1) ids.push(String(r.customer_id)); });
  if (!ids.length) return;
  var need = ids.filter(function (id) { return !(id in CUST_VRF); });
  if (need.length) {
    try {
      var res = await supabaseClient.from('customers').select('user_id,verified').in('user_id', need);
      if (res && !res.error && res.data) {
        need.forEach(function (id) { CUST_VRF[id] = false; });
        res.data.forEach(function (x) { if (x && x.user_id) CUST_VRF[String(x.user_id)] = (x.verified === true); });
      }
    } catch (e) {}
  }
  try { if (window.vrfStaffFetch) await window.vrfStaffFetch(ids); } catch (e) {}
  Array.prototype.slice.call(document.querySelectorAll('.request-card')).forEach(function (card) {
    var nm = card.querySelector('.card-name');
    var uid = card.getAttribute('data-cust-uid');
    if (nm && uid) paintCustBadge(nm, uid);
  });
}

function buildCard(req, withAccept, userId) {
  const card = document.createElement('div');
  const st = req.status || 'new';
  card.className = 'request-card s-' + st;
  card.dataset.reqId = String(req.id);
  if (req.customer_id) card.setAttribute('data-cust-uid', String(req.customer_id));

  const head = document.createElement('div');
  head.className = 'card-head';
  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = req.customer_name || 'بدون اسم';
  paintCustBadge(name, req.customer_id);
  const badge = document.createElement('span');
  badge.className = 'status-badge ' + (STATUS_CLASS[st] || '');
  badge.textContent = STATUS_TEXT[st] || 'جديد';
  head.appendChild(name);
  head.appendChild(badge);
  card.appendChild(head);

  if (withAccept && mySpec && matchesSpecialty(mySpec, req.device_type)) {
    const mine = document.createElement('span');
    mine.className = 'mine-tag';
    mine.textContent = 'من تخصصك';
    card.appendChild(mine);
  }

  /* الطلب موجّه للفني ده؟ العلامة دي بتظهر للفني المعيّن بس — أي فني تاني
     بيشوف الطلب عادي من غير أي إشارة إنه موجّه لحد */
  if (isDirectedTo(req, userId)) {
    const dir = document.createElement('span');
    dir.className = 'mine-tag';
    dir.textContent = 'عميل طالبك بالاسم';
    dir.style.background = '#FEF0DC';
    dir.style.color = '#b45309';
    card.appendChild(dir);
  }

  card.appendChild(row('رقم الطلب', req.order_no ? ('#' + req.order_no) : ''));
  card.appendChild(row('الهاتف', req.customer_phone));
  card.appendChild(row('الجهاز', req.device_type));
  card.appendChild(row('العطل', cleanProblem(req)));
  card.appendChild(row('العنوان', req.customer_address));

  const ph = photoEl(req.image_url);
  if (ph) card.appendChild(ph);

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  if (withAccept) {
    if (String(req.customer_id || '') === String(userId)) {
      /* طلبه هو — مفيش زرار قبول على طلبه */
      const ownTag = document.createElement('span');
      ownTag.className = 'mine-tag';
      ownTag.textContent = 'ده طلبك انت — مينفعش تقبله';
      ownTag.style.background = '#FFF7EC';
      ownTag.style.color = '#92400E';
      actions.appendChild(ownTag);
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-accept';
      btn.textContent = 'قبول الطلب';
      btn.addEventListener('click', function () { acceptRequest(req.id, userId, btn); });
      actions.appendChild(btn);
    }
  } else {
    // طلباتي: تحكم بسيط على الطلب
    const ownReq = String(req.customer_id || '') === String(userId);
    if (ownReq) {
      /* الطلب ده هو صاحبه وهو الفني — السيرفر بيرفض أي تحديث عليه،
         فبنمنع الزراير من الأول بدل ما تطلع رسالة خطأ */
      const ownTag = document.createElement('span');
      ownTag.className = 'mine-tag';
      ownTag.textContent = 'ده طلبك انت — مينفعش تكمله من حساب الفني';
      ownTag.style.background = '#FFF7EC';
      ownTag.style.color = '#92400E';
      actions.appendChild(ownTag);
    } else {
      if (st === 'accepted') {
        actions.appendChild(miniBtn('ابدأ الشغل', 'btn-start', function (e) {
          setStatus(req.id, 'in_progress', e.currentTarget, userId);
        }));
      }
      if (st === 'accepted' || st === 'in_progress') {
        actions.appendChild(miniBtn('خلصت الشغل', 'btn-done', function (e) {
          setStatus(req.id, 'done', e.currentTarget, userId);
        }));
      }
    }
    if (st === 'accepted' || st === 'in_progress') {
      actions.appendChild(miniBtn('اعتذر عن الطلب', 'btn-release', function (e) {
        releaseRequest(req.id, e.currentTarget, userId);
      }));
    }
  }

  if (!withAccept) {
    actions.appendChild(miniBtn('رسالة للعميل', 'btn-chat', function (e) {
      e.preventDefault();
      openChat(req, userId);
    }));
  }

  if (req.customer_phone) {
    const call = document.createElement('a');
    call.className = 'call-btn';
    call.href = 'tel:' + req.customer_phone;
    call.textContent = 'اتصل بالعميل';
    actions.appendChild(call);
  }

  card.appendChild(actions);
  return card;
}

function fillBox(box, items, withAccept, userId, emptyText) {
  if (!box) return;
  box.innerHTML = '';

  if (items.length === 0) {
    box.textContent = emptyText;
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'requests-grid';
  items.forEach(function (req) {
    grid.appendChild(buildCard(req, withAccept, userId));
  });
  box.appendChild(grid);
  try { primeCustVrf(items); } catch (e) {}
}

async function acceptRequest(id, userId, btn) {
  /* صاحب الطلب مايقبلش طلبه — والسيرفر بيرفض كمان (تريجر self_accept) */
  const cardEl = document.querySelector('.request-card[data-req-id="' + id + '"]');
  if (cardEl && String(cardEl.getAttribute('data-cust-uid') || '') === String(userId)) {
    alert('ده طلبك انت — مينفعش تقبله.');
    return;
  }
  btn.disabled = true;
  btn.textContent = 'جاري القبول...';
  setBusy(true);

  // الشرط على technician_id فاضي: لو فني تاني سبقك، التحديث ما بيلاقي صف
  const { data, error } = await supabaseClient
    .from('repair_requests')
    .update({ technician_id: userId, status: 'accepted' })
    .eq('id', id)
    .is('technician_id', null)
    .select('id');

  if (error) {
    setBusy(false);
    if (errKind(error) === 'self') {
      alert('ده طلبك انت — مينفعش تقبله.');
      await loadRequests(userId);
      syncOpenCard();
      return;
    }
    if (errKind(error) === 'net') {
      alert('النت فصل وانت بتقبل الطلب. بنتأكد الطلب اتقبل ولا لأ دلوقتي.');
    } else if (errKind(error) === 'auth') {
      alert('جلسة الدخول انتهت. اعمل تحديث للصفحة وسجّل دخول تاني.');
    } else {
      alert('مش قادر أقبل الطلب.' + devErr(error) + '\nجرّب تاني بعد لحظة.');
    }
    btn.disabled = false;
    btn.textContent = 'قبول الطلب';
    await loadRequests(userId);
    syncOpenCard();
    return;
  }

  if (!data || !data.length) {
    setBusy(false);
    alert('فني تاني سبقك على الطلب ده — بنحدّث القائمة.');
    await loadRequests(userId);
    syncOpenCard();
    return;
  }

  if (window.repairPush) repairPush.notify(id, 'update');
  await loadRequests(userId);
  setBusy(false);
  syncOpenCard();
}

/* بعد أي خطأ: بنقرا الطلب من السيرفر — يمكن يكون اتسجل فعلاً والسيرفر رد بخطأ */
async function verifyState(id, status) {
  try {
    const r = await supabaseClient.from('repair_requests').select('id,status').eq('id', id).limit(1);
    const row = (r && !r.error && r.data) ? r.data[0] : null;
    if (!row || row.status !== status) return;
    alert(status === 'done'
      ? 'الطلب اتسجل «مكتمل» فعلاً على السيرفر — مفيش حاجة ضاعت.'
      : 'الطلب اتسجل على السيرفر فعلاً.');
  } catch (e) {}
}

async function setStatus(id, status, btn, userId) {
  const label = (status === 'done') ? 'خلصت الشغل' : 'ابدأ الشغل';
  if (btn) { btn.disabled = true; btn.textContent = '...'; }
  setBusy(true);

  function doUpdate() {
    return supabaseClient
      .from('repair_requests')
      .update({ status: status })
      .eq('id', id)
      .eq('technician_id', userId)
      .select('id');
  }

  let res = await doUpdate();
  /* الشبكة بتقطع ساعات على الموبايل — بنحاول مرة كمان قبل ما نطلع رسالة */
  if (res.error && errKind(res.error) === 'net') {
    await sleepMs(900);
    res = await doUpdate();
  }
  const data = res.data, error = res.error;

  if (error) {
    const kind = errKind(error);
    if (kind === 'self') {
      alert('الطلب ده متسجل باسمك انت كعميل وكفني في نفس الوقت، والنظام مش بيسمح تكمّله من حساب الفني.\nاضغط «اعتذر عن الطلب» وهيرجع للساحة، وبعدها اقبله من حساب فني تاني.');
    } else if (kind === 'net') {
      alert('النت فصل وانت بتحفظ. بنتأكد الطلب اتسجل ولا لأ دلوقتي.');
    } else if (kind === 'auth') {
      alert('جلسة الدخول انتهت. اعمل تحديث للصفحة وسجّل دخول تاني — الطلب زي ما هو.');
    } else if (kind === 'perm') {
      alert('مش مسموح تعدّل الطلب ده من الحساب اللي داخل بيه.' + devErr(error));
    } else {
      alert('مش قادر أكمّل الطلب دلوقتي.' + devErr(error) + '\nجرّب تاني بعد لحظة، ولو المشكلة فضلت كلم الإدارة.');
    }
    await verifyState(id, status);
    if (btn) { btn.disabled = false; btn.textContent = label; }
    setBusy(false);
    await loadRequests(userId);
    syncOpenCard();
    return;
  }

  if (!data || !data.length) {
    setBusy(false);
    alert('الطلب ده مش بتاعك — بنحدّث القائمة.');
    await loadRequests(userId);
    syncOpenCard();
    return;
  }

  if (window.repairPush) repairPush.notify(id, 'update');
  await loadRequests(userId);
  setBusy(false);
  syncOpenCard();
}

async function releaseRequest(id, btn, userId) {
  if (!confirm('متأكد إنك عايز تعتذر عن الطلب؟ هيرجع للطلبات المتاحة.')) return;

  // سبب الاعتذار (اختياري) — بيتسجل ويظهر لصاحب المركز وللإدارة
  var why = '';
  try {
    why = window.prompt('اكتب سبب الاعتذار (اختياري) — سيبه فاضي لو مش عايز تقول:', '');
    if (why === null) why = '';
  } catch (e) { why = ''; }
  why = String(why).trim();

  if (btn) { btn.disabled = true; btn.textContent = '...'; }
  setBusy(true);

  // بنسجل الاعتذار الأول (لو الجدول مش موجود، الطلب بيرجع عادي)
  try {
    await supabaseClient.from('request_declines').insert([{
      request_id: id,
      technician_id: userId,
      reason: why ? why : null
    }]);
  } catch (e) {}

  let upd = await supabaseClient
    .from('repair_requests')
    .update({ technician_id: null, status: 'new', offered_to: null, offered_by_center: null, offered_at: null })
    .eq('id', id);

  // لو أعمدة التوجيه لسه مش موجودة
  if (upd.error && String(upd.error.message || '').toLowerCase().indexOf('column') !== -1) {
    upd = await supabaseClient
      .from('repair_requests')
      .update({ technician_id: null, status: 'new' })
      .eq('id', id);
  }

  if (upd.error) {
    const rk = errKind(upd.error);
    if (rk === 'net') alert('النت فصل وانت بتحفظ. بنتأكد الطلب اترجع ولا لأ دلوقتي.');
    else if (rk === 'self') alert('الطلب ده متسجل باسمك كعميل وكفني — اعمل تحديث للصفحة وبعدين جرّب تعتذر تاني.');
    else if (rk === 'auth') alert('جلسة الدخول انتهت. اعمل تحديث للصفحة وسجّل دخول تاني.');
    else alert('مش قادر أعتذر عن الطلب دلوقتي.' + devErr(upd.error) + '\nجرّب تاني بعد لحظة.');
    if (btn) { btn.disabled = false; btn.textContent = 'اعتذر عن الطلب'; }
    setBusy(false);
    await loadRequests(userId);
    syncOpenCard();
    return;
  }

  setBusy(false);
  await loadRequests(userId);
  syncOpenCard();
}

function setCount(id, n) {
  const e = document.getElementById(id);
  if (e) e.textContent = n;
}

// فتح تاب بالكود (نفس اللي بيحصل لما المستخدم يدوس عليه)
function openTab(id) {
  const tab = document.getElementById(id);
  if (tab && !tab.classList.contains('on')) tab.click();
}

// اللوحة بتفتح على تاب فيه شغل فعلي بدل تاب فاضي:
// الموجّه ليّ ← طلباتي ← المتاحة
var startTabPicked = false;
function pickStartTab(offered, mine) {
  if (offered && offered.length) openTab('tabOffered');
  else if (mine && mine.length) openTab('tabMine');
  else openTab('tabAvailable');
}

// الطلب قريب من الفني لو نفس المدينة أو نفس المحافظة
function isNearMe(r) {
  if (!myGov && !myCity) return false;
  const g = norm(r.governorate || '');
  const c = norm(r.city || '');
  if (myCity && c && c === norm(myCity)) return true;
  if (myGov && g && g === norm(myGov)) return true;
  return false;
}

async function loadRequests(userId) {
  const { data, error } = await supabaseClient
    .from('repair_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(300);   // مش بنحمّل كل الطلبات اللي في النظام كل مرة

  if (error) {
    try { document.body.classList.remove('tech-boot'); } catch (e) {}
    [generalList, availableList, offeredList, nearbyList].forEach(function (el) {
      if (el) el.textContent = 'حصل خطأ في تحميل الطلبات.';
    });
    return;
  }

  const rows = data || [];

  // المتاح لأي فني (لسه محدش قبله) — ومن غير طلبات الفني نفسه
  const free = rows.filter(function (r) {
    if (r.technician_id) return false;
    if (r.status && r.status !== 'new') return false;
    /* صاحب الطلب مش من حقه يقبل طلبه ولا يشوفه في المتاح */
    return String(r.customer_id || '') !== String(userId);
  });

  // الموجّه ليّ: المركز وجّههولي (offered_to = أنا)
  const offered = free.filter(function (r) {
    return String(r.offered_to || '') === String(userId);
  });

  // الباقي: يتقسم قريب مني / عام
  const open = free.filter(function (r) {
    return String(r.offered_to || '') !== String(userId);
  });
  const nearby = open.filter(isNearMe);
  const general = open.filter(function (r) { return !isNearMe(r); });

  const mine = rows.filter(function (r) { return r.technician_id === userId; });

  if (availableCount) availableCount.textContent = free.length;
  if (mineCount) mineCount.textContent = mine.length;
  setCount('tabGeneralCount', general.length);
  setCount('tabAvailableCount', free.length);
  setCount('tabOfferedCount', offered.length);
  setCount('tabNearbyCount', nearby.length);
  setCount('tabMineCount', mine.length);

  // تاب «متاحة»: كل الطلبات اللي لسه محدش قبله (نفس رقم كارت «طلبات متاحة»)
  fillBox(availableList, sortForTech(free, mySpec, userId), true, userId, 'مفيش طلبات متاحة دلوقتي');
  fillBox(generalList, sortForTech(general, mySpec, userId), true, userId, 'مفيش طلبات عامة دلوقتي');
  fillBox(offeredList, sortForTech(offered, mySpec, userId), true, userId, 'مفيش طلبات موجّهة ليك');
  fillBox(nearbyList, sortForTech(nearby, mySpec, userId), true, userId, 'مفيش طلبات قريبة منك');
  fillBox(mineList, mine, false, userId, 'لسه مقبلتش أي طلب');
  MY_REQS = mine;
  OFFERED_REQS = offered;
  markNewMessages(mine);
  refreshBell();

  // أول تحميل بس: بنختار التاب اللي فيه طلبات (بعد كده لو المستخدم غيّر التاب بنسيبه)
  if (!startTabPicked) {
    startTabPicked = true;
    pickStartTab(offered, mine);
  }
  // أول تحميل: بنكشف القوايم بعد ما اتملت (مفيش وميض «جاري التحميل»)
  try { document.body.classList.remove('tech-boot'); } catch (e) {}
}

/* live.js بيستخدم الدالة دي بدل ما يعمل reload للصفحة كل شوية */
window.repairSoftRefresh = function () {
  if (TECH_BUSY) return Promise.resolve(false);
  return loadRequests(MYID).then(function () { return true; });
};

/* ================== إشعارات الفني ================== */
function pushSupported() {
  try { return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); } catch (e) { return false; }
}

function showPushBanner() {
  if (document.getElementById('techPushBar')) return;
  var host = document.querySelector('main') || document.body;
  var bar = document.createElement('div');
  bar.id = 'techPushBar';
  bar.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:space-between;background:#FFF8EF;border:1px solid #FBD5A8;color:#8A4B0F;border-radius:14px;padding:12px 14px;margin:0 0 14px;font-size:14px;line-height:1.6;';
  var txt = document.createElement('span');
  txt.textContent = 'فعّل الإشعارات عشان يوصلك تنبيه أول ما يجيلك طلب جديد أو رسالة من عميل.';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'فعّل';
  btn.style.cssText = 'background:#F59E0B;color:#fff;border:none;border-radius:10px;padding:9px 16px;font-weight:700;font-family:inherit;font-size:14px;cursor:pointer;white-space:nowrap;';
  btn.addEventListener('click', function () {
    btn.disabled = true;
    try { if (window.repairPush && repairPush.enable) repairPush.enable(); } catch (e) {}
    setTimeout(function () { btn.disabled = false; if (bar.parentNode) bar.parentNode.removeChild(bar); }, 1500);
  });
  bar.appendChild(txt);
  bar.appendChild(btn);
  host.insertBefore(bar, host.firstChild);
}

/* الإشعارات: لو الإذن ممنوح بنسجّل الاشتراك أوتوماتيك، ولو لسه مش ممنوح
   بنعرض شريط تفعيل واضح جوه لوحة الفني */
async function ensurePush() {
  try {
    if (!pushSupported()) return;
    if (Notification.permission === 'granted') {
      var reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise(function (r) { setTimeout(function () { r(null); }, 4000); })
      ]);
      if (!reg || !reg.pushManager) return;
      var sub = await reg.pushManager.getSubscription();
      if (!sub && window.repairPush && repairPush.enable) repairPush.enable();
      return;
    }
    if (Notification.permission === 'default') showPushBanner();
  } catch (e) {}
}

// قفل صورة التكبير
(function () {
  const modal = document.getElementById('photoModal');
  const close = document.getElementById('photoClose');
  if (close) close.addEventListener('click', function () { modal.classList.remove('on'); });
  if (modal) modal.addEventListener('click', function (e) {
    if (e.target === modal) modal.classList.remove('on');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal) modal.classList.remove('on');
  });
})();

(async function init() {
  const user = await checkAuth();
  if (!user) return;
  MYID = user.id;

  // تخصص الفني عشان نرتّب الطلبات اللي تخصه الأول
  try {
    const t = await supabaseClient
      .from('technicians')
      .select('full_name, specialty, governorate, city')
      .eq('user_id', user.id)
      .maybeSingle();
    if (!t.error && t.data) {
      mySpec = t.data.specialty || '';
      myName = t.data.full_name || '';
      myGov = t.data.governorate || '';
      myCity = t.data.city || '';
      const hello = document.getElementById('techHello');
      if (hello) {
        hello.textContent = 'أهلاً ' + (t.data.full_name || '') +
          (mySpec ? ' — تخصصك: ' + mySpec : '') +
          '. الطلبات اللي من تخصصك بتيجي الأول.';
      }
    } else if (!t.error) {
      // الحساب داخل تمام بس مفيش له صف فني — بنقولها صريحة بدل صفحة فاضية
      const hello = document.getElementById('techHello');
      if (hello) {
        hello.textContent = 'الحساب اللي داخل بيه مش مسجل كفني، فمفيش طلبات تخصه. لو انت فني، سجّل من صفحة «سجّل كفني».';
      }
    }
  } catch (e) {}

  await loadRequests(user.id);
  ensurePush();
})();

// ---------- تسجيل خروج ----------
var logoutBtn = document.getElementById('techLogout');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async function (e) {
    e.preventDefault();
    try { await supabaseClient.auth.signOut(); } catch (err) {}
    window.location.replace('login.html');
  });
}

// ================== الشات ==================
const CHAT_SEEN_KEY = 'repair_chat_seen_';

function chatSeenKey(id) { return CHAT_SEEN_KEY + id; }

function chatSeen(id) {
  try { return localStorage.getItem(chatSeenKey(id)) || ''; } catch (e) { return ''; }
}

function setChatSeen(id, ts) {
  try { localStorage.setItem(chatSeenKey(id), ts || new Date().toISOString()); } catch (e) {}
}

function buildChatShell() {
  let ov = document.getElementById('chatOverlay');
  if (ov) return ov;

  ov = document.createElement('div');
  ov.id = 'chatOverlay';
  ov.className = 'chat-overlay';
  ov.innerHTML =
    '<div class="chat-box">' +
      '<div class="chat-head">' +
        '<b id="chatTitle">المحادثة<span id="chatSub"></span></b>' +
        '<button type="button" class="chat-close" id="chatClose">×</button>' +
      '</div>' +
      '<div class="chat-body" id="chatBody"></div>' +
      '<div class="chat-input">' +
        '<textarea id="chatText" rows="1" placeholder="اكتب رسالتك..."></textarea>' +
        '<button type="button" id="chatSend">إرسال</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);
  return ov;
}

let chatReq = null;
let chatTimer = null;

async function loadChat() {
  if (!chatReq) return;
  const body = document.getElementById('chatBody');
  const { data, error } = await supabaseClient
    .from('request_messages')
    .select('*')
    .eq('request_id', String(chatReq.id))
    .order('created_at', { ascending: true });

  if (error) {
    body.innerHTML = '<div class="chat-empty">الشات مش متاح دلوقتي.<br>كلم الإدارة' + (window.REPAIR_DEV ? ' (chat-sql.txt)' : '') + '.</div>';
    return;
  }

  if (!data || !data.length) {
    body.innerHTML = '<div class="chat-empty">مفيش رسائل لسه.<br>ابعت أول رسالة للعميل تقوله فيها ميعادك.</div>';
    return;
  }

  const nearBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 80;
  body.innerHTML = '';
  data.forEach(function (m) {
    const mine = String(m.sender_role) === 'technician';
    const d = document.createElement('div');
    d.className = 'msg ' + (mine ? 'me' : 'them');
    d.textContent = m.body || '';
    const t = document.createElement('span');
    t.className = 'msg-time';
    t.textContent = m.created_at ? new Date(m.created_at).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '';
    d.appendChild(t);
    body.appendChild(d);
  });

  if (nearBottom) body.scrollTop = body.scrollHeight;

  const last = data[data.length - 1];
  setChatSeen(chatReq.id, last.created_at || new Date().toISOString());
  const card = document.querySelector('.request-card[data-req-id="' + chatReq.id + '"]');
  if (card) {
    const dot = card.querySelector('.chat-dot');
    if (dot) dot.remove();
  }
  refreshBell();
}

function openChat(req, uid) {
  chatReq = req;
  const ov = buildChatShell();
  const chatTitleEl = document.getElementById('chatTitle');
  chatTitleEl.firstChild.nodeValue = (req.customer_name || 'العميل');
  document.getElementById('chatSub').textContent = (req.device_type || '') + ' — ' + (req.customer_phone || '');
  // علامة التوثيق للعميل: بنقرا verified من جدول customers برقم تليفونه
  if (window.vrfPaint) {
    window.vrfPaint(chatTitleEl, '', 'sm', true);   // هيدر الشات غامق
    (async function () {
      try {
        // العلامة للعميل صاحب الطلب نفسه (customer_id) — مش لأي حد عنده نفس الرقم.
        // لو الطلب مش مربوط بحساب، مفيش علامة.
        if (!req.customer_id) return;
        try { if (window.vrfStaffFetch) { await window.vrfStaffFetch([req.customer_id]); } } catch (e) {}
        const r = await supabaseClient.from('customers').select('verified').eq('user_id', req.customer_id).limit(1);
        const isV = !!(r && !r.error && r.data && r.data[0] && r.data[0].verified === true);
        const cRole = window.vrfRoleFor ? window.vrfRoleFor(req.customer_id, isV ? 'customer' : '') : (isV ? 'customer' : '');
        if (cRole) {
          window.vrfPaint(chatTitleEl, cRole, 'sm', true);
        }
      } catch (e) {}
    })();
  }
  ov.classList.add('on');
  loadChat();
  if (chatTimer) clearInterval(chatTimer);
  chatTimer = setInterval(loadChat, 5000);
}

function closeChat() {
  const ov = document.getElementById('chatOverlay');
  if (ov) ov.classList.remove('on');
  if (chatTimer) { clearInterval(chatTimer); chatTimer = null; }
  chatReq = null;
}

document.addEventListener('click', function (e) {
  if (e.target && e.target.id === 'chatClose') closeChat();
  if (e.target && e.target.id === 'chatOverlay') closeChat();
});

document.addEventListener('click', async function (e) {
  if (!e.target || e.target.id !== 'chatSend') return;
  const ta = document.getElementById('chatText');
  const btn = e.target;
  const text = (ta.value || '').trim();
  if (!text || !chatReq) return;
  /* الشات بين صاحب الطلب والفني اللي قبله بس — مفيش رسايل قبل القبول */
  if (!chatReq.technician_id || String(chatReq.technician_id) !== String(MYID)) {
    alert('الشات بيفتح بعد ما تقبل الطلب.');
    return;
  }

  btn.disabled = true;
  const { error } = await supabaseClient.from('request_messages').insert([{
    request_id: String(chatReq.id),
    sender_id: MYID,
    sender_role: 'technician',
    sender_name: myName,
    body: text
  }]);
  btn.disabled = false;

  if (error) {
    const em = String(error.message || '');
    if (em.indexOf('chat_not_accepted') !== -1) { alert('الشات بيفتح بعد ما تقبل الطلب.'); return; }
    if (em.indexOf('chat_not_party') !== -1) { alert('الشات ده مش بتاعك.'); return; }
    alert('الرسالة مبعتتش: ' + devErr(error));
    return;
  }
  if (window.repairPush) repairPush.notify(chatReq.id, 'chat');
  ta.value = '';
  await loadChat();
  const body = document.getElementById('chatBody');
  body.scrollTop = body.scrollHeight;
});

// عدّاد الرسائل الجديدة على الكروت
async function markNewMessages(rows) {
  if (!rows || !rows.length) return;
  const ids = rows.map(function (r) { return String(r.id); });
  const { data, error } = await supabaseClient
    .from('request_messages')
    .select('request_id, sender_role, created_at')
    .in('request_id', ids)
    .eq('sender_role', 'customer');

  if (error || !data) return;

  const lastByReq = {};
  data.forEach(function (m) {
    const k = String(m.request_id);
    if (!lastByReq[k] || m.created_at > lastByReq[k]) lastByReq[k] = m.created_at;
  });

  Object.keys(lastByReq).forEach(function (id) {
    if (lastByReq[id] > chatSeen(id)) {
      const card = document.querySelector('.request-card[data-req-id="' + id + '"]');
      if (!card) return;
      const head = card.querySelector('.card-head');
      if (head && !head.querySelector('.chat-dot')) {
        const dot = document.createElement('span');
        dot.className = 'chat-dot';
        head.appendChild(dot);
      }
    }
  });
}

// ================== تبويبات ==================
document.addEventListener('click', function (e) {
  const tab = e.target && e.target.closest ? e.target.closest('.tech-tab') : null;
  if (!tab) return;

  document.querySelectorAll('.tech-tab').forEach(function (t) { t.classList.remove('on'); });
  tab.classList.add('on');

  document.querySelectorAll('.pane').forEach(function (p) { p.classList.remove('on'); });
  const pane = document.getElementById(tab.dataset.pane);
  if (pane) pane.classList.add('on');
});

// كارت «طلبات متاحة N» بيفتح تاب «متاحة» (كان رقم بلا زرار)
(function () {
  const card = document.getElementById('cardAvailable');
  if (!card) return;
  card.addEventListener('click', function () { openTab('tabAvailable'); });
  card.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      openTab('tabAvailable');
    }
  });
})();

// ================== جرس الإشعارات ==================
var BELL_ICONS = {
  new: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.7 21a2 2 0 0 1-3.4 0"></path></svg>',
  accepted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>',
  in_progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>',
  done: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><path d="M22 4L12 14.01l-3-3"></path></svg>',
  cancelled: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>'
};

function bellRead() {
  try { return JSON.parse(localStorage.getItem('repair_bell_read') || '{}') || {}; }
  catch (e) { return {}; }
}
function bellMark(keys) {
  const m = bellRead();
  keys.forEach(function (k) { m[k] = 1; });
  try { localStorage.setItem('repair_bell_read', JSON.stringify(m)); } catch (e) {}
}
var BELL_KEYS = [];

function bellItemEl(o) {
  const read = !!bellRead()[o.key];
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'bell-item' + (read ? ' read' : '');

  const ico = document.createElement('span');
  ico.className = 'bell-ico ' + (o.kind || 'chat');
  ico.innerHTML = BELL_ICONS[o.kind] || BELL_ICONS.chat;

  const txt = document.createElement('span');
  txt.className = 'bell-txt';
  const b = document.createElement('b');
  b.textContent = o.title || '';
  txt.appendChild(b);
  if (o.sub) { const sp = document.createElement('span'); sp.textContent = o.sub; txt.appendChild(sp); }
  if (o.meta) { const em = document.createElement('em'); em.textContent = o.meta; txt.appendChild(em); }

  btn.appendChild(ico);
  btn.appendChild(txt);
  if (!read) { const d = document.createElement('span'); d.className = 'bell-dot'; btn.appendChild(d); }

  btn.addEventListener('click', function () {
    bellMark([o.key]);
    if (o.onClick) o.onClick();
  });
  return btn;
}

function openBell() {
  const p = document.getElementById('bellPanel');
  const ov = document.getElementById('bellOv');
  if (!p) return;
  p.classList.add('on');
  if (ov) ov.classList.add('on');
  document.body.classList.add('bell-lock');
  if (window.innerWidth > 640) {
    const bell = document.getElementById('bellBtn');
    if (bell) {
      const r = bell.getBoundingClientRect();
      const w = Math.min(400, window.innerWidth - 24);
      p.style.width = w + 'px';
      let left = r.left + (r.width / 2) - (w / 2);
      if (left < 12) left = 12;
      if (left + w > window.innerWidth - 12) left = window.innerWidth - w - 12;
      p.style.left = left + 'px';
      p.style.right = 'auto';
      p.style.top = (r.bottom + 10) + 'px';
    }
  }
  refreshBell();
}

function bellMarkAllRead() {
  bellMark(BELL_KEYS);
  refreshBell();
}

// إشعار «وجّهلك طلب» بيفتح تاب «موجّهة ليّ»
function openOffered() {
  var tab = document.getElementById('tabOffered');
  if (tab) tab.click();
  var pane = document.getElementById('paneOffered');
  if (pane && pane.scrollIntoView) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function refreshBell() {
  const countEl = document.getElementById('bellCount');
  const listEl = document.getElementById('bellList');
  if (!listEl) return;

  // تحديث سريع لطلبات التوجيه عشان الإشعار يوصل من غير ما الصفحة تتعملها ريفريش
  if (MYID) {
    try {
      const off = await supabaseClient
        .from('repair_requests')
        .select('*')
        .eq('offered_to', MYID)
        .order('created_at', { ascending: false })
        .limit(20);
      if (off && !off.error && off.data) {
        OFFERED_REQS = off.data.filter(function (r) {
          return !r.technician_id && (!r.status || r.status === 'new') && String(r.customer_id || '') !== String(MYID);
        });
      }
    } catch (e) {}
  }

  const items = [];

  // طلب المركز وجّههولك — إشعار لحد ما تقبله (بيتشال لوحده أول ما تقبله)
  (OFFERED_REQS || []).forEach(function (r) {
    items.push({
      key: 'offer:' + r.id + ':' + (r.offered_at || ''),
      kind: 'new',
      title: 'عميل طالبك — ' + (r.device_type || 'صيانة'),
      sub: (r.customer_address || r.governorate || '') + (r.problem ? ' · ' + String(r.problem).slice(0, 50) : ''),
      meta: (r.offered_at ? new Date(r.offered_at).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : 'موجّه ليك'),
      onClick: function () { closeBell(); openOffered(); }
    });
  });

  if (MY_REQS && MY_REQS.length) {
    const ids = MY_REQS.map(function (r) { return String(r.id); });
    const res = await supabaseClient
      .from('request_messages')
      .select('request_id, sender_role, sender_name, body, created_at')
      .in('request_id', ids)
      .eq('sender_role', 'customer')
      .order('created_at', { ascending: false })
      .limit(40);
    const data = (res && !res.error && res.data) ? res.data : [];
    const seenReq = {};
    data.forEach(function (m) {
      const rid = String(m.request_id);
      if (seenReq[rid]) return;
      seenReq[rid] = true;
      const req = MY_REQS.filter(function (r) { return String(r.id) === rid; })[0];
      if (!req) return;
      items.push({
        key: 'chat:' + rid + ':' + (m.created_at || ''),
        kind: 'chat',
        title: 'رسالة من ' + (req.customer_name || 'عميل'),
        sub: (m.body || '').slice(0, 70),
        meta: (req.device_type || '') + (m.created_at ? ' — ' + new Date(m.created_at).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : ''),
        onClick: function () { closeBell(); openChat(req, MYID); }
      });
    });
  }

  const read = bellRead();
  BELL_KEYS = items.map(function (o) { return o.key; });
  const unread = BELL_KEYS.filter(function (k) { return !read[k]; }).length;

  if (countEl) {
    if (unread) {
      countEl.textContent = unread > 9 ? '9+' : String(unread);
      countEl.style.display = 'flex';
      const btn = document.getElementById('bellBtn');
      if (btn && !btn.dataset.rung) {
        btn.classList.add('ring');
        btn.dataset.rung = '1';
        setTimeout(function () { btn.classList.remove('ring'); }, 700);
      }
    } else {
      countEl.style.display = 'none';
    }
  }

  listEl.innerHTML = '';
  const ra = document.getElementById('bellReadAll');
  if (!items.length) {
    listEl.innerHTML = '<div class="bell-empty">' + BELL_ICONS.new +
      'مفيش إشعارات لسه<br><span style="font-size:12px">لما يجيلك رد أو تحديث على طلباتك هيظهر هنا.</span></div>';
    if (ra) ra.disabled = true;
    return;
  }
  if (ra) ra.disabled = false;
  items.forEach(function (o) { listEl.appendChild(bellItemEl(o)); });
}

function closeBell() {
  const p = document.getElementById('bellPanel');
  const ov = document.getElementById('bellOv');
  if (p) p.classList.remove('on');
  if (ov) ov.classList.remove('on');
  document.body.classList.remove('bell-lock');
}

document.addEventListener('click', function (e) {
  if (!e.target || !e.target.closest) return;
  if (e.target.closest('#bellBtn')) {
    const p = document.getElementById('bellPanel');
    if (p && p.classList.contains('on')) closeBell(); else openBell();
    return;
  }
  if (e.target.closest('#bellReadAll')) { bellMarkAllRead(); return; }
  if (e.target.closest('#bellClose')) { closeBell(); return; }
  if (e.target.id === 'bellOv') { closeBell(); return; }
  if (!e.target.closest('#bellPanel')) closeBell();
});

if (!bellTimer) bellTimer = setInterval(refreshBell, 20000);
