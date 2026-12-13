/* REPAIR — تحميل سكربت الإشعارات */
(function () {
  if (window.repairPush || document.querySelector('script[src="push.js"]')) return;
  var s = document.createElement('script');
  s.src = 'push.js';
  s.defer = true;
  (document.head || document.documentElement).appendChild(s);
})();

async function checkAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.replace('login.html');
    return null;
  }
  return session.user;
}

let mySpec = '';
let myName = '';
let MYID = '';
let MY_REQS = [];
let bellTimer = null;

const availableList = document.getElementById('availableList');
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

// اسم الفني اللي العميل طلبه بالاسم من صفحة الفنيين
function wantedTech(req) {
  var txt = String(req.problem || req.problem_description || '');
  var m = txt.match(/(?:^|\n)\s*عايز الفني\s*[:\uFF1A]\s*([^\n\r]+)/);
  return m ? m[1].trim() : '';
}

function isForMe(req) {
  var w = wantedTech(req);
  if (!w || !myName) return false;
  var a = norm(w), b = norm(myName);
  if (!a || !b) return false;
  return a.indexOf(b) !== -1 || b.indexOf(a) !== -1;
}

function sortForTech(rows, spec, userId) {
  return rows.slice().sort(function (x, y) {
    // اللي المركز وجّهه للفني ده بيفضل فوق
    var ox = offerFresh(x, userId) ? 0 : 1;
    var oy = offerFresh(y, userId) ? 0 : 1;
    if (ox !== oy) return ox - oy;
    var fx = isForMe(x) ? 0 : 1;
    var fy = isForMe(y) ? 0 : 1;
    if (fx !== fy) return fx - fy;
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

function buildCard(req, withAccept, userId) {
  const card = document.createElement('div');
  const st = req.status || 'new';
  card.className = 'request-card s-' + st;
  card.dataset.reqId = String(req.id);

  const head = document.createElement('div');
  head.className = 'card-head';
  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = req.customer_name || 'بدون اسم';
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

  // العميل اختار فني معين؟ الطلب بيوصل للكل بس بنوريه هنا
  const wanted = wantedTech(req);
  if (wanted) {
    const wt = document.createElement('span');
    wt.className = 'mine-tag';
    if (isForMe(req)) {
      wt.textContent = 'العميل طالبك بالاسم';
      wt.style.background = '#FEF0DC';
      wt.style.color = '#b45309';
    } else {
      wt.textContent = 'العميل عايز: ' + wanted;
    }
    card.appendChild(wt);
  }

  // المركز وجّه الطلب للفني ده؟
  if (req.offered_to && String(req.offered_to) === String(userId)) {
    const dir = document.createElement('span');
    dir.className = 'mine-tag';
    dir.textContent = 'المركز وجّههولك';
    dir.style.background = '#e8eefc';
    dir.style.color = '#1d4ed8';
    card.appendChild(dir);
  }

  card.appendChild(row('رقم الطلب', req.order_no ? ('#' + req.order_no) : ''));
  card.appendChild(row('الهاتف', req.customer_phone));
  card.appendChild(row('الجهاز', req.device_type));
  card.appendChild(row('العطل', req.problem || req.problem_description));
  card.appendChild(row('العنوان', req.customer_address));

  const ph = photoEl(req.image_url);
  if (ph) card.appendChild(ph);

  const actions = document.createElement('div');
  actions.className = 'card-actions';

  if (withAccept) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-accept';
    btn.textContent = 'قبول الطلب';
    btn.addEventListener('click', function () { acceptRequest(req.id, userId, btn); });
    actions.appendChild(btn);
  } else {
    // طلباتي: تحكم بسيط على الطلب
    if (st === 'accepted') {
      actions.appendChild(miniBtn('ابدأ الشغل', 'btn-start', function (e) {
        setStatus(req.id, 'in_progress', e.currentTarget, userId);
      }));
    }
    if (st === 'accepted' || st === 'in_progress') {
      actions.appendChild(miniBtn('خلصت الشغل', 'btn-done', function (e) {
        setStatus(req.id, 'done', e.currentTarget, userId);
      }));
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
}

async function acceptRequest(id, userId, btn) {
  btn.disabled = true;
  btn.textContent = 'جاري القبول...';

  const { error } = await supabaseClient
    .from('repair_requests')
    .update({ technician_id: userId, status: 'accepted' })
    .eq('id', id);

  if (error) {
    alert('مش قادر أقبل الطلب: ' + error.message);
    btn.disabled = false;
    btn.textContent = 'قبول الطلب';
    return;
  }

  if (window.repairPush) repairPush.notify(id, 'update');
  await loadRequests(userId);
}

async function setStatus(id, status, btn, userId) {
  if (btn) { btn.disabled = true; btn.textContent = '...'; }

  const { error } = await supabaseClient
    .from('repair_requests')
    .update({ status: status })
    .eq('id', id);

  if (error) {
    alert('حصل خطأ: ' + error.message);
    if (btn) btn.disabled = false;
    await loadRequests(userId);
    return;
  }

  if (window.repairPush) repairPush.notify(id, 'update');
  await loadRequests(userId);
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
    alert('حصل خطأ: ' + upd.error.message);
    if (btn) btn.disabled = false;
    return;
  }

  await loadRequests(userId);
}

async function loadRequests(userId) {
  const { data, error } = await supabaseClient
    .from('repair_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (availableList) availableList.textContent = 'حدث خطأ في تحميل الطلبات.';
    return;
  }

  const rows = data || [];

  const available = sortForTech(rows.filter(function (r) {
    const free = !r.technician_id;
    const fresh = !r.status || r.status === 'new';
    return free && fresh;
  }), mySpec, userId);

  const mine = rows.filter(function (r) { return r.technician_id === userId; });

  if (availableCount) availableCount.textContent = available.length;
  if (mineCount) mineCount.textContent = mine.length;
  const ta = document.getElementById('tabAvailCount');
  const tm = document.getElementById('tabMineCount');
  if (ta) ta.textContent = available.length;
  if (tm) tm.textContent = mine.length;

  fillBox(availableList, available, true, userId, 'مفيش طلبات متاحة دلوقتي');
  fillBox(mineList, mine, false, userId, 'لسه مقبلتش أي طلب');
  MY_REQS = mine;
  markNewMessages(mine);
  refreshBell();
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
      .select('full_name, specialty')
      .eq('user_id', user.id)
      .maybeSingle();
    if (!t.error && t.data) {
      mySpec = t.data.specialty || '';
      myName = t.data.full_name || '';
      const hello = document.getElementById('techHello');
      if (hello) {
        hello.textContent = 'أهلاً ' + (t.data.full_name || '') +
          (mySpec ? ' — تخصصك: ' + mySpec : '') +
          '. الطلبات اللي من تخصصك بتيجي الأول.';
      }
    }
  } catch (e) {}

  await loadRequests(user.id);
})();

// ---------- تسجيل خروج ----------
var logoutBtn = document.getElementById('techLogout');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async function (e) {
    e.preventDefault();
    try { await supabaseClient.auth.signOut(); } catch (err) {}
    window.location.replace('index.html');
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
    body.innerHTML = '<div class="chat-empty">الشات لسه مش متظبط.<br>شغّل ملف chat-sql.txt في Supabase.</div>';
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
  document.getElementById('chatTitle').firstChild.nodeValue = (req.customer_name || 'العميل');
  document.getElementById('chatSub').textContent = (req.device_type || '') + ' — ' + (req.customer_phone || '');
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
    alert('الرسالة مبعتتش: ' + error.message);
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

// ================== جرس الإشعارات ==================
async function refreshBell() {
  const countEl = document.getElementById('bellCount');
  const listEl = document.getElementById('bellList');
  if (!countEl || !listEl || !MY_REQS.length) {
    if (countEl) countEl.style.display = 'none';
    return;
  }

  const ids = MY_REQS.map(function (r) { return String(r.id); });
  const { data, error } = await supabaseClient
    .from('request_messages')
    .select('request_id, sender_role, sender_name, body, created_at')
    .in('request_id', ids)
    .eq('sender_role', 'customer')
    .order('created_at', { ascending: false })
    .limit(40);

  if (error || !data) { countEl.style.display = 'none'; return; }

  const unseen = data.filter(function (m) {
    return (m.created_at || '') > chatSeen(String(m.request_id));
  });

  if (unseen.length) {
    countEl.textContent = unseen.length > 9 ? '9+' : String(unseen.length);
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

  if (!data.length) {
    listEl.innerHTML = '<div class="bell-empty">مفيش إشعارات لسه</div>';
    return;
  }

  listEl.innerHTML = '';
  const seenReq = {};
  data.forEach(function (m) {
    const rid = String(m.request_id);
    if (seenReq[rid]) return;
    seenReq[rid] = true;

    const req = MY_REQS.filter(function (r) { return String(r.id) === rid; })[0];
    if (!req) return;

    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'bell-item';
    const nm = document.createElement('b');
    nm.textContent = 'رسالة من ' + (req.customer_name || 'عميل');
    const bd = document.createElement('span');
    bd.textContent = (m.body || '').slice(0, 60);
    const tm = document.createElement('em');
    tm.textContent = (req.device_type || '') + (m.created_at ? ' — ' + new Date(m.created_at).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '');
    item.appendChild(nm);
    item.appendChild(bd);
    item.appendChild(tm);
    item.addEventListener('click', function () {
      closeBell();
      openChat(req, MYID);
    });
    listEl.appendChild(item);
  });

  if (!listEl.children.length) {
    listEl.innerHTML = '<div class="bell-empty">مفيش إشعارات لسه</div>';
  }
}

function closeBell() {
  const p = document.getElementById('bellPanel');
  if (p) p.classList.remove('on');
}

document.addEventListener('click', function (e) {
  if (!e.target) return;
  const btn = e.target.closest ? e.target.closest('#bellBtn') : null;
  if (btn) {
    const p = document.getElementById('bellPanel');
    if (p) p.classList.toggle('on');
    if (p && p.classList.contains('on')) refreshBell();
    return;
  }
  if (!e.target.closest || !e.target.closest('#bellPanel')) closeBell();
});

if (!bellTimer) bellTimer = setInterval(refreshBell, 20000);
