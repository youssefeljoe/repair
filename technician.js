async function checkAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) { window.location.replace('login.html'); return null; }
  return session.user;
}
const availableList = document.getElementById('availableList');
const mineList = document.getElementById('mineList');
const availableCount = document.getElementById('availableCount');
const mineCount = document.getElementById('mineCount');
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
function buildCard(req, withAccept, userId) {
  const card = document.createElement('div');
  card.className = 'request-card';
  const head = document.createElement('div');
  head.className = 'card-head';
  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = req.customer_name || 'بدون اسم';
  const badge = document.createElement('span');
  badge.className = 'status-badge';
  badge.textContent = req.status === 'new' || !req.status ? 'جديد' : 'مقبول';
  head.appendChild(name);
  head.appendChild(badge);
  card.appendChild(head);
  card.appendChild(row('الهاتف', req.customer_phone));
  card.appendChild(row('الجهاز', req.device_type));
  card.appendChild(row('العطل', req.problem || req.problem_description));
  card.appendChild(row('العنوان', req.customer_address));
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  if (withAccept) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-accept';
    btn.textContent = 'قبول الطلب';
    btn.addEventListener('click', function () { acceptRequest(req.id, userId, btn); });
    actions.appendChild(btn);
  } else if (req.customer_phone) {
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
  const { data, error } = await supabaseClient
    .from('repair_requests')
    .update({ technician_id: userId, status: 'accepted' })
    .eq('id', id)
    .is('technician_id', null)
    .select();
  if (error) {
    alert('مش قادر أقبل: ' + error.message);
    btn.disabled = false;
    return;
  }
  if (!data || data.length === 0) {
    alert('حد تاني قبله قبلك.');
    await loadRequests(userId);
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
    if (availableList) availableList.textContent = 'حدث خطأ في التحميل.';
    return;
  }
  const rows = data || [];
  const available = rows.filter(function (r) {
    return !r.technician_id && (!r.status || r.status === 'new');
  });
  const mine = rows.filter(function (r) { return r.technician_id === userId; });
  if (availableCount) availableCount.textContent = available.length;
  if (mineCount) mineCount.textContent = mine.length;
  fillBox(availableList, available, true, userId, 'مفيش طلبات متاحة');
  fillBox(mineList, mine, false, userId, 'لسه مقبلتش أي طلب');
}
(async function init() {
  const user = await checkAuth();
  if (user) await loadRequests(user.id);
})();