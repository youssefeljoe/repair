/* =====================================================================
   REPAIR — جرس الإشعارات الموحّد (ملف واحد لكل الموقع)
   ---------------------------------------------------------------------
   ده الملف الوحيد المسؤول عن الجرس: زرار واحد في الهيدر + بانل واحد.
   بيقرا من جدول notifications في سوبابيز بس — كل حاجة بقت في الجدول ده،
   بما فيها رسايل الإدارة العامة (site_notices بقت تتحوّل لإشعارات).

   مفيش أي جرس تاني في الموقع: الملف ده بيشيل أي جرس قديم (الجرس القديم
   بتاع الشات في اللوحة، وجرس التوثيق، وجرس صفحة العميل/الفني/المركز).

   الاستخدام: بيتحمّل من topbar.js لوحده على كل صفحة فيها الهيدر الموحّد.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__REPAIR_NOTIF) return;
  window.__REPAIR_NOTIF = 1;

  var TABLE = 'notifications';
  var REFRESH_MS = 60000;          /* كل دقيقة */
  var LIMIT = 40;                  /* آخر ٤٠ إشعار في اللستة */
  var READ_KEY = 'repair_bell_read';   /* مقروء رسايل الإدارة (زي الأول) */

  var uid = null;
  var items = [];                  /* [{key,type,title,body,link,at,unread,notice,id}] */
  var bell = null, badge = null, panel = null, listEl = null, ov = null, readAllBtn = null, pushRow = null;
  var timer = null, busy = false, opened = false;

  /* ============ أيقونات ============ */
  var ICON = {
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/>',
    flame: '<path d="M12 2s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S7 9 6 11a6 6 0 0 0 6 9 6 6 0 0 0 6-6c0-5-6-12-6-12z"/>',
    box: '<path d="M21 8.5 12 3 3 8.5v7L12 21l9-5.5v-7z"/><path d="M3 8.5 12 14l9-5.5"/><path d="M12 14v7"/>',
    seal: '<path d="M12 2.5 14.6 5l3.5-.4.9 3.4 2.9 2-1.7 3.1.6 3.5-3.4 1.1-1.9 3-3.2-1.4-3.2 1.4-1.9-3L3.8 16l.6-3.5L2.7 9.4l2.9-2 .9-3.4L10 5z"/><path d="M9 12.2l2 2 4-4"/>',
    comment: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/><path d="M8.5 11h7"/><path d="M8.5 14.5h4"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    shop: '<path d="M3 9.5 5 4h14l2 5.5"/><path d="M4 9.5h16V20H4z"/><path d="M9 20v-5h6v5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'
  };
  function svg(name, size) {
    var d = ICON[name] || ICON.bell;
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }

  /* ============ ستايل ============ */
  var CSS = [
    '.notif-bell{position:relative;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:10px;border:2px solid #E4DBF7;background:#fff;color:#3F1676;cursor:pointer;padding:0;flex:0 0 auto;transition:border-color .15s,background .15s;}',
    '.notif-bell:hover{border-color:#3F1676;background:#F7F3FF;}',
    '.notif-bell svg{width:20px;height:20px;display:block;flex:0 0 auto;}',
    '.notif-bell .nb-c{position:absolute;top:-7px;inset-inline-start:-7px;background:#ef4444;color:#fff;font-family:inherit;font-size:11px;font-weight:800;min-width:19px;height:19px;border-radius:999px;display:none;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff;box-sizing:border-box;line-height:1;}',
    '.nb-panel{position:fixed;top:84px;left:12px;width:400px;max-width:calc(100vw - 24px);max-height:min(74vh,580px);background:#fff;border:1px solid #EAE4F7;border-radius:16px;box-shadow:0 18px 50px rgba(20,10,40,.22);z-index:9600;display:none;flex-direction:column;overflow:hidden;font-family:inherit;}',
    '.nb-panel.on{display:flex;}',
    '.nb-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid #F1ECFA;flex:0 0 auto;}',
    '.nb-head b{font-size:15px;color:#2E115E;font-weight:800;}',
    '.nb-head .nb-n{color:#8A83A3;font-size:11.5px;font-weight:700;margin-inline-start:6px;}',
    '.nb-acts{display:flex;align-items:center;gap:8px;}',
    '.nb-readall{background:#F5F1FF;border:none;color:#3F1676;font-family:inherit;font-size:12px;font-weight:800;padding:7px 11px;border-radius:9px;cursor:pointer;white-space:nowrap;}',
    '.nb-readall:hover{background:#EDE7FB;}',
    '.nb-readall:disabled{opacity:.45;cursor:default;}',
    '.nb-x{width:30px;height:30px;border-radius:50%;border:none;background:#F5F1FF;color:#3F1676;font-size:17px;line-height:1;cursor:pointer;font-family:inherit;flex:0 0 auto;}',
    '.nb-list{overflow-y:auto;-webkit-overflow-scrolling:touch;}',
    '.nb-item{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:start;background:#fff;border:none;border-bottom:1px solid #F6F3FD;padding:11px 14px;font-family:inherit;cursor:pointer;}',
    '.nb-item:hover{background:#FAF8FF;}',
    '.nb-item.read{opacity:.55;}',
    '.nb-ico{flex:0 0 auto;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:#F3EDFF;color:#3F1676;}',
    '.nb-ico.ok{background:#ECFDF3;color:#15803D;}',
    '.nb-ico.no{background:#FEF2F2;color:#B91C1C;}',
    '.nb-ico.hot{background:#FFF4E5;color:#C2410C;}',
    '.nb-ico.chat{background:#F5F1FF;color:#551EAC;}',
    '.nb-txt{flex:1;min-width:0;}',
    '.nb-txt b{display:block;color:#220C48;font-size:13.5px;font-weight:800;line-height:1.45;margin-bottom:2px;}',
    '.nb-txt span{display:block;color:#6B6480;font-size:12px;line-height:1.6;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}',
    '.nb-txt em{display:block;color:#9A93B0;font-size:11px;font-style:normal;margin-top:3px;}',
    '.nb-dot{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#f49b36;margin-top:7px;}',
    '.nb-empty{padding:34px 18px;text-align:center;color:#8A83A3;font-size:13.5px;line-height:1.9;}',
    '.nb-push{display:none;align-items:center;justify-content:center;gap:8px;width:100%;border:none;border-top:1px solid #F6F3FD;background:#FFF8EF;color:#B26A16;font-family:inherit;font-size:12.5px;font-weight:800;padding:11px 14px;cursor:pointer;}',
    '.nb-push svg{width:15px;height:15px;}',
    '.nb-foot{padding:9px 14px;border-top:1px solid #F6F3FD;text-align:center;color:#A9A2BE;font-size:11px;flex:0 0 auto;}',
    '.nb-ov{position:fixed;inset:0;background:rgba(20,10,40,.45);z-index:9590;display:none;}',
    '.nb-ov.on{display:block;}',
    'body.nb-lock{overflow:hidden;}',
    '.nb-nt{position:fixed;inset:0;z-index:9700;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(20,10,40,.55);}',
    '.nb-nt.on{display:flex;}',
    '.nb-nt-card{background:#fff;border-radius:18px;max-width:460px;width:100%;padding:20px 18px 18px;box-shadow:0 24px 60px rgba(20,10,40,.3);position:relative;}',
    '.nb-nt-tag{display:inline-block;font-size:11px;font-weight:800;border-radius:999px;padding:3px 10px;margin-bottom:10px;background:#F3EDFF;color:#3F1676;}',
    '.nb-nt-tag.warning{background:#FEF2F2;color:#B91C1C;}',
    '.nb-nt-tag.update{background:#ECFDF3;color:#15803D;}',
    '.nb-nt-card h4{margin:0 0 8px;font-size:16.5px;color:#1C0D44;font-weight:800;line-height:1.5;}',
    '.nb-nt-card p{margin:0;font-size:13.5px;color:#4A4460;line-height:1.9;white-space:pre-line;}',
    '.nb-nt-when{margin-top:12px;font-size:11.5px;color:#A9A2BE;}',
    '.nb-nt-x{position:absolute;top:10px;inset-inline-end:10px;width:32px;height:32px;border-radius:50%;border:none;background:#F5F1FF;color:#3F1676;font-size:18px;line-height:1;cursor:pointer;font-family:inherit;}',
    '@media (max-width:640px){.nb-panel{top:auto!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;max-width:none!important;max-height:84vh;border-radius:18px 18px 0 0;}}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('nbCss')) return;
    var s = document.createElement('style');
    s.id = 'nbCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ============ سوبابيز ============ */
  function sb() {
    try { if (window.supabaseClient) return window.supabaseClient; } catch (e) {}
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    try {
      if (window.supabase && window.SUPABASE_URL && window.SUPABASE_ANON_KEY) {
        return window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
      }
    } catch (e) {}
    return null;
  }

  /* ============ أدوات ============ */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function num(n) { return n <= 2 ? '' : String(n) + ' '; }
  function plural(n, one, two, few) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return few;
    return one;
  }
  function agoText(iso) {
    if (!iso) return '';
    var t = Date.parse(iso);
    if (!t) return '';
    var diff = Math.max(0, Date.now() - t);
    var n;
    if (diff < 60000) return 'دلوقتي';
    if (diff < 3600000) { n = Math.floor(diff / 60000); return 'من ' + num(n) + plural(n, 'دقيقة', 'دقيقتين', 'دقايق'); }
    if (diff < 86400000) { n = Math.floor(diff / 3600000); return 'من ' + num(n) + plural(n, 'ساعة', 'ساعتين', 'ساعات'); }
    if (diff < 604800000) { n = Math.floor(diff / 86400000); return 'من ' + num(n) + plural(n, 'يوم', 'يومين', 'أيام'); }
    try { return new Date(t).toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit' }); } catch (e) { return ''; }
  }

  /* ============ شيل أي جرس قديم ============ */
  function killOld() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.bell-btn, #bellBtn, .ad-bell, #vrfBell, .vrf-bell'), function (n) {
        if (!n || n === bell) return;
        if (n.parentNode) n.parentNode.removeChild(n);
      });
      ['bellPanel', 'bellOv', 'notifPanel', 'adPanel'].forEach(function (id) {
        var n = document.getElementById(id);
        if (n && n.parentNode) n.parentNode.removeChild(n);
      });
      Array.prototype.forEach.call(document.querySelectorAll('.bell-panel, .bell-ov, .ad-panel'), function (n) {
        if (n && n.parentNode && n !== panel) n.parentNode.removeChild(n);
      });
    } catch (e) {}
  }

  /* ============ بناء الجرس ============ */
  function build() {
    if (bell) return true;
    var holder = document.querySelector('header .header-actions') || document.querySelector('.header-actions');
    if (!holder) return false;
    injectCss();
    killOld();

    bell = document.createElement('button');
    bell.type = 'button';
    bell.id = 'notifBell';
    bell.className = 'notif-bell';
    bell.title = 'الإشعارات';
    bell.setAttribute('aria-label', 'الإشعارات');
    bell.innerHTML = svg('bell', 20) + '<span class="nb-c"></span>';
    badge = bell.querySelector('.nb-c');

    var tg = document.getElementById('navToggle');
    if (tg && tg.parentNode === holder) holder.insertBefore(bell, tg);
    else holder.appendChild(bell);
    try { document.documentElement.className += ' tb-has-bell'; } catch (e) {}

    panel = el('div', 'nb-panel');
    panel.id = 'nbPanel';
    var head = el('div', 'nb-head');
    var ttl = el('div', '', '');
    var b = el('b', '', 'الإشعارات');
    var n = el('span', 'nb-n', '');
    n.id = 'nbCount';
    ttl.appendChild(b); ttl.appendChild(n);
    var acts = el('div', 'nb-acts');
    readAllBtn = el('button', 'nb-readall', 'تمييز الكل كمقروء');
    readAllBtn.type = 'button';
    var x = el('button', 'nb-x', '\u00d7');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    acts.appendChild(readAllBtn); acts.appendChild(x);
    head.appendChild(ttl); head.appendChild(acts);
    panel.appendChild(head);

    listEl = el('div', 'nb-list');
    listEl.id = 'nbList';
    panel.appendChild(listEl);
    pushRow = el('button', 'nb-push');
    pushRow.type = 'button';
    pushRow.innerHTML = svg('bell', 15) + '<span>فعّل الإشعارات على التليفون</span>';
    pushRow.addEventListener('click', function () {
      try {
        if (window.repairPush && window.repairPush.enable) window.repairPush.enable();
      } catch (e) {}
      setTimeout(function () { if (pushRow) pushRow.style.display = pushAllowed() ? 'none' : 'flex'; }, 1200);
    });
    panel.appendChild(pushRow);

    var foot = el('div', 'nb-foot', 'أحدث ' + LIMIT + ' إشعار');
    panel.appendChild(foot);
    document.body.appendChild(panel);

    ov = el('div', 'nb-ov');
    ov.id = 'nbOv';
    document.body.appendChild(ov);

    bell.addEventListener('click', function (e) {
      e.preventDefault();
      if (panel.classList.contains('on')) closePanel(); else openPanel();
    });
    x.addEventListener('click', closePanel);
    ov.addEventListener('click', closePanel);
    readAllBtn.addEventListener('click', markAll);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closePanel(); closeNotice(); }
    });
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#notifBell') || e.target.closest('#nbPanel')) return;
      if (panel.classList.contains('on')) closePanel();
    });
    window.addEventListener('resize', placePanel);

    return true;
  }

  function placePanel() {
    if (!panel || !bell || window.innerWidth <= 640) return;
    var r = bell.getBoundingClientRect();
    var w = Math.min(400, window.innerWidth - 24);
    panel.style.width = w + 'px';
    var left = r.left + (r.width / 2) - (w / 2);
    if (left < 12) left = 12;
    if (left + w > window.innerWidth - 12) left = window.innerWidth - w - 12;
    panel.style.left = left + 'px';
    panel.style.right = 'auto';
    panel.style.top = (r.bottom + 10) + 'px';
    panel.style.bottom = 'auto';
  }

  function openPanel() {
    if (!panel) return;
    placePanel();
    panel.classList.add('on');
    if (ov) ov.classList.add('on');
    document.body.classList.add('nb-lock');
    opened = true;
    refresh();
  }
  function closePanel() {
    if (panel) panel.classList.remove('on');
    if (ov) ov.classList.remove('on');
    document.body.classList.remove('nb-lock');
  }

  /* ============ إشعار الإدارة العام (مодал) ============ */
  var ntBox = null;
  function noticeModal(n) {
    if (!ntBox) {
      ntBox = el('div', 'nb-nt');
      ntBox.id = 'nbNotice';
      document.body.appendChild(ntBox);
      ntBox.addEventListener('click', function (e) { if (e.target === ntBox) closeNotice(); });
    }
    ntBox.innerHTML = '';
    var card = el('div', 'nb-nt-card');
    var x = el('button', 'nb-nt-x', '\u00d7');
    x.type = 'button';
    x.addEventListener('click', closeNotice);
    card.appendChild(x);
    var lvl = n.level === 'warning' ? 'warning' : (n.level === 'update' ? 'update' : 'info');
    var tag = el('span', 'nb-nt-tag ' + lvl, lvl === 'warning' ? 'تحذير' : (lvl === 'update' ? 'تحديث' : 'تنبيه'));
    card.appendChild(tag);
    card.appendChild(el('h4', '', wording(n.title) || 'رسالة من الإدارة'));
    card.appendChild(el('p', '', wording(n.body)));
    if (n.created_at) card.appendChild(el('div', 'nb-nt-when', agoText(n.created_at)));
    ntBox.appendChild(card);
    ntBox.classList.add('on');
    document.body.classList.add('nb-lock');
  }
  function closeNotice() {
    if (ntBox) ntBox.classList.remove('on');
    if (!panel || !panel.classList.contains('on')) document.body.classList.remove('nb-lock');
  }

  /* ============ جلب + رسم ============ */
  function typeStyle(t) {
    if (t === 'verify_approved' || t === 'offer_approved' || t === 'account') return { ico: 'check', cls: 'ok' };
    if (t === 'verify_rejected' || t === 'offer_rejected') return { ico: 'x', cls: 'no' };
    if (t === 'offer_trending') return { ico: 'flame', cls: 'hot' };
    if (t === 'chat' || t === 'chat_admin') return { ico: 'chat', cls: 'chat' };
    if (t === 'comment' || t === 'reply') return { ico: 'comment', cls: 'chat' };
    if (t === 'like') return { ico: 'star', cls: 'hot' };
    if (t === 'rating') return { ico: 'star', cls: 'hot' };
    if (t === 'verify_request') return { ico: 'seal', cls: 'ok' };
    if (t === 'center_logo') return { ico: 'shop', cls: 'hot' };
    if (t === 'account_new') return { ico: 'user', cls: 'hot' };
    if (t === 'offer_new') return { ico: 'seal', cls: 'hot' };
    if (t === 'request_new') return { ico: 'box', cls: 'hot' };
    if (t === 'request_status') return { ico: 'box', cls: '' };
    if (t === 'center' || t === 'center_logo') return { ico: 'shop', cls: '' };
    if (t === 'account_new') return { ico: 'user', cls: '' };
    if (t === 'offer_new') return { ico: 'seal', cls: '' };
    if (t === 'warning') return { ico: 'bell', cls: 'no' };
    if (t === 'update') return { ico: 'bell', cls: 'ok' };
    if (t === 'notice') return { ico: 'bell', cls: '' };
    return { ico: 'seal', cls: '' };
  }
  /* زرار «فعّل الإشعارات» جوه الجرس: بيظهر بس لو الإذن لسه ماتطلبش
     (default) — يعني مش بيلحّ على اللي رفض أو اللي مفعّل أصلاً. */
  function pushAllowed() {
    try {
      return typeof Notification !== 'undefined' && Notification.permission === 'granted';
    } catch (e) { return true; }
  }
  function pushAskable() {
    try {
      return typeof Notification !== 'undefined' && Notification.permission === 'default' &&
        !!(window.repairPush && window.repairPush.enable) && window.repairPush.isSupported && window.repairPush.isSupported();
    } catch (e) { return false; }
  }
  function isNoticeType(t) { return t === 'notice' || t === 'warning' || t === 'update'; }

  async function refresh() {
    if (busy) return;
    var c = sb();
    if (!c || !uid) return;
    busy = true;
    var rows = [];
    try {
      var r = await c.from(TABLE)
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(LIMIT);
      if (r && !r.error && r.data) rows = r.data;
    } catch (e) {}

    var out = [];

    rows.forEach(function (x) {
      out.push({
        key: 'n:' + x.id,
        id: x.id,
        type: x.type || 'info',
        title: x.title || 'إشعار',
        body: x.body || '',
        link: x.link || '',
        /* أرقام الحاجة اللي الإشعار عنها — لو الجدول فيه أعمدة زيادة بنستخدمها */
        post_id: x.post_id || x.post || x.ref_post_id || '',
        comment_id: x.comment_id || x.ref_comment_id || '',
        request_id: x.request_id || x.req_id || x.ref_request_id || '',
        offer_id: x.offer_id || x.ref_offer_id || '',
        thread_id: x.thread_id || '',
        at: x.created_at,
        unread: x.is_read !== true,
      });
    });
    out.sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); });
    items = out;
    paint();
    busy = false;
  }

  function paint() {
    if (!listEl) return;
    var unread = items.filter(function (o) { return o.unread; }).length;
    if (badge) {
      if (unread) {
        badge.textContent = unread > 9 ? '9+' : String(unread);
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    }
    if (pushRow) pushRow.style.display = pushAskable() ? 'flex' : 'none';
    var cnt = document.getElementById('nbCount');
    if (cnt) cnt.textContent = unread ? '(' + (unread > 99 ? '99+' : unread) + ')' : '';
    if (readAllBtn) readAllBtn.disabled = !unread;

    listEl.innerHTML = '';
    if (!items.length) {
      var e = el('div', 'nb-empty', 'مفيش إشعارات لسه');
      e.appendChild(el('div', '', 'لما يحصل جديد على حسابك أو طلباتك هيظهر هنا.'));
      listEl.appendChild(e);
      return;
    }
    items.forEach(function (o) {
      var st = typeStyle(o.type);
      var btn = el('button', 'nb-item' + (o.unread ? '' : ' read'));
      btn.type = 'button';
      var ic = el('span', 'nb-ico ' + st.cls);
      ic.innerHTML = svg(st.ico, 17);
      var tx = el('span', 'nb-txt');
      tx.appendChild(el('b', '', wording(o.title)));
      if (o.body) tx.appendChild(el('span', '', wording(o.body)));
      tx.appendChild(el('em', '', agoText(o.at)));
      btn.appendChild(ic);
      btn.appendChild(tx);
      if (o.unread) btn.appendChild(el('span', 'nb-dot'));
      btn.addEventListener('click', function () { open(o); });
      listEl.appendChild(btn);
    });
  }

  /* ============ تعليم الإشعار كمقروء (بنستنى الرد) ==================
     قبل كده الطلب كان بيتبعت وبعديه على طول بننقل الصفحة، فالمتصفح
     بيلغي الطلب في الطريق والعداد مش بيتشال. دلوقتي بنستنى الرد
     (بحد أقصى ٣ ثواني) وبعدين ننقل. */
  function markRead(id) {
    var c = sb();
    if (!c || !id) return Promise.resolve(false);
    var body = { is_read: true, read_at: new Date().toISOString() };
    function once() {
      return c.from(TABLE).update(body).eq('id', id).then(function (r) {
        return !(r && r.error);
      }, function () { return false; });
    }
    var p = once().then(function (ok) { return ok ? true : once(); });
    return Promise.race([p, new Promise(function (res) {
      setTimeout(function () { res(false); }, 3000);
    })]);
  }

  /* ============ صفحات الموقع الحقيقية ===============================
     أي لينك مخزّن على صفحة مش موجودة بيتحوّل لصفحة حقيقية بدل ٤٠٤. */
  var PAGES = ['index.html', 'profile.html', 'profile-posts.html', 'user-profile.html',
    'tech-profile.html', 'customer.html', 'technician.html', 'center.html', 'center-profile.html',
    'card-verify.html', 'messages.html', 'offers.html', 'saha.html', 'admin.html', 'order.html',
    'services.html', 'login.html', 'signup.html', 'technicians.html', 'cust-profile.html',
    'rate.html', 'tech-account.html', 'center-login.html', 'center-signup.html', 'reset.html'];

  function cleanLink(link) {
    var v = String(link == null ? '' : link).trim();
    if (!v) return '';
    v = v.replace(/&amp;/g, '&').replace(/%3F/gi, '?').replace(/%26/gi, '&').replace(/%23/g, '#');
    var i = v.indexOf('/repair/');
    if (i >= 0) v = v.slice(i + 8);
    v = v.replace(/^https?:\/\/[^\/]+\/?/i, '');
    v = v.replace(/^\.?\/+/, '').replace(/^repair\//, '');
    return v;
  }
  /* نص الإشعارات: «منشور» بدل «بوست» */
  function wording(t) {
    return String(t == null ? '' : t)
      .replace(/على بوستك/g, 'على منشورك')
      .replace(/بوستك/g, 'منشورك')
      .replace(/البوست/g, 'المنشور')
      .replace(/بوست/g, 'منشور');
  }

  function pageOf(link) {
    return cleanLink(link).split('?')[0].split('#')[0].toLowerCase();
  }
  function qsOf(link) {
    var v = cleanLink(link), i = v.indexOf('?');
    return i < 0 ? '' : v.slice(i + 1);
  }
  function paramOf(q, name) {
    try { return new URLSearchParams(q).get(name) || ''; } catch (e) { return ''; }
  }
  function defaultPage(type) {
    var t = String(type || '').toLowerCase();
    if (t === 'like' || t === 'comment' || t === 'reply') return 'profile-posts.html';
    if (t === 'chat' || t === 'chat_admin') return 'messages.html';
    if (t.indexOf('verify') === 0) return 'card-verify.html';
    if (t === 'account' || t === 'account_new' || t === 'account_status' || t === 'rating') return 'profile.html';
    if (t.indexOf('offer') === 0) return 'offers.html';
    if (t === 'request_new' || t === 'request_status') return 'saha.html';
    if (t === 'center' || t === 'center_logo') return 'center.html';
    return 'index.html';
  }
  /* لينك آمن على صفحة موجودة، وبيعيد بناءه من الأرقام لو موجودة */
  function safeLink(link, type) {
    var v = cleanLink(link), page = pageOf(v), q = qsOf(v);
    /* لينك شكله post:<رقم> أو pid=<رقم> */
    var pidIn = '';
    var m1 = /^post:([0-9a-f-]{8,})$/i.exec(String(link || '').trim());
    if (m1) pidIn = m1[1];
    if (!pidIn) pidIn = paramOf(q, 'post') || paramOf(q, 'pid') || '';
    if (pidIn) return 'profile-posts.html?post=' + encodeURIComponent(pidIn);
    if (v && PAGES.indexOf(page) >= 0) return v;
    if (paramOf(q, 'post') || paramOf(q, 'c')) return 'profile-posts.html' + (q ? '?' + q : '');
    if (paramOf(q, 'request')) return 'saha.html?request=' + encodeURIComponent(paramOf(q, 'request'));
    if (paramOf(q, 'offer')) return 'offers.html#o' + encodeURIComponent(paramOf(q, 'offer'));
    if (paramOf(q, 'thread')) return 'messages.html?thread=' + encodeURIComponent(paramOf(q, 'thread'));
    if (paramOf(q, 'tab')) return 'admin.html?tab=' + encodeURIComponent(paramOf(q, 'tab'));
    return defaultPage(type);
  }

  /* لو اللينك قديم ومفيهوش رقم البوست، بندوّر على البوست من نص الإشعار */
  /* أقرب منشور ليّ حصل عليه التفاعل ده في نفس وقت الإشعار */
  async function findPostIdByTime(type, at) {
    var c = sb();
    if (!c || !uid) return '';
    var when = Date.parse(at || '') || Date.now();
    try {
      var mine = await c.from('public_posts').select('id,created_at').eq('author_id', uid)
        .order('created_at', { ascending: false }).limit(40);
      var ids = ((mine && mine.data) || []).map(function (p) { return p.id; });
      if (!ids.length) return '';
      var tbl = (type === 'comment' || type === 'reply') ? 'public_post_comments' : 'post_likes';
      var cols = (tbl === 'post_likes') ? 'post_id,user_id,created_at' : 'post_id,body,created_at';
      var r = await c.from(tbl).select(cols).in('post_id', ids)
        .order('created_at', { ascending: false }).limit(20);
      var best = '', bestDiff = 1e15;
      ((r && r.data) || []).forEach(function (x) {
        if (!x || !x.post_id) return;
        if (tbl === 'post_likes' && String(x.user_id) === String(uid)) return;  /* لايكي أنا مش إشعار */
        var d = Math.abs((Date.parse(x.created_at) || 0) - when);
        if (d < bestDiff) { bestDiff = d; best = x.post_id; }
      });
      /* لو الفرق كبير أوي (أكتر من ١٢ ساعة) منرجعش حاجة */
      if (best && bestDiff < 12 * 3600 * 1000) return best;
      return '';
    } catch (e) { return ''; }
  }

  async function findPostId(body, type, at) {
    var c = sb();
    if (!c || !uid) return '';
    /* الأول: نجيب المنشور من التفاعل نفسه (الأدق) */
    var byTime = await findPostIdByTime(type, at);
    if (byTime) return byTime;
    var t = String(body || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!t) return '';
    try {
      if (type === 'like') {
        var r = await c.from('public_posts').select('id,body,created_at')
          .eq('author_id', uid).order('created_at', { ascending: false }).limit(40);
        var hit = '';
        ((r && r.data) || []).forEach(function (p) {
          var b = String(p.body || '').replace(/\s+/g, ' ').trim().slice(0, 60);
          if (!hit && b && (b === t || b.indexOf(t) === 0 || t.indexOf(b) === 0)) hit = p.id;
        });
        return hit;
      }
      var r2 = await c.from('public_post_comments').select('id,post_id,body,created_at')
        .order('created_at', { ascending: false }).limit(60);
      var hit2 = '';
      ((r2 && r2.data) || []).forEach(function (cm) {
        var b = String(cm.body || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        if (!hit2 && b && (b === t || b.indexOf(t) === 0 || t.indexOf(b) === 0)) hit2 = cm.post_id;
      });
      return hit2;
    } catch (e) { return ''; }
  }

  async function open(o) {
    if (!o) return;
    if (isNoticeType(o.type)) {
      if (o.unread) {
        o.unread = false;
        paint();
        await markRead(o.id);
      }
      closePanel();
      noticeModal({ level: o.type, title: wording(o.title), body: wording(o.body), created_at: o.at });
      return;
    }
    if (o.unread) {
      o.unread = false;
      paint();
      await markRead(o.id);
    }
    closePanel();
    var link = String(o.link || '');
    if (link.indexOf('thread:') === 0) {
      var rid = link.slice(7);
      if (typeof window.admOpenThread === 'function') { window.admOpenThread(rid); return; }
      window.location.href = 'admin.html?thread=' + encodeURIComponent(rid);
      return;
    }
    /* targetOf بقت async — لازم نستنى النتيجة قبل ما ننقّل،
       وإلا location.href بياخد Promise ويتحول لـ [object Promise]. */
    var dest = await targetOf(o);
    if (!dest) return;                    /* مفيش وجهة (زي التحيات) → مفيش تنقّل */
    window.location.href = dest;
  }

  /* ============ وجهة كل إشعار =======================================
     الوجهة بتتحدد من بيانات الإشعار نفسه: النوع + رقم المنشور/التعليق/
     الطلب/العرض. مفيش أي «صفحة عامة» إلا لو مفيش أي رقم خالص. */
  async function targetOf(o) {
    var t = String(o && o.type || '').toLowerCase();

    /* التحيات والمناسبات: مفيش صفحة تروحلها — الإشعار نفسه هو الرسالة */
    if (t.indexOf('greeting') === 0) return '';
    var link = String(o && o.link || '');
    var q = qsOf(link);

    /* أرقام جاهزة جوه الإشعار */
    var pid = String(o.post_id || '') || paramOf(q, 'post') || paramOf(q, 'pid') || '';
    var cid = String(o.comment_id || '') || paramOf(q, 'c') || '';
    var rid = String(o.request_id || '') || paramOf(q, 'request') || '';
    var oid = String(o.offer_id || '') || paramOf(q, 'offer') || '';
    var tid = String(o.thread_id || '') || paramOf(q, 'thread') || '';
    var m1 = /^post:([0-9a-f-]{8,})$/i.exec(link);
    if (!pid && m1) pid = m1[1];

    /* لايك / تعليق / رد: المنشور نفسه */
    if (/^(like|comment|reply|post_like|post_comment|post_reply)$/.test(t)) {
      if (!pid) pid = await findPostId(o.body, t.indexOf('like') >= 0 ? 'like' : 'comment', o.at);
      if (pid) {
        return 'news.html?post=' + encodeURIComponent(pid) + (cid ? '&c=' + encodeURIComponent(cid) : '');
      }
      /* آخر حل: بروفايل صاحب الإشعار (أنا) */
      return 'profile-posts.html' + (uid ? '?id=' + encodeURIComponent(uid) : '');
    }

    /* طلبات مراسلة / محادثات */
    if (t === 'chat' || t === 'chat_admin' || t.indexOf('message') === 0 || t.indexOf('msg') === 0) {
      if (t === 'chat_admin' && tid) return 'admin.html?thread=' + encodeURIComponent(tid);
      if (tid) return 'messages.html?thread=' + encodeURIComponent(tid);
      var from = paramOf(q, 'c') || paramOf(q, 'from') || '';
      if (/request/.test(link) || t.indexOf('request') >= 0) {
        return 'messages.html?tab=requests' + (from ? '&req=' + encodeURIComponent(from) : '');
      }
      return 'messages.html' + (from ? '?c=' + encodeURIComponent(from) : '');
    }
    if (t === 'message_request' || t === 'msg_request') {
      var f = paramOf(q, 'c') || paramOf(q, 'from') || '';
      return 'messages.html?tab=requests' + (f ? '&req=' + encodeURIComponent(f) : '');
    }

    /* الطلبات */
    if (t === 'request_new' || t === 'request_status' || t.indexOf('request') === 0) {
      if (rid) return 'saha.html?request=' + encodeURIComponent(rid);
      return 'saha.html';
    }

    /* العروض */
    if (t.indexOf('offer') === 0) {
      if (oid) return 'offers.html#o' + encodeURIComponent(oid);
      return 'offers.html';
    }

    /* باقي الأنواع: اللينك المخزّن لو صفحة حقيقية */
    var dest = safeLink(link, o.type);
    if (/^(like|comment|reply)$/.test(t) && !paramOf(qsOf(dest), 'post')) {
      var pid2 = await findPostId(o.body, o.type, o.at);
      if (pid2) dest = 'news.html?post=' + encodeURIComponent(pid2);
    }
    return dest;
  }

  async function markAll() {
    items.forEach(function (o) { o.unread = false; });
    paint();
    var c = sb();
    if (!c || !uid) return;
    try {
      await c.from(TABLE).update({ is_read: true, read_at: new Date().toISOString() })
        .eq('user_id', uid).eq('is_read', false);
    } catch (e) {}
  }

  /* ============ فتح الحاجة نفسها =====================================
     الإشعار بيحمل لينك على الحاجة بالظبط (بوست / تعليق / عرض / طلب).
     الجزء ده بيشتغل في أي صفحة: بيستنى العنصر يترسم، بينزل عليه،
     وبيعلّمه بشكل واضح شوية. لو الحاجة اتمسحت، مفيش أي غلط — بيسيبها. */
  /* تلميح خفيف بنفسجي بيختفي لوحده بعد ثانيتين — مفيش أي تحديد أصفر */
  var HL_CSS =
    '.nb-target{animation:nbSoft 2s ease-out 1;border-radius:16px;}' +
    '@keyframes nbSoft{0%{background:#F3EEFC;box-shadow:0 0 0 2px #E4DBF7;}100%{background:transparent;box-shadow:none;}}';

  function hlCss() {
    if (document.getElementById('nbHlCss')) return;
    var s = document.createElement('style');
    s.id = 'nbHlCss';
    s.textContent = HL_CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function qp(name) {
    try { return new URLSearchParams(location.search).get(name) || ''; } catch (e) { return ''; }
  }

  function markTarget(el) {
    if (!el) return;
    try {
      el.classList.add('nb-target');
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) {
      try { el.scrollIntoView(); } catch (e2) {}
    }
    setTimeout(function () { try { el.classList.remove('nb-target'); } catch (e) {} }, 2000);
  }

  /* بنستنى العنصر يترسم (الصفحات بتحمّل من سوبابيز بعد شوية) */
  function waitFor(finder, done, tries) {
    var n = 0;
    (function tick() {
      var el = null;
      try { el = finder(); } catch (e) { el = null; }
      if (el) { done(el); return; }
      n++;
      if (n >= (tries || 60)) return;      /* ٦٠ × ٢٥٠ مللي = ١٥ ثانية */
      setTimeout(tick, 250);
    })();
  }

  function escSel(v) {
    return String(v || '').replace(/["\\]/g, '\\$&');
  }

  function deepLink() {
    hlCss();

    /* لوحة التحكم: ?tab=verify / accounts / offers / centers */
    var tab = qp('tab');
    if (tab) {
      waitFor(function () {
        return document.querySelector('.adm-tab[data-panel="' + escSel(tab) + '"]');
      }, function (el) { try { el.click(); } catch (e) {} }, 40);
    }

    var post = qp('post'),
        cid = qp('c'),
        req = qp('request'),
        off = qp('offer'),
        hash = String(location.hash || '').replace('#', '');

    /* بوست (+ تعليق جواه) */
    if (post) {
      waitFor(function () {
        return document.querySelector('[data-pid="' + escSel(post) + '"], [data-post-id="' + escSel(post) + '"]');
      }, function (pEl) {
        markTarget(pEl);
        if (!cid) return;
        /* التعليقات بتتحمّل لما تدوس زرار التعليق — بندوسه بدالك */
        try {
          var btns = pEl.querySelectorAll('.p-acts .p-btn');
          if (btns && btns[1] && pEl.querySelector('.p-cmt:not(.open)')) btns[1].click();
        } catch (e) {}
        waitFor(function () {
          return pEl.querySelector('[data-nc="' + escSel(cid) + '"]') ||
                 document.querySelector('[data-nc="' + escSel(cid) + '"]');
        }, function (cEl) { markTarget(cEl); }, 60);
      }, 120);
      return;
    }

    /* تعليق في صفحة فني */
    if (cid) {
      waitFor(function () {
        return document.querySelector('[data-nc="' + escSel(cid) + '"]');
      }, markTarget, 80);
      return;
    }

    /* طلب في الساحة أو في «طلباتي» */
    if (req) {
      waitFor(function () {
        return document.querySelector('[data-nrid="' + escSel(req) + '"]');
      }, markTarget, 60);
      return;
    }

    /* عرض: offers.html#o<رقم> أو profile-posts.html?offer=<رقم> */
    var offId = off || (hash.indexOf('o') === 0 ? hash.slice(1) : '');
    if (offId) {
      waitFor(function () {
        return document.getElementById('o' + offId) ||
               document.querySelector('[data-noid="' + escSel(offId) + '"]');
      }, markTarget, 60);
      return;
    }

    /* أي أنكور عادي في اللينك */
    if (hash && hash.charAt(0) !== '/') {
      waitFor(function () {
        try { return document.querySelector('#' + hash); } catch (e) { return null; }
      }, markTarget, 40);
    }
  }

  /* ============ ليستة اللي عملوا لايك =================================
     window.RepairLikers.open(postId, count) — بتفتح ليستة بالأسماء والصور،
     والضغط على أي حد بيفتح بروفايله. الأسماء بتيجي من فيو post_likers
     في سوبابيز (مش من جدول accounts المقفول). */
  var LK_CSS = [
    '.lk-ov{position:fixed;inset:0;background:rgba(20,10,40,.5);z-index:9750;display:none;}',
    '.lk-ov.on{display:block;}',
    '.lk{position:fixed;left:0;right:0;bottom:0;z-index:9760;background:#fff;border-radius:18px 18px 0 0;max-height:78vh;display:none;flex-direction:column;font-family:inherit;box-shadow:0 -12px 40px rgba(20,10,40,.25);}',
    '.lk.on{display:flex;}',
    '@media(min-width:641px){.lk{left:50%;right:auto;bottom:auto;top:50%;transform:translate(-50%,-50%);width:420px;border-radius:18px;max-height:70vh;}}',
    '.lk-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;border-bottom:1px solid #F1ECFA;flex:0 0 auto;}',
    '.lk-h b{font-size:15px;color:#2E115E;font-weight:800;}',
    '.lk-h small{color:#8A83A3;font-size:11.5px;font-weight:700;margin-inline-start:6px;}',
    '.lk-x{width:32px;height:32px;border-radius:50%;border:none;background:#F5F1FF;color:#3F1676;font-size:18px;line-height:1;cursor:pointer;font-family:inherit;}',
    '.lk-l{overflow-y:auto;-webkit-overflow-scrolling:touch;}',
    '.lk-i{display:flex;align-items:center;gap:11px;width:100%;text-align:start;background:#fff;border:none;border-bottom:1px solid #F6F3FD;padding:10px 16px;font-family:inherit;cursor:pointer;}',
    '.lk-i:hover{background:#FAF8FF;}',
    '.lk-av{width:40px;height:40px;border-radius:50%;background:#F3EDFF;color:#3F1676;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;overflow:hidden;flex:0 0 auto;}',
    '.lk-av img{width:100%;height:100%;object-fit:cover;display:block;}',
    '.lk-nm{flex:1;min-width:0;display:flex;align-items:center;gap:5px;font-size:14px;font-weight:800;color:#22153D;}',
    '.lk-nm span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.lk-e{padding:26px 18px;text-align:center;color:#8A83A3;font-size:13.5px;line-height:1.9;}',
    '.p-btn .p-like-n{cursor:pointer;}',
    '.p-btn .p-like-n.p-like-num{text-decoration:underline dotted;text-underline-offset:3px;}'
  ].join('\n');

  function lkCss() {
    if (document.getElementById('lkCss')) return;
    var s = document.createElement('style');
    s.id = 'lkCss';
    s.textContent = LK_CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  var lkBox = null, lkOv = null, lkList = null, lkTitle = null;

  function lkBuild() {
    if (lkBox) return;
    lkCss();
    lkOv = el('div', 'lk-ov');
    lkOv.addEventListener('click', lkClose);
    document.body.appendChild(lkOv);

    lkBox = el('div', 'lk');
    var h = el('div', 'lk-h');
    var t = el('div', '');
    lkTitle = el('b', '', 'الإعجابات');
    var cnt = el('small', '');
    cnt.id = 'lkCount';
    t.appendChild(lkTitle); t.appendChild(cnt);
    var x = el('button', 'lk-x', '\u00d7');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', lkClose);
    h.appendChild(t); h.appendChild(x);
    lkBox.appendChild(h);

    lkList = el('div', 'lk-l');
    lkBox.appendChild(lkList);
    document.body.appendChild(lkBox);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lkBox && lkBox.classList.contains('on')) lkClose();
    });
  }

  function lkClose() {
    if (lkBox) lkBox.classList.remove('on');
    if (lkOv) lkOv.classList.remove('on');
  }

  function lkRow(r) {
    var b = el('button', 'lk-i');
    b.type = 'button';
    var a = el('span', 'lk-av');
    var url = String(r.avatar_url || '');
    var nm = String(r.full_name || 'مستخدم');
    if (url) {
      var i = document.createElement('img');
      i.src = url; i.alt = ''; i.loading = 'lazy';
      a.appendChild(i);
    } else {
      a.textContent = (nm.trim().charAt(0) || '؟');
    }
    var w = el('span', 'lk-nm');
    var s = el('span', '', nm);
    w.appendChild(s);
    b.appendChild(a); b.appendChild(w);

    /* العلامة: الإدارة دهبي، غير كده حسب الدور */
    try {
      if (r.verified === true && typeof window.vrfPaint === 'function') {
        var role = String(r.role_tok || 'customer');
        if (window.vrfBadgePaint) { try { window.vrfBadgePaint(w, r.user_id, role, true); } catch (e) {} }
        else {
          if (window.vrfRoleFor) { try { role = window.vrfRoleFor(String(r.user_id), role) || role; } catch (e) {} }
          window.vrfPaint(w, role, 'sm');
        }
      }
    } catch (e) {}

    b.addEventListener('click', function () {
      location.href = 'user-profile.html?id=' + encodeURIComponent(String(r.user_id || ''));
    });
    return b;
  }

  function lkOpen(postId, count) {
    if (!postId) return;
    lkBuild();
    var cnt = document.getElementById('lkCount');
    if (cnt) cnt.textContent = count > 0 ? '(' + count + ')' : '';
    lkList.innerHTML = '';
    lkList.appendChild(el('div', 'lk-e', 'بنجيب الأسماء…'));
    lkBox.classList.add('on');
    lkOv.classList.add('on');

    var c = sb();
    if (!c) { lkList.innerHTML = ''; lkList.appendChild(el('div', 'lk-e', 'محتاج نت… جرّب تحديث الصفحة.')); return; }

    c.from('post_likers')
      .select('post_id,user_id,full_name,avatar_url,verified,role_tok,created_at')
      .eq('post_id', postId)
      .order('created_at', { ascending: false })
      .limit(200)
      .then(function (r) {
        lkList.innerHTML = '';
        if (r && r.error) {
          lkList.appendChild(el('div', 'lk-e', 'مش لاقي الأسماء دلوقتي — جرّب تحديث الصفحة.'));
          return;
        }
        var rows = (r && r.data) || [];
        if (!rows.length) {
          lkList.appendChild(el('div', 'lk-e', 'مفيش لايكات لسه.'));
          return;
        }
        if (cnt) cnt.textContent = '(' + rows.length + ')';
        rows.forEach(function (x) { lkList.appendChild(lkRow(x)); });
      }, function () {
        lkList.innerHTML = '';
        lkList.appendChild(el('div', 'lk-e', 'مش لاقي الأسماء دلوقتي — جرّب تحديث الصفحة.'));
      });
  }

  window.RepairLikers = { open: lkOpen, close: lkClose };

  /* ============ التشغيل ============ */
  /* الجرس بيظهر للحسابات المسجّلة بس. بنستنى الهيدر، وبعدين بنشوف الجلسة،
     وبعدين بنبني الجرس ونشغّل التحديث الدوري. */
  function withSession(onUser, onGuest) {
    var c = sb();
    if (!c || !c.auth) return;
    try {
      c.auth.getSession().then(function (res) {
        var s = res && res.data ? res.data.session : null;
        if (s && s.user) { uid = s.user.id; onUser(); }
        else if (onGuest) onGuest();
      }, function () {});
      if (c.auth.onAuthStateChange) {
        c.auth.onAuthStateChange(function (evt, session) {
          if (session && session.user) {
            if (session.user.id === uid && bell) return;
            uid = session.user.id;
            if (build()) { refresh(); startTimer(); }
          } else if (uid) {
            uid = null;
            if (bell && bell.parentNode) bell.parentNode.removeChild(bell);
            bell = null; badge = null;
            if (timer) { clearInterval(timer); timer = null; }
          }
        });
      }
    } catch (e) {}
  }

  function startTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(function () { if (!document.hidden) refresh(); }, REFRESH_MS);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
    window.addEventListener('focus', function () { refresh(); });
    /* أي صفحة تقدر تقول للجرس يحدّث نفسه بعد عملية (زي قبول عرض) */
    window.repairBellRefresh = refresh;
  }

  function start() {
    try { deepLink(); } catch (e) {}
    var tries = 0;
    (function attempt() {
      tries++;
      var holder = document.querySelector('header .header-actions') || document.querySelector('.header-actions');
      if (holder) {
        killOld();                       /* الزوار: بنشيل أي جرس قديم برضه */
        withSession(function () {
          if (build()) { refresh(); startTimer(); }
        });
        return;
      }
      if (tries < 40) setTimeout(attempt, 250);
    })();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
