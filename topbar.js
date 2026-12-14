/* =====================================================================
   REPAIR — الشريط العلوي الموحّد + قائمة التلات شرط
   - نفس القائمة في كل الصفحات: الرئيسية · خدماتنا · فنيين · من نحن · تواصل معنا
     + ملفي + الإشعارات + تسجيل خروج
   - القائمة بتفتح من الشمال، بارتفاع الشاشة، وفيها زرار إغلاق واحد بس
   ===================================================================== */
(function () {
  'use strict';

  var CSS = "header{position:relative;}\n.nav-toggle{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:2px solid #E4DBF7;border-radius:10px;background:#fff;color:#4C1D95;cursor:pointer;padding:0;flex:0 0 auto;}\n.nav-toggle:hover{border-color:#4C1D95;background:#F7F3FF;}\n.tb-overlay{position:fixed;inset:0;background:rgba(20,10,40,.5);opacity:0;visibility:hidden;transition:opacity .25s ease,visibility .25s ease;z-index:9400;}\n.tb-overlay.tb-on{opacity:1;visibility:visible;}\n.tb-drawer{position:fixed !important;top:0 !important;left:0 !important;right:auto !important;bottom:auto !important;width:min(340px,86vw) !important;height:100vh !important;height:100dvh !important;max-height:none !important;overflow-y:auto;overflow-x:hidden;display:flex !important;flex-direction:column;justify-content:flex-start !important;align-items:stretch !important;gap:3px;background:linear-gradient(170deg,#4C1D95 0%,#3B1578 55%,#2B0F5C 100%) !important;border:none !important;border-radius:0 !important;box-shadow:18px 0 44px rgba(20,10,40,.34);padding:14px 12px 22px !important;margin:0 !important;z-index:9500;transform:translateX(-100%);visibility:hidden;transition:transform .26s ease,visibility .26s ease;}\n.tb-drawer.tb-on{transform:translateX(0);visibility:visible;}\n.tb-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 6px 14px;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,.16);flex:0 0 auto;}\n.tb-head span.tb-brand{font-size:18px;font-weight:800;color:#fff;letter-spacing:.6px;direction:ltr;display:inline-block;}\n.tb-head span.tb-brand::after{content:'.';color:#f49b36;margin-left:1px;}\n.tb-close{width:38px;height:38px;border-radius:50%;border:none;background:rgba(255,255,255,.15);color:#fff;font-size:20px;line-height:1;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;padding:0;transition:background .18s;}\n.tb-close:hover{background:rgba(255,255,255,.28);}\n.tb-drawer a{display:flex !important;flex-direction:row !important;direction:rtl !important;justify-content:flex-start !important;align-items:center;gap:11px;text-align:right !important;min-height:50px;padding:0 14px !important;border-radius:12px !important;color:#fff !important;text-decoration:none !important;font-size:15px !important;font-weight:700 !important;background:none !important;border:none !important;white-space:normal !important;flex:0 0 auto;letter-spacing:.2px;transition:background .16s;}\n.tb-drawer a::before,.tb-drawer a::marker{display:none !important;content:none !important;}\n.tb-drawer a:hover,.tb-drawer a:active{background:rgba(255,255,255,.13) !important;}\n.tb-drawer a.tb-active{background:rgba(255,255,255,.19) !important;}\n.tb-drawer a.tb-active::after{content:'';width:3px;height:22px;border-radius:2px;background:#f49b36;margin-left:auto;flex:0 0 auto;}\n.tb-ic{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;flex:0 0 auto;opacity:.95;}\n.tb-ic svg{width:19px;height:19px;display:block;}\n.tb-drawer a.tb-logout,.tb-drawer a.nav-logout{color:#FFC078 !important;background:rgba(244,155,54,.14) !important;border:1px solid rgba(244,155,54,.34) !important;margin-top:4px;font-weight:800 !important;}\n.tb-drawer a.tb-logout:hover,.tb-drawer a.nav-logout:hover{background:rgba(244,155,54,.24) !important;}\n.tb-drawer .nav-sep,.tb-drawer .tb-sep{height:1px;background:rgba(255,255,255,.14);margin:9px 8px;flex:0 0 auto;}\n.tb-js header .close-x,.tb-js header .nav-close,.tb-js header .menu-close{display:none !important;}\nbody.tb-lock{overflow:hidden;}\n.tb-js #mainNav:not([data-tb]),.tb-js #siteMenu:not([data-tb]){visibility:hidden !important;}";

  var SITE = [
    { text: 'الرئيسية',    href: 'index.html',           keys: ['index.html', 'index.html#home', '#home'] },
    { text: 'خدماتنا',     href: 'index.html#services',   keys: ['index.html#services', '#services'] },
    { text: 'فنيين',       href: 'technicians.html',      keys: ['technicians.html'] },
    { text: 'من نحن',      href: 'index.html#about',      keys: ['index.html#about', '#about'] },
    { text: 'تواصل معنا',  href: 'index.html#contact',    keys: ['index.html#contact', '#contact'] }
  ];

  var menu = null;
  var toggle = null;
  var overlay = null;
  var closeBtn = null;

  function injectCss() {
    if (document.getElementById('tbCss')) return;
    var s = document.createElement('style');
    s.id = 'tbCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }


  var ICONS = {
    'الرئيسية': '<path d="M3 10.6 12 3l9 7.6"/><path d="M5.5 9.6V21h13V9.6"/>',
    'خدماتنا': '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
    'فنيين': '<path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4.6 16.4a1.5 1.5 0 0 0 0 2.1l.9.9a1.5 1.5 0 0 0 2.1 0l4.7-4.7a4 4 0 0 0 5.4-5.4l-2.4 2.4-1.9-1.9 2.4-2.4z"/>',
    'من نحن': '<circle cx="12" cy="12" r="9"/><path d="M12 10.4V17"/><path d="M12 7.4v.2"/>',
    'تواصل معنا': '<path d="M21 15.5V19a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3h3.5a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L9.5 10.9a14 14 0 0 0 3.6 3.6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    'ملفي': '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    'الإشعارات': '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    'تسجيل خروج': '<path d="M9.5 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4.5"/><path d="M16 16.5l4.5-4.5L16 7.5"/><path d="M20.5 12H9"/>'
  };

  function svgFor(txt) {
    var d = ICONS[txt];
    if (!d) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }

  function decorate() {
    if (!menu) return;
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      var t = String(a.textContent || '').trim();
      var d = ICONS[t] ? t : (isLogout(a) ? 'تسجيل خروج' : '');
      if (d && !a.querySelector('.tb-ic')) {
        var ic = document.createElement('span');
        ic.className = 'tb-ic';
        ic.innerHTML = svgFor(d);
        a.insertBefore(ic, a.firstChild);
      }
      var href = String(a.getAttribute('href') || '');
      var parts = href.split('#');
      var f = (parts[0].split('/').pop() || here).toLowerCase();
      var hash = location.hash || '';
      var target = parts[1] ? '#' + parts[1] : '';
      var isHere;
      if (!href || href === '#' || a.id === 'navPush') {
        isHere = false;
      } else if (href.charAt(0) === '#') {
        isHere = (target === hash) || (!hash && target === '#home');
      } else {
        isHere = (f === here) && (!target || target === hash);
      }
      if (isHere) a.classList.add('tb-active'); else a.classList.remove('tb-active');
    });
  }

  function normKey(href) {
    var h = String(href || '').trim();
    var hash = '';
    var i = h.indexOf('#');
    if (i >= 0) { hash = h.slice(i); h = h.slice(0, i); }
    var file = h.split('/').pop();
    if (!file) file = 'index.html';
    return file + hash;
  }

  function isLogout(a) {
    var cls = String(a.className || '');
    var id = String(a.id || '');
    return /logout/i.test(cls) || /logout/i.test(id);
  }

  function sep() {
    var d = document.createElement('div');
    d.className = 'tb-sep';
    return d;
  }

  function makePushLink() {
    var a = document.createElement('a');
    a.href = '#';
    a.id = 'navPush';
    a.textContent = 'الإشعارات';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var b = document.getElementById('pushEnable');
      if (b) b.click();
      setTimeout(close, 120);
    });
    return a;
  }

  function normalize() {
    var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
    var logout = null;
    var push = null;
    var byKey = {};

    links.forEach(function (a) {
      if (a.id === 'navPush') { push = a; return; }
      if (isLogout(a)) { logout = a; return; }
      byKey[normKey(a.getAttribute('href'))] = a;
    });

    var ordered = [];
    SITE.forEach(function (it) {
      var found = null;
      it.keys.forEach(function (k) { if (!found && byKey[k]) found = byKey[k]; });
      if (found) {
        found.textContent = it.text;
        ordered.push(found);
        delete byKey[normKey(found.getAttribute('href'))];
      } else {
        var a = document.createElement('a');
        a.href = it.href;
        a.textContent = it.text;
        ordered.push(a);
      }
    });

    var rest = Object.keys(byKey).map(function (k) { return byKey[k]; })
      .filter(function (a) { return a && a.parentNode; });

    Array.prototype.slice.call(menu.querySelectorAll('a, .tb-sep, .nav-sep')).forEach(function (n) {
      if (n.parentNode === menu) menu.removeChild(n);
    });

    ordered.forEach(function (a) { menu.appendChild(a); });
    rest.forEach(function (a) { menu.appendChild(a); });

    if (!push) push = makePushLink();
    menu.appendChild(sep());
    menu.appendChild(push);
    if (logout) {
      menu.appendChild(sep());
      menu.appendChild(logout);
    }

    decorate();
  }

  function close() {
    if (!menu) return;
    menu.classList.remove('tb-on');
    if (overlay) overlay.classList.remove('tb-on');
    document.body.classList.remove('tb-lock');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function open() {
    if (!menu) return;
    menu.classList.add('tb-on');
    if (overlay) overlay.classList.add('tb-on');
    document.body.classList.add('tb-lock');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    menu.scrollTop = 0;
  }

  function build() {
    if (menu && menu.getAttribute('data-tb') === '1') return true;

    menu = document.getElementById('mainNav') || document.getElementById('siteMenu');
    toggle = document.getElementById('navToggle');
    if (!menu || !toggle) return false;
    if (menu.getAttribute('data-tb') === '1') return true;

    menu.setAttribute('data-tb', '1');
    injectCss();
    menu.classList.add('tb-drawer');

    overlay = document.createElement('div');
    overlay.className = 'tb-overlay';
    overlay.id = 'tbOverlay';
    document.body.appendChild(overlay);

    var head = document.createElement('div');
    head.className = 'tb-head';
    var lbl = document.createElement('span');
    lbl.className = 'tb-brand';
    lbl.textContent = 'REPAIR';
    closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'tb-close';
    closeBtn.setAttribute('aria-label', 'إغلاق القائمة');
    closeBtn.innerHTML = '&times;';
    head.appendChild(lbl);
    head.appendChild(closeBtn);
    menu.insertBefore(head, menu.firstChild);

    normalize();

    Array.prototype.slice.call(menu.querySelectorAll('.tb-close, .nav-close, .menu-close, .close-x')).forEach(function (n) {
      if (n !== closeBtn) n.parentNode.removeChild(n);
    });

    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      if (menu.classList.contains('tb-on')) close(); else open();
    });
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    Array.prototype.forEach.call(menu.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () { setTimeout(close, 80); });
    });

    anchorBell();
    watchBell();

    // لو صفحة ضافت لينك بعد التحميل (زي «ملفي») تعيد ترتيب القائمة
    window.__tbNormalize = function () { if (menu) normalize(); };

    return true;
  }

  function anchorBell() {
    var holder = document.querySelector('.header-actions');
    if (!holder) return;
    var bell = holder.querySelector('.bell-btn, #bellBtn, .notif-bell, #notifBell');
    var tg = document.getElementById('navToggle');
    if (!bell || !tg || tg.parentNode !== holder) return;
    var push = holder.querySelector('#pushEnable');
    if (push && push.nextElementSibling !== bell) holder.insertBefore(push, bell);
    if (bell.nextElementSibling !== tg) holder.insertBefore(bell, tg);
  }

  function watchBell() {
    var holder = document.querySelector('.header-actions');
    if (!holder || typeof MutationObserver === 'undefined') return;
    var mo = new MutationObserver(function () { anchorBell(); });
    mo.observe(holder, { childList: true });
    window.addEventListener('resize', anchorBell);
  }

  function boot() {
    if (build()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (build() || tries > 12) clearInterval(t);
    }, 400);
  }

  try {
    if (document.documentElement) document.documentElement.className += ' tb-js';
  } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
