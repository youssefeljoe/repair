/* ============================================================
   REPAIR — تاب «المشاكل» في لوحة التحكم
   بيعرض: إعدادات سؤال المشاكل + المشاكل اللي المستخدمين قالوها.
   محتاج: site-prompt-sql.txt يكون اتشغّل في سوبابيز،
   وجدول site_issues يكون موجود (المساعد هو اللي بيعمله).
   ============================================================ */
(function () {
  'use strict';

  var WRAP = document.getElementById('issWrap');
  if (!WRAP) return;

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var ROLES = [
    { k: '', t: 'الكل' },
    { k: 'customer', t: 'عميل' },
    { k: 'technician', t: 'فني' },
    { k: 'center', t: 'مركز' }
  ];
  var DAYS = [
    { v: 1, t: 'كل يوم' },
    { v: 3, t: 'كل 3 أيام' },
    { v: 7, t: 'كل أسبوع' },
    { v: 14, t: 'كل أسبوعين' },
    { v: 30, t: 'كل شهر' }
  ];

  var state = { role: '', rows: [], settings: null, loaded: false };

  function sb() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }
  function el(id) { return document.getElementById(id); }
  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function say(id, text, bad) {
    var n = el(id);
    if (!n) return;
    n.textContent = text || '';
    n.style.color = bad ? '#B42318' : '#1B7F4B';
    if (!text) return;
    setTimeout(function () { if (n.textContent === text) n.textContent = ''; }, 6000);
  }
  function roleLabel(k) {
    if (k === 'customer') return 'عميل';
    if (k === 'technician') return 'فني';
    if (k === 'center') return 'مركز';
    return '';
  }
  function whenLabel(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    var hh = d.getHours(), mm = d.getMinutes();
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + (hh < 10 ? '0' + hh : hh) + ':' + (mm < 10 ? '0' + mm : mm);
  }

  function css() {
    if (el('issCss')) return;
    var s = document.createElement('style');
    s.id = 'issCss';
    s.textContent = [
      '#issWrap .iss-filters{display:flex;gap:8px;flex-wrap:wrap;margin:2px 0 16px;}',
      '#issWrap .iss-chip{border:1px solid #E4DBF7;background:#fff;color:#3F1676;border-radius:10px;padding:8px 15px;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;}',
      '#issWrap .iss-chip.on{background:#3F1676;border-color:#3F1676;color:#fff;}',
      '#issWrap .iss-row{position:relative;background:#fff;border:1px solid #EFEAF9;border-radius:13px;padding:13px 15px;margin-bottom:10px;}',
      '#issWrap .iss-row.new{border-color:#E4DBF7;background:#FCFBFF;}',
      '#issWrap .iss-row.new .iss-txt{padding-inline-start:14px;}',
      '#issWrap .iss-row.new .iss-txt::before{content:"";position:absolute;top:19px;inset-inline-start:14px;width:7px;height:7px;border-radius:50%;background:#F59E0B;}',
      '#issWrap .iss-txt{font-size:13.5px;line-height:1.9;color:#2B1B4D;}',
      '#issWrap .iss-foot{display:flex;align-items:center;gap:10px;margin-top:9px;}',
      '#issWrap .iss-meta{flex:1;min-width:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11.5px;color:#8A82A0;}',
      '#issWrap .iss-role{background:#F4F1FA;color:#4C1D95;border-radius:7px;padding:2px 8px;font-weight:800;}',
      '#issWrap .iss-role.customer{background:#EAF6EF;color:#1B7F4B;}',
      '#issWrap .iss-role.technician{background:#FDF1E4;color:#B26A16;}',
      '#issWrap .iss-role.center{background:#EAF0FB;color:#2B5FA8;}',
      '#issWrap .iss-rep{background:#FFF4E5;color:#B26A16;border-radius:7px;padding:2px 8px;font-weight:800;}',
      '#issWrap .iss-seen{flex:0 0 auto;border:0;background:#3F1676;color:#fff;border-radius:9px;padding:7px 13px;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;}',
      '#issWrap .iss-seen.done{background:transparent;color:#B6AFC8;cursor:default;font-weight:700;padding:7px 4px;}',
      '#issWrap .iss-sw{display:flex;align-items:center;gap:10px;margin:2px 0 4px;font-size:14px;font-weight:700;color:#2E115E;}',
      '#issWrap .iss-sw input{width:18px;height:18px;accent-color:#3F1676;}',
      '#issWrap .iss-empty{padding:16px;color:#6B6480;font-size:13px;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function markup() {
    var dayOpts = DAYS.map(function (d) {
      return '<option value="' + d.v + '">' + d.t + '</option>';
    }).join('');

    return '' +
      '<h2 class="adm-h">المشاكل</h2>' +
      '<p class="adm-sub">اللي المستخدمين قالوه عن التطبيق — مش أعطال أجهزة.</p>' +

      '<div class="cn-box">' +
        '<h3>اسأل المستخدمين عن مشاكل</h3>' +
        '<p class="cn-hint">سؤال صغير بيظهر للمستخدم جوه التطبيق من وقت للتاني. لو محدش رد، مفيش حاجة بتحصل ومش بيرجع على طول.</p>' +
        '<label class="iss-sw"><input type="checkbox" id="issOn"> السؤال شغّال</label>' +
        '<label for="issEvery">كل قد إيه يظهر</label>' +
        '<select id="issEvery" class="nt-sel">' + dayOpts + '</select>' +
        '<label for="issText">نص السؤال</label>' +
        '<input type="text" id="issText" maxlength="120" value="واجهتك أي مشكلة في التطبيق؟">' +
        '<button type="button" class="cn-save" id="issSave">حفظ</button>' +
        '<div class="msg" id="issMsg"></div>' +
      '</div>' +

      '<div class="cn-box">' +
        '<h3>المشاكل اللي اتقالت</h3>' +
        '<p class="cn-hint">الأحدث الأول. المشكلة اللي اتقالت أكتر من مرة بتظهر مرة واحدة ومكتوب جنبها عدد المرات.</p>' +
        '<div class="iss-filters" id="issFilters"></div>' +
        '<div id="issList"><div class="iss-empty">بيحمّل…</div></div>' +
      '</div>';
  }

  function paintFilters() {
    var box = el('issFilters');
    if (!box) return;
    box.innerHTML = '';
    ROLES.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'iss-chip' + (state.role === r.k ? ' on' : '');
      b.textContent = r.t;
      b.addEventListener('click', function () {
        state.role = r.k;
        paintFilters();
        loadRows();
      });
      box.appendChild(b);
    });
  }

  function paintRows() {
    var box = el('issList');
    if (!box) return;
    if (!state.rows.length) {
      box.innerHTML = '<div class="iss-empty">مفيش مشاكل متسجلة' + (state.role ? ' من النوع ده' : '') + '.</div>';
      return;
    }
    box.innerHTML = '';
    state.rows.forEach(function (x) {
      var seen = x.seen === true;
      var row = document.createElement('div');
      row.className = 'iss-row' + (seen ? '' : ' new');

      var txt = document.createElement('div');
      txt.className = 'iss-txt';
      txt.textContent = x.message || '';

      var foot = document.createElement('div');
      foot.className = 'iss-foot';

      var meta = document.createElement('div');
      meta.className = 'iss-meta';

      var rl = roleLabel(x.user_role);
      if (rl) {
        var chip = document.createElement('span');
        chip.className = 'iss-role ' + (x.user_role || '');
        chip.textContent = rl;
        meta.appendChild(chip);
      }

      if (x.repeats && Number(x.repeats) > 1) {
        var rep = document.createElement('span');
        rep.className = 'iss-rep';
        rep.textContent = 'اتقالت ' + (Number(x.repeats) === 2 ? 'مرتين' : Number(x.repeats) + ' مرات');
        meta.appendChild(rep);
      }

      var bits = [];
      if (x.page) bits.push(String(x.page));
      var w = whenLabel(x.last_seen || x.created_at);
      if (w) bits.push('آخر مرة ' + w);
      if (bits.length) {
        var sp = document.createElement('span');
        sp.textContent = bits.join(' · ');
        meta.appendChild(sp);
      }

      foot.appendChild(meta);

      if (seen) {
        var done = document.createElement('span');
        done.className = 'iss-seen done';
        done.textContent = '✓ اتشافت';
        foot.appendChild(done);
      } else {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'iss-seen';
        btn.textContent = 'اتشافت';
        btn.addEventListener('click', function () { markSeen(x.key); });
        foot.appendChild(btn);
      }

      row.appendChild(txt);
      row.appendChild(foot);
      box.appendChild(row);
    });
  }

  function paintBadge() {
    var badge = el('issBadge');
    if (!badge) return;
    var c = sb();
    if (!c) return;
    c.from('site_issues').select('key').eq('seen', false).limit(500).then(function (r) {
      if (r && r.error) return;
      var n = (r.data || []).length;
      badge.textContent = n ? String(n) : '';
    }).catch(function () {});
  }

  function loadRows() {
    var c = sb();
    if (!c) return;
    var box = el('issList');
    if (box) box.innerHTML = '<div class="iss-empty">بيحمّل…</div>';

    var q = c.from('site_issues').select('*').order('last_seen', { ascending: false }).limit(100);
    if (state.role) q = q.eq('user_role', state.role);

    q.then(function (r) {
      if (r && r.error) {
        var m = String(r.error.message || '');
        if (/could not find the table|schema cache|does not exist/i.test(m)) {
          if (box) box.innerHTML = '<div class="iss-empty" style="color:#B42318">جدول site_issues لسه مش موجود — المساعد هو اللي بيعمله.</div>';
          return;
        }
        if (box) box.innerHTML = '<div class="iss-empty" style="color:#B42318">' + esc(m) + '</div>';
        return;
      }
      state.rows = r.data || [];
      paintRows();
    }).catch(function () {
      if (box) box.innerHTML = '<div class="iss-empty" style="color:#B42318">مش قادر أقرأ المشاكل — جرّب تاني.</div>';
    });
  }

  function markSeen(key) {
    if (!key) return;
    var c = sb();
    if (!c) return;
    c.from('site_issues').update({ seen: true }).eq('key', key).then(function (r) {
      if (r && r.error) { alert('مش اتعلمت: ' + r.error.message); return; }
      loadRows();
      paintBadge();
    }).catch(function () {});
  }

  function applySettings(d) {
    if (!d) return;
    state.settings = d;
    if (el('issOn')) el('issOn').checked = d.enabled !== false;
    if (el('issEvery')) el('issEvery').value = String(d.days == null ? 3 : d.days);
    if (el('issText')) el('issText').value = d.text || 'واجهتك أي مشكلة في التطبيق؟';
  }

  function loadSettings() {
    var c = sb();
    if (!c) return;
    c.rpc('prompt_admin_get').then(function (r) {
      if (r && r.error) {
        var m = String(r.error.message || '');
        if (/could not find the function|schema cache/i.test(m)) {
          say('issMsg', 'لسه ملف site-prompt-sql.txt ما اتشغّلش في سوبابيز.', true);
          return;
        }
        if (/not allowed/i.test(m)) return;
        say('issMsg', 'مش قادر أقرأ الإعدادات: ' + m, true);
        return;
      }
      applySettings(r.data);
    }).catch(function () {});
  }

  function saveSettings() {
    var c = sb();
    if (!c) return;
    c.rpc('prompt_admin_save', {
      p: {
        enabled: el('issOn').checked,
        days: parseInt(el('issEvery').value, 10) || 3,
        text: el('issText').value.trim() || 'واجهتك أي مشكلة في التطبيق؟'
      }
    }).then(function (r) {
      if (r && r.error) { say('issMsg', 'مش اتحفظ: ' + r.error.message, true); return; }
      applySettings(r.data);
      say('issMsg', 'اتحفظ');
    }).catch(function () { say('issMsg', 'مش اتحفظ — جرّب تاني.', true); });
  }

  function boot() {
    css();
    WRAP.innerHTML = markup();
    paintFilters();
    el('issSave').addEventListener('click', saveSettings);

    /* أول ما التاب يتفتح، أو لو الصفحة اتفتحت على #issues */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains('adm-tab') && t.dataset && t.dataset.panel === 'issues') {
        loadSettings();
        loadRows();
        paintBadge();
      }
    });

    if ((location.hash || '') === '#issues') {
      loadSettings();
      loadRows();
      paintBadge();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
