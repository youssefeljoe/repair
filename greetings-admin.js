/* ============================================================
   REPAIR — لوحة التحيات والإشعار اليومي (تاب «التحيات» في لوحة التحكم)
   الملف ده لوحده فيه كل حاجة: الشكل + الشغل.
   بيحتاج الملف repair-push-sql.txt يكون اتشغّل في سوبابيز الأول.
   ============================================================ */
(function () {
  'use strict';

  var WRAP = document.getElementById('greetWrap');
  if (!WRAP) return;

  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var SAMPLE = 'أحمد';
  var PRESETS = [
    { k: 'ramadan',  t: 'رمضان',        m: 'رمضان كريم يا {name} 🌙 كل سنة وانت طيب' },
    { k: 'eid_fitr', t: 'عيد الفطر',    m: 'كل سنة وانت طيب يا {name} 🎉 عيد فطر سعيد' },
    { k: 'eid_adha', t: 'عيد الأضحى',   m: 'كل سنة وانت طيب يا {name} 🐏 عيد أضحى مبارك' },
    { k: 'mawlid',   t: 'المولد النبوي', m: 'كل سنة وانت طيب يا {name} 🌙 المولد النبوي' }
  ];
  var state = { settings: null, occasions: [], editing: null };

  /* ---------------- أدوات ---------------- */
  function sb() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }
  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function el(id) { return document.getElementById(id); }
  function say(id, text, bad) {
    var n = el(id);
    if (!n) return;
    n.textContent = text || '';
    n.style.color = bad ? '#B42318' : '#1B7F4B';
    if (!text) return;
    setTimeout(function () { if (n.textContent === text) n.textContent = ''; }, 6000);
  }
  function presetOptions() {
    var out = '<option value="">اختار المناسبة…</option>';
    for (var i = 0; i < PRESETS.length; i++) {
      out += '<option value="' + PRESETS[i].k + '">' + PRESETS[i].t + '</option>';
    }
    out += '<option value="other">مناسبة تانية</option>';
    return out;
  }
  function presetByKey(k) {
    for (var i = 0; i < PRESETS.length; i++) { if (PRESETS[i].k === k) return PRESETS[i]; }
    return null;
  }
  function presetByTitle(t) {
    var v = String(t || '').trim();
    for (var i = 0; i < PRESETS.length; i++) { if (PRESETS[i].t === v) return PRESETS[i]; }
    return null;
  }
  function hourLabel(h) {
    var n = parseInt(h, 10);
    var suffix = n < 12 ? 'ص' : 'م';
    var hh = n % 12; if (hh === 0) hh = 12;
    return (hh < 10 ? '0' + hh : hh) + ':00 ' + suffix;
  }
  function hourOptions(sel) {
    var out = '';
    for (var h = 0; h < 24; h++) {
      out += '<option value="' + h + '"' + (h === sel ? ' selected' : '') + '>' + hourLabel(h) + '</option>';
    }
    return out;
  }
  function todayISO() {
    var d = new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }
  function dateLabel(iso) {
    if (!iso) return '—';
    var p = String(iso).split('-');
    if (p.length !== 3) return iso;
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  /* ---------------- الشكل ---------------- */
  function css() {
    if (el('gtCss')) return;
    var s = document.createElement('style');
    s.id = 'gtCss';
    s.textContent = [
      '#greetWrap .gt-row{display:flex;align-items:center;gap:10px;margin:4px 0 6px;font-size:14px;font-weight:700;color:#2E115E;}',
      '#greetWrap .gt-row input{width:18px;height:18px;accent-color:#3F1676;}',
      '#greetWrap .gt-days{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px;}',
      '#greetWrap .gt-day{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border:1px solid #E4DBF7;border-radius:10px;background:#fff;font-size:13px;font-weight:700;color:#4C1D95;cursor:pointer;}',
      '#greetWrap .gt-day input{width:16px;height:16px;accent-color:#3F1676;}',
      '#greetWrap .gt-phone{max-width:360px;margin:14px 0 4px;border-radius:16px;background:#F4F1FA;border:1px solid #E4DBF7;padding:12px;}',
      '#greetWrap .gt-ph-top{display:flex;align-items:center;gap:8px;font-size:12px;color:#6B6480;margin-bottom:8px;}',
      '#greetWrap .gt-ph-top img{width:20px;height:20px;border-radius:5px;}',
      '#greetWrap .gt-ph-top b{color:#2E115E;font-size:12.5px;}',
      '#greetWrap .gt-ph-top span{margin-inline-start:auto;font-size:11px;}',
      '#greetWrap .gt-ph-card{background:#fff;border-radius:12px;padding:11px 13px;box-shadow:0 2px 10px rgba(76,29,149,.08);}',
      '#greetWrap .gt-ph-card b{display:block;color:#2E115E;font-size:13.5px;margin-bottom:3px;}',
      '#greetWrap .gt-ph-card span{color:#4A4460;font-size:13.5px;line-height:1.7;}',
      '#greetWrap .gt-occ{border:1px solid #E4DBF7;border-radius:12px;padding:12px 14px;margin-bottom:10px;background:#fff;}',
      '#greetWrap .gt-occ-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
      '#greetWrap .gt-occ-h b{color:#2E115E;font-size:14.5px;}',
      '#greetWrap .gt-occ-h em{font-style:normal;font-size:12px;color:#6B6480;background:#F4F1FA;border-radius:8px;padding:3px 8px;}',
      '#greetWrap .gt-occ p{margin:6px 0 0;font-size:13px;color:#4A4460;line-height:1.8;}',
      '#greetWrap .gt-occ-act{margin-inline-start:auto;display:flex;gap:8px;}',
      '#greetWrap .gt-mini{border:1px solid #E4DBF7;background:#fff;color:#4C1D95;border-radius:9px;padding:6px 11px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer;}',
      '#greetWrap .gt-mini.no{color:#B42318;border-color:#F4C7C3;}',
      '#greetWrap .gt-off{opacity:.55;}',
      '#greetWrap .gt-form{border:1px dashed #D9CEF2;border-radius:12px;padding:14px;margin-top:6px;background:#FCFBFF;}',
      '#greetWrap .gt-form h4{margin:0 0 6px;color:#2E115E;font-size:14.5px;}',
      '#greetWrap .gt-two{display:flex;gap:12px;flex-wrap:wrap;}',
      '#greetWrap .gt-two > div{flex:1 1 190px;}',
      '#greetWrap .gt-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;}',
      '#greetWrap .gt-btns .cn-save{margin-top:0;}',
      '#greetWrap .msg{margin-top:10px;font-size:13px;min-height:18px;}',
      '#greetWrap input[type=date]{width:100%;padding:11px 13px;border:1px solid #d8e0ee;border-radius:10px;font-family:inherit;font-size:14px;background:#fff;color:#17243b;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function markup() {
    return '' +
      '<h2 class="adm-h">التحيات والإشعار اليومي</h2>' +
      '<p class="adm-sub">إشعار واحد للفنيين لما يكون في طلب في تخصصهم ومحافظتهم، وتحية صباح وتهاني مناسبات للناس كلها. كل حاجة بتظهر هنا معاينة بالشكل اللي هيشوفوه قبل ما تتبعت.</p>' +

      /* --- إشعار الطلبات --- */
      '<div class="cn-box">' +
        '<h3>إشعار «طلب قريب منك» للفنيين</h3>' +
        '<p class="cn-hint">بيتبعت للفني مرة واحدة في اليوم، وبس لو في طلب مفتوح في تخصصه ومحافظته. الطلب الواحد مش بيتبعتله مرتين، والفني مش بياخد أكتر من إشعار واحد في اليوم. {name} بيتحوّل لاسم الفني الأول، ولو مالوش اسم الجملة بتتبعت من غيره.</p>' +
        '<label class="gt-row"><input type="checkbox" id="gtTechOn"> الإشعار شغّال</label>' +
        '<label for="gtTechHour">وقت الإرسال (بتوقيت القاهرة)</label>' +
        '<select id="gtTechHour" class="nt-sel">' + hourOptions(9) + '</select>' +
        '<label for="gtTechText">نص الإشعار</label>' +
        '<input type="text" id="gtTechText" maxlength="140" value={name}، في شغل جديد قريب منك في تخصصك 👌 افتح ساحة الطلبات وشوف">' +
        '<div class="gt-phone" id="gtTechPrev"></div>' +
        '<button type="button" class="cn-save" id="gtTechSave">حفظ</button>' +
        '<div class="msg" id="gtTechMsg"></div>' +
      '</div>' +

      /* --- تحية الصباح --- */
      '<div class="cn-box">' +
        '<h3>تحية الصباح</h3>' +
        '<p class="cn-hint">بتوصل للناس باسمهم الأول. اختار الأيام اللي تحب تتبعت فيها، ومحدش بياخد تحيتين في نفس اليوم.</p>' +
        '<label class="gt-row"><input type="checkbox" id="gtGreetOn"> التحية شغّالة</label>' +
        '<label for="gtMyName">اسمك إنت في التحية</label>' +
        '<input type="text" id="gtMyName" maxlength="40" placeholder="مثال: يوسف">' +
        '<p class="cn-hint" style="margin:6px 0 0">لو سيبته فاضي، بناخد أول كلمة من اسم حسابك. الحساب اللي اسمه REPAIR (أو اسم الموقع) مش بيتسمّى، فالتحية تتبعت من غيره: «صباح الخير».</p>' +
        '<div class="gt-btns"><button type="button" class="gt-mini" id="gtMyNameSave">حفظ الاسم</button></div>' +
        '<div class="msg" id="gtMyNameMsg"></div>' +
        '<label>أيام الأسبوع</label>' +
        '<div class="gt-days" id="gtDays"></div>' +
        '<label for="gtGreetHour">وقت الإرسال (بتوقيت القاهرة)</label>' +
        '<select id="gtGreetHour" class="nt-sel">' + hourOptions(8) + '</select>' +
        '<label for="gtGreetText">نص التحية — {name} بيتحوّل لاسم الشخص</label>' +
        '<input type="text" id="gtGreetText" maxlength="140" value="صباح الخير يا {name}">' +
        '<div class="gt-phone" id="gtGreetPrev"></div>' +
        '<button type="button" class="cn-save" id="gtGreetSave">حفظ</button>' +
        '<div class="msg" id="gtGreetMsg"></div>' +
      '</div>' +

      /* --- المناسبات --- */
      '<div class="cn-box">' +
        '<h3>تحيات المناسبات</h3>' +
        '<p class="cn-hint">اختار المناسبة من اللستة، حدّد اليوم، والنص جاهز — وتقدر تعدّله. كل مناسبة ليها يوم واحد، بتتبعت مرة واحدة في اليوم ده لكل الناس. {name} بيتحوّل لاسم الشخص.</p>' +
        '<div id="gtOccList"></div>' +
        '<div class="gt-form">' +
          '<h4 id="gtOccFormTitle">إضافة مناسبة</h4>' +
          '<div class="gt-two">' +
            '<div><label for="gtOccPreset">المناسبة</label><select id="gtOccPreset" class="nt-sel">' + presetOptions() + '</select></div>' +
            '<div><label for="gtOccDate">يوم الإرسال</label><input type="date" id="gtOccDate"></div>' +
          '</div>' +
          '<div id="gtOccTitleWrap" style="display:none">' +
            '<label for="gtOccTitle">اسم المناسبة</label>' +
            '<input type="text" id="gtOccTitle" maxlength="60" placeholder="اكتب اسم المناسبة">' +
          '</div>' +
          '<label for="gtOccMsg">نص التهنئة</label>' +
          '<input type="text" id="gtOccMsg" maxlength="140" placeholder="رمضان كريم يا {name}">' +
          '<div class="gt-phone" id="gtOccPrev"></div>' +
          '<label class="gt-row"><input type="checkbox" id="gtOccOn" checked> شغّالة</label>' +
          '<div class="gt-btns">' +
            '<button type="button" class="cn-save" id="gtOccSave">إضافة</button>' +
            '<button type="button" class="gt-mini" id="gtOccCancel" style="display:none">إلغاء التعديل</button>' +
          '</div>' +
          '<div class="msg" id="gtOccMsg2"></div>' +
        '</div>' +
      '</div>' +

      /* --- تجربة --- */
      '<div class="cn-box">' +
        '<h3>جرّب قبل الإرسال</h3>' +
        '<p class="cn-hint">الزرار بيبعتلك إنت بس إشعار حقيقي على تليفونك، بنفس النص اللي الناس هتشوفه. لو الإشعارات مش مفعّلة على تليفونك، هتلاقي زرار «فعّل الإشعارات» فوق.</p>' +
        '<div class="gt-btns">' +
          '<button type="button" class="cn-save" id="gtTestMorning">جرّب تحية الصباح</button>' +
          '<button type="button" class="cn-save" id="gtTestOcc">جرّب تحية مناسبة</button>' +
          '<button type="button" class="cn-save" id="gtTestReq">جرّب إشعار طلب</button>' +
        '</div>' +
        '<div class="msg" id="gtTestMsg"></div>' +
      '</div>';
  }

  function previewHTML(title, body) {
    return '<div class="gt-ph-top"><img src="icon-192.png" alt=""><b>REPAIR</b><span>دلوقتي</span></div>' +
      '<div class="gt-ph-card"><span>' + esc(body || '') + '</span></div>';
  }

  function paintPreview() {
    var t = el('gtTechPrev');
    if (t) {
      var techTxt = String(el('gtTechText').value || '').split('{name}').join(SAMPLE);
      t.innerHTML = previewHTML('REPAIR', techTxt || '{name}، في شغل جديد قريب منك في تخصصك 👌 افتح ساحة الطلبات وشوف');
    }

    var g = el('gtGreetPrev');
    if (g) {
      var txt = String(el('gtGreetText').value || '').split('{name}').join(SAMPLE);
      g.innerHTML = previewHTML('REPAIR', txt);
    }
  }

  function paintOccPreview() {
    var box = el('gtOccPrev');
    if (!box) return;
    var txt = String(el('gtOccMsg').value || '').split('{name}').join(SAMPLE);
    box.innerHTML = previewHTML('REPAIR', txt);
  }

  function paintDays(selected) {
    var box = el('gtDays');
    if (!box) return;
    box.innerHTML = '';
    for (var d = 0; d < 7; d++) {
      var lab = document.createElement('label');
      lab.className = 'gt-day';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = String(d);
      cb.setAttribute('data-dow', String(d));
      cb.checked = (selected || []).indexOf(d) !== -1;
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(DAYS[d]));
      box.appendChild(lab);
    }
  }

  function paintOccasions() {
    var box = el('gtOccList');
    if (!box) return;
    if (!state.occasions.length) {
      box.innerHTML = '<p class="cn-hint">لسه مفيش مناسبات. ضيف واحدة من تحت.</p>';
      return;
    }
    box.innerHTML = '';
    state.occasions.forEach(function (o) {
      var row = document.createElement('div');
      row.className = 'gt-occ' + (o.enabled === false ? ' gt-off' : '');
      var head = document.createElement('div');
      head.className = 'gt-occ-h';
      var b = document.createElement('b');
      b.textContent = o.title || 'مناسبة';
      var em = document.createElement('em');
      em.textContent = dateLabel(o.on_date) + (o.enabled === false ? ' · مقفولة' : '');
      var acts = document.createElement('div');
      acts.className = 'gt-occ-act';

      var ed = document.createElement('button');
      ed.type = 'button'; ed.className = 'gt-mini'; ed.textContent = 'تعديل';
      ed.addEventListener('click', function () { startEdit(o); });

      var del = document.createElement('button');
      del.type = 'button'; del.className = 'gt-mini no'; del.textContent = 'مسح';
      del.addEventListener('click', function () { removeOccasion(o); });

      acts.appendChild(ed); acts.appendChild(del);
      head.appendChild(b); head.appendChild(em); head.appendChild(acts);

      var p = document.createElement('p');
      p.textContent = String(o.message || '').split('{name}').join(SAMPLE);

      row.appendChild(head); row.appendChild(p);
      box.appendChild(row);
    });
  }

  /* ---------------- التحميل ---------------- */
  function apply(data) {
    if (!data) return;
    var s = data.settings || {};
    state.settings = s;
    state.occasions = data.occasions || [];
    if (data.sample_name) SAMPLE = data.sample_name;

    el('gtTechOn').checked = s.tech_enabled !== false;
    el('gtTechHour').value = String(s.tech_hour == null ? 9 : s.tech_hour);
    el('gtTechText').value = s.tech_text || '{name}، في شغل جديد قريب منك في تخصصك 👌 افتح ساحة الطلبات وشوف';

    el('gtMyName').value = data.my_name || '';
    if (data.my_profile_name) {
      el('gtMyName').placeholder = 'من البروفايل: ' + data.my_profile_name;
    }
    SAMPLE = data.my_name || data.my_profile_name || data.sample_name || SAMPLE;

    el('gtGreetOn').checked = s.greet_enabled !== false;
    el('gtGreetHour').value = String(s.greet_hour == null ? 8 : s.greet_hour);
    el('gtGreetText').value = s.greet_text || 'صباح الخير يا {name}';
    paintDays(s.greet_days || []);

    paintPreview();
    paintOccasions();
  }

  function fetchSettings(tries) {
    var c = sb();
    if (!c) return;
    c.rpc('greet_admin_get').then(function (r) {
      if (r && r.error) {
        /* لسه الجلسة ما وصلتش؟ بنستنى شوية ونجرب تاني */
        if (tries > 0 && /not allowed|JWT|session/i.test(r.error.message || '')) {
          setTimeout(function () { fetchSettings(tries - 1); }, 1200);
          return;
        }
        if (/not allowed/i.test(r.error.message || '')) return; /* مش المالك — مفيش حاجة نعملها */
        var m = String(r.error.message || '');
        if (/could not find the function|does not exist|schema cache/i.test(m)) {
          say('gtTechMsg', 'لسه ملف repair-push-sql.txt ما اتشغّلش في سوبابيز. شغّله من SQL Editor وبعدين نزّل الصفحة تاني.', true);
          return;
        }
        say('gtTechMsg', 'مش قادر أقرأ الإعدادات: ' + m, true);
        return;
      }
      apply(r.data);
    }).catch(function () {
      say('gtTechMsg', 'حصل خطأ في التحميل.', true);
    });
  }

  function load() {
    var c = sb();
    if (!c) { say('gtTechMsg', 'مش قادر أوصل لسوبابيز — نزّل الصفحة تاني.', true); return; }
    /* بنستنى استرجاع الجلسة الأول عشان الطلب يروح باسم صاحب الحساب */
    if (c.auth && c.auth.getSession) {
      c.auth.getSession().then(function (r) {
        var s = r && r.data ? r.data.session : null;
        if (!s) { setTimeout(function () { fetchSettings(1); }, 1500); return; }
        fetchSettings(1);
      }).catch(function () { fetchSettings(1); });
      return;
    }
    fetchSettings(1);
  }

  function save(payload, msgId, done) {
    var c = sb();
    if (!c) return;
    c.rpc('greet_admin_save', { p: payload }).then(function (r) {
      if (r && r.error) { say(msgId, 'مش اتحفظ: ' + r.error.message, true); return; }
      apply(r.data);
      say(msgId, 'اتحفظ');
      if (done) done();
    }).catch(function () { say(msgId, 'مش اتحفظ — جرّب تاني.', true); });
  }

  /* ---------------- المناسبات ---------------- */
  function onPresetChange() {
    var k = el('gtOccPreset').value;
    var p = presetByKey(k);
    if (k === 'other') {
      el('gtOccTitleWrap').style.display = '';
      el('gtOccTitle').value = '';
      el('gtOccMsg').value = '';
    } else if (p) {
      el('gtOccTitleWrap').style.display = 'none';
      el('gtOccTitle').value = p.t;
      el('gtOccMsg').value = p.m;
    } else {
      el('gtOccTitleWrap').style.display = 'none';
      el('gtOccTitle').value = '';
      el('gtOccMsg').value = '';
    }
    paintOccPreview();
  }

  function startEdit(o) {
    state.editing = o.id;
    el('gtOccFormTitle').textContent = 'تعديل مناسبة';
    var pp = presetByTitle(o.title);
    el('gtOccPreset').value = pp ? pp.k : 'other';
    el('gtOccTitleWrap').style.display = pp ? 'none' : '';
    el('gtOccTitle').value = o.title || '';
    el('gtOccMsg').value = o.message || '';
    paintOccPreview();
    el('gtOccDate').value = o.on_date || '';
    el('gtOccOn').checked = o.enabled !== false;
    el('gtOccSave').textContent = 'حفظ التعديل';
    el('gtOccCancel').style.display = '';
    el('gtOccDate').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function resetOccForm() {
    state.editing = null;
    el('gtOccFormTitle').textContent = 'إضافة مناسبة';
    el('gtOccPreset').value = '';
    el('gtOccTitleWrap').style.display = 'none';
    el('gtOccTitle').value = '';
    el('gtOccMsg').value = '';
    el('gtOccDate').value = '';
    el('gtOccOn').checked = true;
    el('gtOccSave').textContent = 'إضافة';
    el('gtOccCancel').style.display = 'none';
    paintOccPreview();
  }

  function saveOccasion() {
    var c = sb();
    if (!c) return;
    var pk = el('gtOccPreset').value;
    var pp = presetByKey(pk);

    var payload = {
      title: pp ? pp.t : el('gtOccTitle').value.trim(),
      message: el('gtOccMsg').value.trim(),
      on_date: el('gtOccDate').value,
      enabled: el('gtOccOn').checked
    };
    if (state.editing) payload.id = state.editing;

    if (!pk) { say('gtOccMsg2', 'اختار المناسبة الأول.', true); return; }
    if (!payload.title) { say('gtOccMsg2', 'اكتب اسم المناسبة.', true); return; }
    if (!payload.message) { say('gtOccMsg2', 'اكتب نص التهنئة.', true); return; }
    if (!payload.on_date) { say('gtOccMsg2', 'اختار يوم الإرسال.', true); return; }

    c.rpc('greet_occasion_save', { p: payload }).then(function (r) {
      if (r && r.error) { say('gtOccMsg2', 'مش اتحفظ: ' + r.error.message, true); return; }
      apply(r.data);
      resetOccForm();
      say('gtOccMsg2', 'اتحفظ');
    }).catch(function () { say('gtOccMsg2', 'مش اتحفظ — جرّب تاني.', true); });
  }

  function removeOccasion(o) {
    if (!window.confirm('تمسح مناسبة «' + (o.title || '') + '»؟')) return;
    var c = sb();
    if (!c) return;
    c.rpc('greet_occasion_delete', { p_id: o.id }).then(function (r) {
      if (r && r.error) { say('gtOccMsg2', 'مش اتمسحت: ' + r.error.message, true); return; }
      apply(r.data);
      say('gtOccMsg2', 'اتمسحت');
    }).catch(function () { say('gtOccMsg2', 'مش اتمسحت — جرّب تاني.', true); });
  }

  /* ---------------- التجربة ---------------- */
  function testSend(kind, btn) {
    var c = sb();
    if (!c) return;
    if (btn) btn.disabled = true;
    c.rpc('greet_send_test', { p_kind: kind }).then(function (r) {
      if (btn) btn.disabled = false;
      if (r && r.error) { say('gtTestMsg', 'مش اتبعت: ' + r.error.message, true); return; }
      say('gtTestMsg', 'اتبعت على حسابك: «' + ((r.data && r.data.body) || '') + '»');
    }).catch(function () {
      if (btn) btn.disabled = false;
      say('gtTestMsg', 'مش اتبعت — جرّب تاني.', true);
    });
  }

  /* ---------------- التشغيل ---------------- */
  function boot() {
    css();
    WRAP.innerHTML = markup();

    el('gtTechText').addEventListener('input', paintPreview);
    el('gtGreetText').addEventListener('input', paintPreview);

    el('gtTechSave').addEventListener('click', function () {
      save({
        tech_enabled: el('gtTechOn').checked,
        tech_hour: parseInt(el('gtTechHour').value, 10),
        tech_text: el('gtTechText').value.trim() || '{name}، في شغل جديد قريب منك في تخصصك 👌 افتح ساحة الطلبات وشوف'
      }, 'gtTechMsg');
    });

    el('gtGreetSave').addEventListener('click', function () {
      var days = [];
      Array.prototype.forEach.call(document.querySelectorAll('#gtDays input[type=checkbox]'), function (cb) {
        if (cb.checked) days.push(parseInt(cb.value, 10));
      });
      if (!days.length) { say('gtGreetMsg', 'اختار يوم واحد على الأقل.', true); return; }
      save({
        greet_enabled: el('gtGreetOn').checked,
        greet_hour: parseInt(el('gtGreetHour').value, 10),
        greet_days: days,
        greet_text: el('gtGreetText').value.trim() || 'صباح الخير يا {name}'
      }, 'gtGreetMsg');
    });

    el('gtMyNameSave').addEventListener('click', function () {
      var c = sb();
      if (!c) return;
      c.rpc('greet_name_set', { p_name: el('gtMyName').value.trim() }).then(function (r) {
        if (r && r.error) { say('gtMyNameMsg', 'مش اتحفظ: ' + r.error.message, true); return; }
        apply(r.data);
        say('gtMyNameMsg', 'اتحفظ');
      }).catch(function () { say('gtMyNameMsg', 'مش اتحفظ — جرّب تاني.', true); });
    });

    el('gtOccPreset').addEventListener('change', onPresetChange);
    el('gtOccMsg').addEventListener('input', paintOccPreview);

    el('gtOccSave').addEventListener('click', saveOccasion);
    el('gtOccCancel').addEventListener('click', resetOccForm);

    el('gtTestMorning').addEventListener('click', function () { testSend('morning', this); });
    el('gtTestOcc').addEventListener('click', function () { testSend('occasion', this); });
    el('gtTestReq').addEventListener('click', function () { testSend('request', this); });

    paintPreview();
    paintOccPreview();
    if (el('gtOccDate') && !el('gtOccDate').value) el('gtOccDate').value = todayISO();
    load();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
