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

  var CENTER_BUCKET = 'centers';
  var centers = [];

  var techs = [];

  var accs = [];


  /* ---------- لوجوهات المراكز المعلّقة (موافقة المالك بس) ---------- */
  var pendBox = null;
  var pendItems = [];

  (function pendingBox() {
    var panel = document.getElementById('panel-centers');
    if (!panel) return;
    pendBox = document.createElement('div');
    pendBox.className = 'cn-box';
    pendBox.id = 'ctrLogoPending';
    pendBox.style.display = 'none';
    var first = panel.querySelector('.cn-box');
    if (first && first.parentNode === panel) panel.insertBefore(pendBox, first);
    else panel.appendChild(pendBox);
  })();

  async function loadPending() {
    if (!pendBox) return;
    var r = await supabaseClient.rpc('admin_logo_queue');
    var out = (r && !r.error) ? r.data : null;
    if (!out || typeof out !== 'object' || out.ok !== true) {
      pendItems = [];
      pendBox.style.display = 'none';
      return;
    }
    pendItems = out.items || [];
    paintPending();
  }

  function pendDecide(it, action, note, msg, okBtn, noBtn) {
    return supabaseClient.rpc('admin_logo_decide', { p_id: it.id, p_action: action, p_note: note || null })
      .then(function (r) {
        var good = r && !r.error && r.data && r.data.ok === true;
        if (!good) {
          okBtn.disabled = false;
          noBtn.disabled = false;
          msg.textContent = 'مش اتحفظ: ' + ((r && r.data && r.data.error) || (r && r.error && r.error.message) || 'جرّب تاني');
          msg.style.color = '#ef4444';
          return;
        }
        flash(action === 'approve' ? 'اللوجو اتنشر ✓' : 'اللوجو اترفض — القديم زي ما هو ✓', true);
        loadPending();
        load();
      });
  }

  function paintPending() {
    if (!pendBox) return;
    pendBox.innerHTML = '';
    if (!pendItems.length) { pendBox.style.display = 'none'; return; }
    pendBox.style.display = 'block';
    pendBox.appendChild(el('h3', '', 'لوجوهات محتاجة موافقتك (' + pendItems.length + ')'));
    pendBox.appendChild(el('p', 'cn-hint',
      'دول مراكز رفعت لوجو جديد. لحد ما توافق، الموقع بيعرض اللوجو القديم (أو أول حرف من اسم المركز). ' +
      '«موافقة» بتنشر الجديد على طول، و«رفض» بيسيب القديم وبيبلّغ المركز بالسبب.'));

    pendItems.forEach(function (it) {
      var row = el('div', 'pend-row');

      var prevs = el('div', 'pend-prevs');
      var c1 = el('div', 'pend-prev');
      c1.appendChild(el('span', 'pend-lbl', 'الجديد'));
      var boxNew = el('div', 'ctr-logo-prev');
      var imNew = document.createElement('img');
      imNew.src = it.logo_url + (it.logo_ver ? '?v=' + encodeURIComponent(it.logo_ver) : '');
      imNew.alt = '';
      imNew.onerror = function () { boxNew.innerHTML = ''; boxNew.textContent = '؟'; boxNew.classList.add('is-letter'); };
      boxNew.appendChild(imNew);
      c1.appendChild(boxNew);

      var c2 = el('div', 'pend-prev');
      c2.appendChild(el('span', 'pend-lbl', 'المعروض حاليًا'));
      var boxOld = el('div', 'ctr-logo-prev');
      if (it.current_url) {
        var imOld = document.createElement('img');
        imOld.src = it.current_url + (it.current_ver ? '?v=' + encodeURIComponent(it.current_ver) : '');
        imOld.alt = '';
        imOld.onerror = function () { boxOld.innerHTML = ''; boxOld.textContent = (it.center_name || '؟').trim().charAt(0); boxOld.classList.add('is-letter'); };
        boxOld.appendChild(imOld);
      } else {
        boxOld.textContent = (it.center_name || '؟').trim().charAt(0);
        boxOld.classList.add('is-letter');
      }
      c2.appendChild(boxOld);

      prevs.appendChild(c1);
      prevs.appendChild(c2);
      row.appendChild(prevs);

      var info = el('div', 'pend-info');
      info.appendChild(el('div', 'pend-name', it.center_name || 'مركز'));
      if (it.center_code) info.appendChild(el('div', 'meta', 'ID ' + it.center_code));
      info.appendChild(el('div', 'meta', 'اترفع: ' + fmt(it.created_at)));

      var acts = el('div', 'cn-add');
      var okBtn = el('button', 'cn-mini ok', 'موافقة');
      okBtn.type = 'button';
      var noBtn = el('button', 'cn-mini danger', 'رفض');
      noBtn.type = 'button';
      acts.appendChild(okBtn);
      acts.appendChild(noBtn);
      info.appendChild(acts);

      var m = el('span', 'cn-msg', '');
      info.appendChild(m);
      row.appendChild(info);
      pendBox.appendChild(row);

      okBtn.addEventListener('click', function () {
        if (!confirm('توافق على لوجو «' + (it.center_name || '') + '»؟ هيظهر على الموقع فورًا.')) return;
        okBtn.disabled = true;
        noBtn.disabled = true;
        m.textContent = 'جاري النشر...';
        m.style.color = '#6B6480';
        pendDecide(it, 'approve', '', m, okBtn, noBtn);
      });

      noBtn.addEventListener('click', function () {
        var why = prompt('سبب الرفض (اختياري — المركز هيشوفه):', '');
        if (why === null) return;
        okBtn.disabled = true;
        noBtn.disabled = true;
        m.textContent = 'جاري الرفض...';
        m.style.color = '#6B6480';
        pendDecide(it, 'reject', why, m, okBtn, noBtn);
      });
    });
  }

  (function logoCss() {
    if (document.getElementById('ctrLogoCss')) return;
    var st = document.createElement('style');
    st.id = 'ctrLogoCss';
    st.textContent = '.ctr-logo{display:flex;gap:12px;align-items:center;margin:12px 0 4px}' +
      '.ctr-logo-prev{width:76px;height:56px;border-radius:12px;background:#FBF9FF;border:1px dashed #E4DBF7;' +
      'display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto}' +
      '.ctr-logo-prev.is-letter{font-size:22px;font-weight:700;color:#4C1D95;background:#EDE7FB;border-style:solid}' +
      '.ctr-logo-prev img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block}' +
      '.ctr-logo-acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.pend-row{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;border-top:1px solid #F1ECFA;padding:14px 0}' +
      '.pend-row:first-of-type{border-top:0}' +
      '.pend-prevs{display:flex;gap:10px;flex:0 0 auto}' +
      '.pend-prev{display:flex;flex-direction:column;gap:4px;align-items:center}' +
      '.pend-lbl{font-size:10.5px;font-weight:700;color:#8A83A3}' +
      '.pend-info{flex:1 1 220px;min-width:0}' +
      '.pend-name{font-weight:700;color:#3B1578;font-size:15px;margin-bottom:2px}' +
      '.pend-row .cn-add{margin-top:8px}' +
      '.cn-mini.ok{border-color:#15803d;color:#15803d}';
    (document.head || document.documentElement).appendChild(st);
  })();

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
      if (/^[0-9]{2,}$/.test(term) && c.code && String(c.code).indexOf(term) === 0) return true;
      return [c.name, c.phone, c.city, c.governorate, c.address, c.code].some(function (f) {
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

      if (c.code) {
        var ccd = el('div', '', 'ID ' + c.code);
        ccd.style.cssText = 'color:#8A83A3;font-size:11.5px;font-weight:700;letter-spacing:.5px;margin:2px 0 2px';
        card.appendChild(ccd);
      }

      card.appendChild(el('div', 'meta',
        'التليفون: ' + (c.phone || '—') + ' • ' + ([c.governorate, c.city].filter(Boolean).join(' - ') || 'من غير منطقة')));
      if (c.address) card.appendChild(el('div', 'meta', 'العنوان: ' + c.address));
      if (acc && acc.email) card.appendChild(el('div', 'meta', 'إيميل الحساب: ' + acc.email));
      card.appendChild(el('div', 'meta', 'اتضاف: ' + fmt(c.created_at) + ' • فنيينه: ' + mine.length));

      // ---------- لوجو المركز ----------
      var logoBox = el('div', 'ctr-logo');
      var logoPrev = el('div', 'ctr-logo-prev');
      if (c.logo_url) {
        var limg = document.createElement('img');
        limg.src = c.logo_url + (c.logo_ver ? '?v=' + c.logo_ver : '');
        limg.alt = 'لوجو ' + (c.name || 'المركز');
        limg.onerror = function () {
          logoPrev.innerHTML = '';
          logoPrev.textContent = (c.name || '؟').trim().charAt(0);
          logoPrev.classList.add('is-letter');
        };
        logoPrev.appendChild(limg);
      } else {
        logoPrev.textContent = (c.name || '؟').trim().charAt(0);
        logoPrev.classList.add('is-letter');
      }
      logoBox.appendChild(logoPrev);

      var logoRight = el('div', 'ctr-logo-acts');
      var pick = document.createElement('input');
      pick.type = 'file';
      pick.accept = 'image/png,image/svg+xml,image/webp,image/*';
      pick.style.display = 'none';
      pick.id = 'ctrLogo_' + c.id;

      var upBtn = el('button', 'cn-mini', c.logo_url ? 'غيّر اللوجو' : 'ارفع لوجو');
      upBtn.type = 'button';
      upBtn.addEventListener('click', function () { pick.click(); });

      var lmsg = el('span', 'cn-msg', '');

      pick.addEventListener('change', async function () {
        var file = pick.files && pick.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { lmsg.textContent = 'اللوجو كبير — خليه أقل من 2 ميجا.'; lmsg.style.color = '#ef4444'; return; }
        upBtn.disabled = true;
        lmsg.textContent = 'جاري الرفع...';
        lmsg.style.color = '#6B6480';
        try {
          var ext = (String(file.name || '').split('.').pop() || 'png').toLowerCase();
          if (['png', 'svg', 'webp', 'jpg', 'jpeg'].indexOf(ext) === -1) ext = 'png';
          var path = 'centers/' + c.id + '.' + ext;
          var up = await supabaseClient.storage.from(CENTER_BUCKET).upload(path, file, {
            upsert: true,
            contentType: file.type || 'image/png',
            cacheControl: '300'
          });
          if (up.error) throw up.error;
          var pub = supabaseClient.storage.from(CENTER_BUCKET).getPublicUrl(path);
          var url = (pub && pub.data ? pub.data.publicUrl : '') || '';
          var r = await supabaseClient.from('centers').update({
            logo_url: url,
            logo_ver: String(Date.now())
          }).eq('id', c.id);
          if (r.error) throw r.error;
          lmsg.textContent = 'تم ✓';
          lmsg.style.color = '#16a34a';
          load();
        } catch (e) {
          upBtn.disabled = false;
          var m = (e && e.message) ? e.message : String(e);
          var low = m.toLowerCase();
          if (low.indexOf('row-level security') !== -1 || low.indexOf('permission') !== -1 || low.indexOf('bucket') !== -1) {
            m = 'مش مسموح — شغّل ملف الصلاحيات centers-logo-sql في سوبابيز.';
          }
          lmsg.textContent = 'مش اتحفظ: ' + m;
          lmsg.style.color = '#ef4444';
        }
      });

      var delBtn = el('button', 'cn-mini danger', 'امسح اللوجو');
      delBtn.type = 'button';
      delBtn.style.display = c.logo_url ? 'inline-block' : 'none';
      delBtn.addEventListener('click', async function () {
        if (!confirm('تمسح لوجو المركز ده؟')) return;
        delBtn.disabled = true;
        var r = await supabaseClient.from('centers').update({ logo_url: null, logo_ver: null }).eq('id', c.id);
        delBtn.disabled = false;
        if (r.error) { lmsg.textContent = 'مش اتمسح: ' + r.error.message; lmsg.style.color = '#ef4444'; return; }
        load();
      });

      logoRight.appendChild(upBtn);
      logoRight.appendChild(delBtn);
      logoRight.appendChild(pick);
      logoRight.appendChild(lmsg);
      logoBox.appendChild(logoRight);
      card.appendChild(logoBox);

      // ---------- اللينكات ----------
      var links = el('div', 'ctr-links');
      links.appendChild(linkBox('لينك تسجيل المركز (يتبعت لصاحب المركز)',
        baseUrl() + 'center-signup.html?c=' + (c.invite_code || '')));
      links.appendChild(linkBox('لينك تسجيل الفنيين بتوعه (يتبعت للفنيين)',
        baseUrl() + 'signup.html?center=' + (c.tech_code || '')));
      links.appendChild(linkBox('لينك دخول المراكز (صفحة دخول المركز)',
        baseUrl() + 'center-login.html'));
      links.appendChild(linkBox('لينك البروفايل العام للمركز (اللي العملاء بيشوفوه)',
        baseUrl() + 'center-profile.html?id=' + (c.id || '')));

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
    loadPending();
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
