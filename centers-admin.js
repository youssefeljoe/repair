/* =====================================================================
   REPAIR — قسم «المراكز» في لوحة الأدمن
   بيشتغل مع admin.html: بيضيف مركز، وكل مركز تحته فنيينه ولينكاته.
   ===================================================================== */
(function () {
  var listEl = document.getElementById('ctrList');
  if (!listEl) return;

  var countEl = document.getElementById('ctrCount');
  var msgEl = document.getElementById('ctrMsg');
  var searchEl = document.getElementById('ctrSearch');

  var centers = [];
  var techs = [];
  var accs = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function flash(text, ok) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.style.color = ok ? '#15803d' : '#b91c1c';
    setTimeout(function () { if (msgEl.textContent === text) msgEl.textContent = ''; }, 5000);
  }

  function fmt(s) {
    if (!s) return '';
    try { return new Date(s).toLocaleDateString('ar-EG'); } catch (e) { return ''; }
  }

  function baseUrl() {
    if (location.protocol === 'file:') return '';
    return location.origin + location.pathname.replace(/[^/]*$/, '');
  }

  function copy(text, node) {
    function done() {
      if (!node) return;
      node.textContent = 'اتنسخ ✓';
      node.style.color = '#15803d';
      setTimeout(function () { node.textContent = ''; }, 3000);
    }
    function fail() {
      if (!node) return;
      node.textContent = 'انسخه بإيدك من الخانة';
      node.style.color = '#b91c1c';
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fail);
        return;
      }
    } catch (e) {}
    fail();
  }

  function linkBox(label, url, hint) {
    var box = el('div', 'ctr-link');
    box.appendChild(el('div', 'ctr-link-lbl', label));

    var row = el('div', 'cn-add');
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.value = url;
    inp.readOnly = true;
    var btn = el('button', 'cn-mini', 'نسخ');
    btn.type = 'button';
    var st = el('span', 'cn-msg', '');
    btn.addEventListener('click', function () { copy(url, st); });

    row.appendChild(inp);
    row.appendChild(btn);
    box.appendChild(row);
    box.appendChild(st);
    if (hint) box.appendChild(el('div', 'cn-hint', hint));
    return box;
  }

  function render() {
    var term = searchEl ? searchEl.value.trim().toLowerCase() : '';
    listEl.innerHTML = '';

    var shown = centers.filter(function (c) {
      if (!term) return true;
      return [c.name, c.phone, c.city, c.governorate, c.address].some(function (f) {
        return f && String(f).toLowerCase().indexOf(term) !== -1;
      });
    });

    if (countEl) countEl.textContent = shown.length + ' من ' + centers.length + ' مركز';

    if (!shown.length) {
      listEl.appendChild(el('div', 'cn-hint', centers.length
        ? 'مفيش مراكز مطابقة للبحث.'
        : 'مفيش مراكز لسه — ضيف أول مركز من فوق.'));
      return;
    }

    shown.forEach(function (c) {
      var card = el('div', 'card');
      var mine = techs.filter(function (t) { return String(t.center_id) === String(c.id); });
      var acc = accs.filter(function (a) { return String(a.id) === String(c.user_id); })[0] || null;

      // ---------- رأس الكارت ----------
      var head = el('div', 'head');
      var nm = el('div', '', c.name || 'مركز');
      nm.style.cssText = 'font-weight:700;color:#3B1578;font-size:16px;';
      head.appendChild(nm);
      head.appendChild(el('span', 'state ' + (c.user_id ? 'on' : 'off'),
        c.user_id ? 'مربوط بحساب ✓' : 'لسه محدش سجل'));
      card.appendChild(head);

      card.appendChild(el('div', 'meta',
        'التليفون: ' + (c.phone || '—') + ' • ' + ([c.governorate, c.city].filter(Boolean).join(' - ') || 'من غير منطقة')));
      if (c.address) card.appendChild(el('div', 'meta', 'العنوان: ' + c.address));
      if (acc && acc.email) card.appendChild(el('div', 'meta', 'إيميل الحساب: ' + acc.email));
      card.appendChild(el('div', 'meta', 'اتضاف: ' + fmt(c.created_at) + ' • فنيينه: ' + mine.length));

      // ---------- اللينكات ----------
      var links = el('div', 'ctr-links');
      links.appendChild(linkBox('لينك تسجيل المركز (يتبعت لصاحب المركز)',
        baseUrl() + 'center-signup.html?c=' + (c.invite_code || '')));
      links.appendChild(linkBox('لينك تسجيل الفنيين بتوعه (يتبعت للفنيين)',
        baseUrl() + 'signup.html?center=' + (c.tech_code || '')));
      links.appendChild(linkBox('لينك دخول المراكز (صفحة دخول المركز)',
        baseUrl() + 'center-login.html'));

      var reBtn = el('button', 'cn-mini danger', 'لينك فنيين جديد');
      reBtn.type = 'button';
      reBtn.style.marginTop = '8px';
      reBtn.addEventListener('click', async function () {
        if (!confirm('تغيّر لينك فنيين المركز ده؟ اللينك القديم هيبطل شغل.')) return;
        reBtn.disabled = true;
        var code = newCode();
        var r = await supabaseClient.from('centers').update({ tech_code: code }).eq('id', c.id);
        reBtn.disabled = false;
        if (r.error) { flash('مش اتغير: ' + r.error.message, false); return; }
        flash('لينك الفنيين اتغير ✓', true);
        load();
      });
      links.appendChild(reBtn);
      card.appendChild(links);

      // ---------- الفنيين بتوعه ----------
      card.appendChild(el('div', 'ctr-sec', 'الفنيين (' + mine.length + ')'));
      if (!mine.length) {
        card.appendChild(el('div', 'meta', 'لسه مفيش فنيين سجلوا بلينكه.'));
      } else {
        var tl = el('div', 'acc-rows');
        mine.forEach(function (t) {
          var r = el('div', 'acc-row');
          r.appendChild(el('span', 'who', t.full_name || 'فني'));
          r.appendChild(el('span', 'role', t.specialty || 'من غير تخصص'));
          r.appendChild(el('span', 'st ' + (t.is_active === false ? 'rejected' : 'approved'),
            t.is_active === false ? 'موقوف' : 'شغال'));
          r.appendChild(el('span', 'date', t.phone || ''));
          tl.appendChild(r);
        });
        card.appendChild(tl);
      }

      // ---------- تعديل البيانات ----------
      var edit = el('div', 'ctr-edit');
      var inputs = {};
      [['الاسم', 'name', c.name], ['التليفون', 'phone', c.phone], ['المحافظة', 'governorate', c.governorate],
       ['المدينة', 'city', c.city], ['العنوان', 'address', c.address]].forEach(function (f) {
        var cell = el('div', 'ctr-f');
        cell.appendChild(el('label', '', f[0]));
        var i = document.createElement('input');
        i.className = 'f';
        i.type = 'text';
        i.value = f[2] || '';
        inputs[f[1]] = i;
        cell.appendChild(i);
        edit.appendChild(cell);
      });

      var row = el('div', 'row');
      var save = el('button', 'save', 'حفظ التعديلات');
      var del = el('button', 'del', 'حذف المركز');
      row.appendChild(save);
      row.appendChild(del);
      edit.appendChild(row);

      var emsg = el('div', 'msg', '');
      edit.appendChild(emsg);
      card.appendChild(edit);

      save.addEventListener('click', async function () {
        save.disabled = true;
        emsg.style.color = '#697589';
        emsg.textContent = 'جاري الحفظ...';
        var r = await supabaseClient.from('centers').update({
          name: inputs.name.value.trim(),
          phone: inputs.phone.value.trim(),
          governorate: inputs.governorate.value.trim(),
          city: inputs.city.value.trim(),
          address: inputs.address.value.trim()
        }).eq('id', c.id);
        save.disabled = false;
        if (r.error) { emsg.style.color = '#b91c1c'; emsg.textContent = 'حصل خطأ: ' + r.error.message; return; }
        emsg.style.color = '#15803d';
        emsg.textContent = 'تم الحفظ ✓';
        load();
      });

      del.addEventListener('click', async function () {
        if (!confirm('تحذف مركز «' + (c.name || '') + '»؟ الفنيين اللي تحته هيفضلوا على الموقع بس من غير مركز.')) return;
        var r = await supabaseClient.from('centers').delete().eq('id', c.id);
        if (r.error) { emsg.style.color = '#b91c1c'; emsg.textContent = 'حصل خطأ: ' + r.error.message; return; }
        flash('المركز اتحذف ✓', true);
        load();
      });

      listEl.appendChild(card);
    });
  }

  function newCode() {
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 8; i++) out += abc.charAt(Math.floor(Math.random() * abc.length));
    return out;
  }

  async function load() {
    listEl.innerHTML = '';
    listEl.appendChild(el('div', 'meta', 'جاري التحميل...'));

    var cRes = await supabaseClient.from('centers').select('*').order('created_at', { ascending: false });
    if (cRes.error) {
      listEl.innerHTML = '';
      listEl.appendChild(el('div', 'cn-hint',
        'مش قادر أقرأ المراكز: ' + cRes.error.message + ' — اتأكد إنك شغّلت centers-sql.txt في Supabase.'));
      return;
    }
    centers = cRes.data || [];

    var tRes = await supabaseClient.from('technicians')
      .select('id, user_id, full_name, phone, specialty, is_active, center_id, created_at')
      .order('created_at', { ascending: true });
    techs = (!tRes.error && tRes.data) ? tRes.data : [];

    var aRes = await supabaseClient.from('accounts').select('id, email, full_name, role');
    accs = (!aRes.error && aRes.data) ? aRes.data : [];

    render();
  }

  var addBtn = document.getElementById('ctrAdd');
  if (addBtn) {
    addBtn.addEventListener('click', async function () {
      var name = document.getElementById('ctrName').value.trim();
      if (!name) { flash('اكتب اسم المركز الأول', false); return; }

      addBtn.disabled = true;
      flash('جاري الإضافة...', true);

      var r = await supabaseClient.from('centers').insert({
        name: name,
        phone: document.getElementById('ctrPhone').value.trim() || null,
        governorate: document.getElementById('ctrGov').value.trim() || null,
        city: document.getElementById('ctrCity').value.trim() || null,
        address: document.getElementById('ctrAddress').value.trim() || null
      }).select();

      addBtn.disabled = false;

      if (r.error) { flash('مش اتضاف: ' + r.error.message, false); return; }

      document.getElementById('ctrName').value = '';
      document.getElementById('ctrPhone').value = '';
      document.getElementById('ctrGov').value = '';
      document.getElementById('ctrCity').value = '';
      document.getElementById('ctrAddress').value = '';

      flash('المركز اتضاف ✓ — انسخ لينكه من تحت وابعته لصاحب المركز', true);
      load();
    });
  }

  if (searchEl) searchEl.addEventListener('input', render);

  var tabBtn = document.querySelector('.adm-tab[data-panel="centers"]');
  if (tabBtn) tabBtn.addEventListener('click', load);

  window.__loadCenters = load;
  load();
})();
