const ADMIN_EMAILS = ['yh1608171@gmail.com'];

async function checkAuth() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) { window.location.replace('login.html'); return false; }
  const email = (session.user.email || '').toLowerCase();
  if (!ADMIN_EMAILS.includes(email)) {
    alert('الصفحة دي للإدارة بس.');
    window.location.replace('index.html');
    return false;
  }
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

function matchesSearch(req, term) {
  if (!term) return true;
  const t = term.toLowerCase();
  const fields = [req.customer_name, req.customer_phone, req.device_type,
                  req.problem, req.problem_description, req.customer_address];
  return fields.some(function (f) {
    return f && String(f).toLowerCase().indexOf(t) !== -1;
  });
}

function buildSearchBox() {
  const wrap = document.createElement('div');
  wrap.className = 'filter-bar';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'search-input';
  input.placeholder = 'ابحث بالاسم أو التليفون أو الجهاز';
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

function buildCard(req) {
  const card = document.createElement('div');
  card.className = 'request-card';

  const head = document.createElement('div');
  head.className = 'card-head';
  const name = document.createElement('span');
  name.className = 'card-name';
  name.textContent = req.customer_name || 'بدون اسم';
  const s = statusOf(req);
  const badge = document.createElement('span');
  badge.className = 'status-badge status-' + s;
  badge.textContent = STATUS_LABEL[s] || s;
  head.appendChild(name);
  head.appendChild(badge);
  card.appendChild(head);

  card.appendChild(row('الهاتف', req.customer_phone));
  card.appendChild(row('الجهاز', req.device_type));
  card.appendChild(row('العطل', req.problem || req.problem_description));
  card.appendChild(row('العنوان', req.customer_address));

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

  const shown = allRequests.filter(function (r) {
    return matchesStatus(r, currentFilter) && matchesSearch(r, searchTerm);
  });

  if (shown.length === 0) {
    requestsList.textContent = 'لا توجد طلبات مطابقة';
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'requests-grid';
  shown.forEach(function (req) { grid.appendChild(buildCard(req)); });
  requestsList.appendChild(grid);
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
  await loadRepairRequests();
})();
