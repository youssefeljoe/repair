// ================= admin.js (لوحة تحكم كاملة) =================

// 1) إيميل الأدمن
const ADMIN_EMAILS = ['yh1608171@gmail.com'];

async function checkAuth() {
  // الحماية بقت في admin.html بس — الدالة دي بترجع true دايماً عشان ما تعملش تحويل تاني
  return true;
}

const requestsList = document.getElementById('requestsList');
const totalRequestsEl = document.getElementById('totalRequests');
const newRequestsEl = document.getElementById('newRequests');
const completedRequestsEl = document.getElementById('completedRequests');

const STATUS_LABEL = {
  new: 'جديد',
  accepted: 'مقبول',
  in_progress: 'جاري التنفيذ',
  done: 'مكتمل',
  cancelled: 'ملغي'
};

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'new', label: 'جديد' },
  { key: 'accepted', label: 'مقبول' },
  { key: 'in_progress', label: 'جاري التنفيذ' },
  { key: 'done', label: 'مكتمل' },
  { key: 'cancelled', label: 'ملغي' }
];

let allRequests = [];
let currentFilter = 'all';
let searchTerm = '';

/* خريطة الـ ID: user_id → الكود، عشان البحث في الطلبات يشتغل بالـ ID كمان */
let codeByUid = {};
async function loadAccountCodes() {
  try {
    const [t, c] = await Promise.all([
      supabaseClient.from('technicians').select('user_id, code').limit(1000),
      supabaseClient.from('customers').select('user_id, code').limit(1000)
    ]);
    [t, c].forEach(function (res) {
      ((res && res.data) || []).forEach(function (r) {
        if (r && r.user_id && r.code !== null && r.code !== undefined) {
          var uid = String(r.user_id);
          var code = String(r.code);
          // نفس الحساب ممكن يكون له كود كفني وكود كعميل — بنخلي الاتنين يشتغلوا في البحث
          if (!codeByUid[uid]) codeByUid[uid] = code;
          else if ((' ' + codeByUid[uid] + ' ').indexOf(' ' + code + ' ') === -1) codeByUid[uid] += ' ' + code;
        }
      });
    });
  } catch (e) {}
}
function codesOfRequest(req) {
  const ids = [req.customer_id, req.technician_id, req.offered_to];
  const out = [];
  ids.forEach(function (id) {
    const c = id ? codeByUid[String(id)] : null;
    if (c) out.push(c);
  });
  return out;
}
let filterBar = null;
let searchBox = null;

function statusOf(req) {
  var s = req.status;
  if (!s) return 'new';
  s = String(s).trim();
  if (s === 'completed') return 'done';
  if (!STATUS_LABEL[s]) return 'new';   // أي قيمة قديمة أو غير معروفة تتحسب «جديد»
  return s;
}
function isDone(s) { return s === 'done' || s === 'completed'; }
function isNew(s) { return !s || s === 'new'; }

function matchesStatus(req, key) {
  const s = statusOf(req);
  if (key === 'all') return true;
  if (key === 'new') return isNew(s);
  if (key === 'done') return isDone(s);
  return s === key;
}

/* أرقام عربية/فارسية → إنجليزية، عشان البحث يشتغل والكيبورد عربي */
function admNum(v) {
  return String(v == null ? '' : v)
    .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
    .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
}

function matchesSearch(req, term) {
  if (!term) return true;
  const t = admNum(term).toLowerCase();
  const fields = [req.customer_name, req.customer_phone, req.device_type,
                  req.problem, req.problem_description, req.customer_address,
                  req.order_no ? String(req.order_no) : '',
                  req.order_no ? ('#' + req.order_no) : '',
                  req.id,
                  codesOfRequest(req).join(' ')].map(admNum);
  return fields.some(function (f) {
    return f && f.toLowerCase().indexOf(t) !== -1;
  });
}

function buildSearchBox() {
  const wrap = document.createElement('div');
  wrap.className = 'filter-bar';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'search-input';
  input.placeholder = 'ابحث بالاسم أو التليفون أو رقم الطلب أو الجهاز أو الـ ID';
  input.addEventListener('input', function () {
    searchTerm = input.value.trim();
    render();
  });
  wrap.appendChild(input);
  return wrap;
}

function buildFilterBar() {
  const bar = document.createElement('div');
  bar.className = 'filter-bar';
  FILTERS.forEach(function (f) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'filter-btn';
    b.dataset.filter = f.key;
    b.addEventListener('click', function () {
      currentFilter = f.key;
      render();
    });
    bar.appendChild(b);
  });
  return bar;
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

/* ===== علامة التوثيق للعميل في كروت الطلبات ===== */
var CUST_VRF = {};
function repaintCustBadges() {
  Array.prototype.slice.call(document.querySelectorAll('.request-card')).forEach(function (card) {
    var nm = card.querySelector('.card-name');
    var uid = card.getAttribute('data-cust-uid');
    if (nm && uid) paintCustBadge(nm, uid);
  });
}
function paintCustBadge(node, uid) {
  if (!node || !uid || !window.vrfPaint) return;
  var v = CUST_VRF[String(uid)];
  var role = window.vrfRoleFor ? window.vrfRoleFor(uid, v === true ? 'customer' : '') : (v === true ? 'customer' : '');
  if (!role) { try { window.vrfPaint(node, '', 'sm'); } catch (e) {} return; }
  // اللوحة بتقصر العلامة على تاب «التوثيق» — هنا بنوسّعها لكروت الطلبات بس
  var prev = window.VRF_SCOPE;
  window.VRF_SCOPE = '';
  try { window.vrfPaint(node, role, 'sm'); } catch (e) {}
  window.VRF_SCOPE = prev;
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
  repaintCustBadges();
}
window.addEventListener('load', function () { setTimeout(repaintCustBadges, 300); });

function buildCard(req) {
  const card = document.createElement('div');
  card.className = 'request-card';

  const head = document.createElement('div');
  head.className = 'card-head';
  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = req.customer_name || 'بدون اسم';
  if (req.customer_id) card.setAttribute('data-cust-uid', String(req.customer_id));
  paintCustBadge(name, req.customer_id);
  const s = statusOf(req);
  const badge = document.createElement('span');
  badge.className = 'status-badge status-' + s;
  badge.textContent = STATUS_LABEL[s] || s;
  head.appendChild(name);
  head.appendChild(badge);
  card.appendChild(head);

  card.appendChild(row('رقم الطلب', req.order_no ? ('#' + req.order_no) : ''));
  card.appendChild(row('الهاتف', req.customer_phone));
  card.appendChild(row('الجهاز', req.device_type));
  card.appendChild(row('العطل', req.problem || req.problem_description));
  card.appendChild(row('العنوان', req.customer_address));

  if (req.image_url) {
    const phWrap = document.createElement('a');
    phWrap.href = req.image_url;
    phWrap.target = '_blank';
    phWrap.rel = 'noopener';
    const phImg = document.createElement('img');
    phImg.src = req.image_url;
    phImg.alt = 'صورة العطل';
    phImg.loading = 'lazy';
    phImg.style.cssText = 'width:100%;max-width:220px;border-radius:10px;border:1px solid #e5e7eb;display:block;margin:8px 0';
    phWrap.appendChild(phImg);
    card.appendChild(phWrap);
  }

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const select = document.createElement('select');
  select.className = 'status-select';
  Object.keys(STATUS_LABEL).forEach(function (key) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = STATUS_LABEL[key];
    if (key === s) opt.selected = true;
    select.appendChild(opt);
  });
  select.addEventListener('change', function () {
    setStatus(req.id, select.value);
  });
  actions.appendChild(select);

  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'btn-delete';
  del.textContent = 'حذف';
  del.addEventListener('click', function () { removeRequest(req.id); });
  actions.appendChild(del);

  card.appendChild(actions);
  return card;
}

function render() {
  const total = allRequests.length;
  const fresh = allRequests.filter(function (r) { return isNew(statusOf(r)); }).length;
  const done = allRequests.filter(function (r) { return isDone(statusOf(r)); }).length;

  if (totalRequestsEl) totalRequestsEl.textContent = total;
  if (newRequestsEl) newRequestsEl.textContent = fresh;
  if (completedRequestsEl) completedRequestsEl.textContent = done;

  if (filterBar) {
    Array.prototype.forEach.call(filterBar.children, function (btn) {
      const key = btn.dataset.filter;
      const count = allRequests.filter(function (r) { return matchesStatus(r, key); }).length;
      const label = FILTERS.find(function (f) { return f.key === key; }).label;
      btn.textContent = label + ' (' + count + ')';
      btn.classList.toggle('active', key === currentFilter);
    });
  }

  if (!requestsList) return;
  requestsList.innerHTML = '';

  let shown = allRequests.filter(function (r) {
    return matchesStatus(r, currentFilter) && matchesSearch(r, searchTerm);
  });

  /* لو بتبحث ومفيش نتايج جوه الحالة المختارة، بندوّر في كل الحالات
     عشان رقم الطلب يظهر مهما كانت حالته */
  let relaxed = false;
  if (!shown.length && searchTerm) {
    const alt = allRequests.filter(function (r) { return matchesSearch(r, searchTerm); });
    if (alt.length) { shown = alt; relaxed = true; }
  }

  if (relaxed) {
    const note = document.createElement('div');
    note.className = 'adm-sub';
    note.style.cssText = 'margin:0 0 10px;font-size:13px;color:#8a6d3b';
    note.textContent = 'مفيش نتايج جوه الحالة المختارة — دي النتايج في كل الحالات.';
    requestsList.appendChild(note);
  }

  if (shown.length === 0) {
    requestsList.textContent = 'لا توجد طلبات مطابقة';
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'requests-grid';
  shown.forEach(function (req) { grid.appendChild(buildCard(req)); });
  requestsList.appendChild(grid);
  try { primeCustVrf(shown); } catch (e) {}
}

async function setStatus(id, status) {
  const { error } = await supabaseClient
    .from('repair_requests')
    .update({ status: status })
    .eq('id', id);

  if (error) { alert('مش قادر أعدّل الطلب: ' + error.message); return; }
  await loadRepairRequests();
}

async function removeRequest(id) {
  if (!confirm('متأكد إنك عايز تحذف الطلب ده؟')) return;

  const { error } = await supabaseClient
    .from('repair_requests')
    .delete()
    .eq('id', id);

  if (error) { alert('مش قادر أحذف الطلب: ' + error.message); return; }
  await loadRepairRequests();
}

async function loadRepairRequests() {
  const { data, error } = await supabaseClient
    .from('repair_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading requests:', error);
    if (requestsList) requestsList.textContent = 'حدث خطأ أثناء تحميل الطلبات.';
    return;
  }

  allRequests = data || [];

  if (requestsList && !filterBar) {
    searchBox = buildSearchBox();
    filterBar = buildFilterBar();
    requestsList.parentNode.insertBefore(searchBox, requestsList);
    requestsList.parentNode.insertBefore(filterBar, requestsList);
  }

  render();
}

(async function init() {
  const allowed = await checkAuth();
  if (!allowed) return;
  await loadAccountCodes();
  await loadRepairRequests();
})();


// ================= محادثة الطلبات (للإدارة) =================
(function () {
  var SEEN_KEY = 'admin_chat_seen';

  function seenAll() {
    try { return localStorage.getItem(SEEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setSeenAll(ts) {
    try { localStorage.setItem(SEEN_KEY, ts || new Date().toISOString()); } catch (e) {}
  }

  var css = ''
    + '.ad-empty{padding:26px 16px;text-align:center;color:#8A83A3;font-size:13.5px}'
    + '.ad-ov{position:fixed;inset:0;background:rgba(20,10,40,.55);display:none;align-items:flex-end;justify-content:center;z-index:10000}'
    + '.ad-ov.on{display:flex}'
    + '.ad-box{background:#fff;width:100%;max-width:480px;height:76vh;max-height:640px;border-radius:18px 18px 0 0;display:flex;flex-direction:column;overflow:hidden}'
    + '.ad-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:#0d3276;color:#fff}'
    + '.ad-head b{font-size:15px}.ad-head span{font-size:12px;opacity:.8;display:block;font-weight:400}'
    + '.ad-close{background:rgba(255,255,255,.18);border:none;color:#fff;width:32px;height:32px;border-radius:50%;font-size:18px;cursor:pointer;line-height:1}'
    + '.ad-body{flex:1;overflow-y:auto;padding:16px;background:#F6F8FC;display:flex;flex-direction:column;gap:8px}'
    + '.ad-msg{max-width:82%;padding:10px 13px;border-radius:14px;font-size:14px;line-height:1.7;word-break:break-word}'
    + '.ad-msg.tech{align-self:flex-start;background:#3F1676;color:#fff;border-bottom-right-radius:4px}'
    + '.ad-msg.cust{align-self:flex-end;background:#fff;color:#241D36;border:1px solid #E7E1F6;border-bottom-left-radius:4px}'
    + '.ad-msg .t{display:block;font-size:10.5px;opacity:.7;margin-top:4px}'
    + '.ad-note{padding:10px 16px;font-size:12px;color:#6B6480;background:#F8FAFC;border-top:1px solid #EEF2F8;text-align:center}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var ov = document.createElement('div');
  ov.className = 'ad-ov';
  ov.innerHTML = '<div class="ad-box"><div class="ad-head"><b>المحادثة<span id="adSub"></span></b><button type="button" class="ad-close" id="adClose">×</button></div><div class="ad-body" id="adBody"></div><div class="ad-note">الإدارة بتقرأ المحادثة بس، مش بتبعت رسائل.</div></div>';
  document.body.appendChild(ov);

  function esc(t) { return String(t == null ? '' : t); }

  function nameOf(rid) {
    var r = (window.allRequests || allRequests || []).filter(function (x) { return String(x.id) === String(rid); })[0];
    return r ? (r.customer_name || 'عميل') : 'عميل';
  }
  function devOf(rid) {
    var r = (window.allRequests || allRequests || []).filter(function (x) { return String(x.id) === String(rid); })[0];
    return r ? (r.device_type || '') : '';
  }

  async function openThread(rid) {
    document.getElementById('adSub').textContent = nameOf(rid) + (devOf(rid) ? ' — ' + devOf(rid) : '');
    ov.classList.add('on');
    var body = document.getElementById('adBody');
    body.innerHTML = '<div class="ad-empty">جاري التحميل...</div>';

    var res = await supabaseClient
      .from('request_messages')
      .select('*')
      .eq('request_id', String(rid))
      .order('created_at', { ascending: true });

    if (res.error || !res.data || !res.data.length) {
      body.innerHTML = '<div class="ad-empty">مفيش رسائل في الطلب ده.</div>';
      return;
    }

    body.innerHTML = '';
    res.data.forEach(function (m) {
      var d = document.createElement('div');
      d.className = 'ad-msg ' + (m.sender_role === 'technician' ? 'tech' : 'cust');
      d.textContent = m.body || '';
      var t = document.createElement('span');
      t.className = 't';
      t.textContent = (m.sender_role === 'technician' ? 'الفني' : 'العميل') + (m.created_at ? ' — ' + new Date(m.created_at).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '');
      d.appendChild(t);
      body.appendChild(d);
    });
    body.scrollTop = body.scrollHeight;
    setSeenAll(res.data[res.data.length - 1].created_at || new Date().toISOString());
  }

  document.getElementById('adClose').addEventListener('click', function () {
    ov.classList.remove('on');
  });
  ov.addEventListener('click', function (e) {
    if (e.target === ov) ov.classList.remove('on');
  });

  /* الجرس بقى في notifications.js — الملف ده بيفتح المحادثة بس.
     notifications.js بينده window.admOpenThread(requestId) لما الإدارة تدوس
     على إشعار رسالة، و?thread=<id> في اللينك بيفتح نفس المحادثة. */
  window.admOpenThread = function (rid) {
    try { openThread(String(rid)); } catch (e) {}
  };
  try {
    var q = new URLSearchParams(location.search);
    var tid = q.get('thread');
    if (tid) setTimeout(function () { openThread(String(tid)); }, 1500);
  } catch (e) {}
})();


// ================== حسابي: تغيير الإيميل والباسورد ==================
(function () {
  var now = document.getElementById('accEmailNow');
  var emIn = document.getElementById('accEmail');
  var emBtn = document.getElementById('accEmailSave');
  var emMsg = document.getElementById('accEmailMsg');
  var pIn = document.getElementById('accPass');
  var pIn2 = document.getElementById('accPass2');
  var pBtn = document.getElementById('accPassSave');
  var pMsg = document.getElementById('accPassMsg');

  if (!emBtn && !pBtn) return;

  function say(el, text, ok) {
    if (!el) return;
    el.style.color = ok ? '#15803d' : '#b91c1c';
    el.textContent = text;
  }

  supabaseClient.auth.getUser().then(function (r) {
    var u = r && r.data ? r.data.user : null;
    if (now) now.textContent = (u && u.email) ? u.email : '—';
    if (emIn && u && u.email) emIn.value = u.email;
  }).catch(function () {});

  if (emBtn) {
    emBtn.addEventListener('click', async function () {
      var v = (emIn.value || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
        say(emMsg, 'اكتب إيميل صحيح', false);
        return;
      }
      emBtn.disabled = true;
      say(emMsg, 'جاري الحفظ...', true);

      var res = await supabaseClient.auth.updateUser({ email: v });
      emBtn.disabled = false;

      if (res.error) { say(emMsg, 'حصل خطأ: ' + res.error.message, false); return; }
      say(emMsg, 'تم. بص على إيميلك الجديد ودوس على لينك التأكيد.', true);
    });
  }

  if (pBtn) {
    pBtn.addEventListener('click', async function () {
      var a = pIn.value || '';
      var b = pIn2.value || '';
      if (a.length < 6) { say(pMsg, 'الباسورد 6 حروف على الأقل', false); return; }
      if (a !== b) { say(pMsg, 'الباسوردين مش زي بعض', false); return; }

      pBtn.disabled = true;
      say(pMsg, 'جاري الحفظ...', true);
      var res = await supabaseClient.auth.updateUser({ password: a });
      pBtn.disabled = false;

      if (res.error) { say(pMsg, 'حصل خطأ: ' + res.error.message, false); return; }
      pIn.value = '';
      pIn2.value = '';
      say(pMsg, 'تم تغيير الباسورد ✓', true);
    });
  }
})();
