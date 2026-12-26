/* =====================================================================
   REPAIR — الشريط العلوي الموحّد + قائمة التلات شرط
   - نفس القائمة في كل الصفحات: الرئيسية · خدماتنا · فنيين · من نحن · تواصل معنا
     + ملفي + الإشعارات + تسجيل خروج
   - القائمة بتفتح من الشمال، بارتفاع الشاشة، وفيها زرار إغلاق واحد بس
   ===================================================================== */
(function () {
  'use strict';

  var CSS = "header{position:relative;}\n.nav-toggle{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:2px solid #E4DBF7;border-radius:10px;background:#fff;color:#4C1D95;cursor:pointer;padding:0;flex:0 0 auto;}\n.nav-toggle:hover{border-color:#4C1D95;background:#F7F3FF;}\n.tb-overlay{position:fixed;inset:0;background:rgba(20,10,40,.5);opacity:0;visibility:hidden;transition:opacity .25s ease,visibility .25s ease;z-index:9400;}\n.tb-overlay.tb-on{opacity:1;visibility:visible;}\n.tb-drawer{position:fixed !important;top:0 !important;left:0 !important;right:auto !important;bottom:auto !important;width:min(340px,86vw) !important;height:100vh !important;height:100dvh !important;max-height:none !important;overflow-y:auto;overflow-x:hidden;display:flex !important;flex-direction:column !important;flex-wrap:nowrap !important;justify-content:flex-start !important;align-items:stretch !important;gap:3px;background:linear-gradient(170deg,#4C1D95 0%,#3B1578 55%,#2B0F5C 100%) !important;border:none !important;border-radius:0 !important;box-shadow:18px 0 44px rgba(20,10,40,.34);padding:14px 12px 22px !important;margin:0 !important;z-index:9500;transform:translateX(-100%);visibility:hidden;transition:transform .26s ease,visibility .26s ease;}\n.tb-drawer.tb-on{transform:translateX(0);visibility:visible;}\n.tb-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 6px 14px;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,.16);flex:0 0 auto;}\n.tb-head .tb-brand{font-size:18px;font-weight:800;color:#fff;letter-spacing:.6px;direction:ltr;display:inline-block;text-decoration:none !important;cursor:pointer;}\n.tb-drawer a.tb-brand{display:inline-block !important;width:auto !important;min-height:0 !important;padding:0 !important;margin:0 !important;background:none !important;border:none !important;gap:0 !important;font-size:18px !important;font-weight:800 !important;letter-spacing:.6px !important;text-decoration:none !important;line-height:1.2;}\n.tb-drawer a.tb-brand:hover,.tb-drawer a.tb-brand:active{background:none !important;}\na.tb-logo-link{text-decoration:none !important;cursor:pointer;}\na.tb-logo-link:hover,a.tb-logo-link:active,a.tb-logo-link:focus{text-decoration:none !important;}\nhtml.tb-sticky header{position:fixed !important;top:0 !important;left:0 !important;right:0 !important;width:100% !important;z-index:9200 !important;transform:translateY(0);transition:transform .2s ease,box-shadow .2s ease;will-change:transform;box-shadow:0 4px 16px rgba(20,10,40,.07);}\nhtml.tb-sticky.tb-hdr-hide header{transform:translateY(-102%) !important;box-shadow:none;}\nhtml.tb-sticky body.tb-lock header{transform:translateY(0) !important;}\n.tb-hdr-space{display:block;width:100%;height:0;margin:0;padding:0;border:0;}\nhtml:not(.tb-ready) #mainNav,html:not(.tb-ready) #siteMenu{visibility:hidden !important;}\nhtml.tb-noanim .tb-drawer,html.tb-noanim .tb-overlay,html.tb-noanim header{transition:none !important;}\n.tb-drawer a.tb-acc{display:flex !important;flex-direction:row !important;align-items:center !important;gap:11px !important;width:auto !important;min-height:0 !important;padding:10px 12px !important;margin:2px 2px 12px !important;border-radius:14px !important;background:rgba(255,255,255,.12) !important;border:1px solid rgba(255,255,255,.18) !important;text-decoration:none !important;flex:0 0 auto !important;}\n.tb-drawer a.tb-acc:hover,.tb-drawer a.tb-acc:active{background:rgba(255,255,255,.2) !important;}\n.tb-acc .tb-acc-av{width:40px;height:40px;border-radius:50%;background:#f49b36;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;line-height:1;padding-bottom:2px;box-sizing:border-box;overflow:hidden;flex:0 0 auto;}\n.tb-acc .tb-acc-av img{width:100%;height:100%;object-fit:cover;display:block;}\n.tb-acc .tb-acc-tx{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0;text-align:right;}\n.tb-acc .tb-acc-tx b{font-size:14.5px;font-weight:800;color:#fff !important;display:flex;align-items:center;gap:6px;min-width:0;width:auto;max-width:none;overflow:visible;}.tb-acc .tb-acc-name{flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;}.tb-acc .vrf{flex:0 0 auto;}\n.tb-acc .tb-acc-tx small{font-size:11.5px;color:rgba(255,255,255,.78) !important;font-weight:600;}.tb-acc .tb-acc-id{display:none;align-items:center;gap:6px;font-size:11.5px;font-weight:800;color:#FFD9AE !important;letter-spacing:.4px;direction:ltr;}.tb-acc .tb-acc-id.on{display:flex;}.tb-acc .tb-acc-id .cp{border:none;background:rgba(255,255,255,.18);color:#fff;border-radius:7px;padding:1px 6px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;line-height:1.6;}\n.tb-acc .tb-acc-ch{margin-inline-start:auto;width:18px;height:18px;color:rgba(255,255,255,.72);flex:0 0 auto;}\n.tb-acc .tb-acc-ch svg{width:18px;height:18px;display:block;}\n.tb-head span.tb-brand::after{content:'.';color:#f49b36;margin-left:1px;}\n.tb-close{width:38px;height:38px;border-radius:50%;border:none;background:rgba(255,255,255,.15);color:#fff;font-size:20px;line-height:1;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;padding:0;transition:background .18s;}\n.tb-close:hover{background:rgba(255,255,255,.28);}\n.tb-drawer>a,.tb-drawer>div{flex:0 0 auto !important;width:100% !important;box-sizing:border-box;}\n.tb-drawer a{display:flex !important;flex-direction:row !important;direction:rtl !important;justify-content:flex-start !important;align-items:center;gap:11px;text-align:right !important;width:100% !important;box-sizing:border-box;min-height:50px;padding:0 14px !important;border-radius:12px !important;color:#fff !important;text-decoration:none !important;font-size:15px !important;font-weight:700 !important;background:none !important;border:none !important;white-space:normal !important;flex:0 0 auto;letter-spacing:.2px;transition:background .16s;}\n.tb-drawer a::before,.tb-drawer a::marker{display:none !important;content:none !important;}\n.tb-drawer a:hover,.tb-drawer a:active{background:rgba(255,255,255,.13) !important;}\n.tb-drawer a.tb-active{background:rgba(255,255,255,.19) !important;}\n.tb-drawer a.tb-active::after{content:'';width:3px;height:22px;border-radius:2px;background:#f49b36;margin-left:auto;flex:0 0 auto;}\n.vrf{cursor:pointer;}\n.tb-ic{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;flex:0 0 auto;opacity:.95;}\n.tb-ic svg{width:19px;height:19px;display:block;}\n.tb-drawer a.tb-logout,.tb-drawer a.nav-logout{color:#FFC078 !important;background:rgba(244,155,54,.14) !important;border:1px solid rgba(244,155,54,.34) !important;margin-top:4px;font-weight:800 !important;}\n.tb-drawer a.tb-logout:hover,.tb-drawer a.nav-logout:hover{background:rgba(244,155,54,.24) !important;}\n.tb-drawer .nav-sep,.tb-drawer .tb-sep{height:1px;background:rgba(255,255,255,.14);margin:9px 8px;flex:0 0 auto;}\n.tb-js header .close-x,.tb-js header .nav-close,.tb-js header .menu-close{display:none !important;}\nbody.tb-lock{overflow:hidden;}\n.tb-js #mainNav:not([data-tb]),.tb-js #siteMenu:not([data-tb]){visibility:hidden !important;}\n@keyframes tbLogoOn{0%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}11%{filter:brightness(1.42) saturate(1.15) drop-shadow(0 0 18px rgba(244,155,54,.9));opacity:1}50%{filter:brightness(1.42) saturate(1.15) drop-shadow(0 0 18px rgba(244,155,54,.9));opacity:1}100%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}}\n@keyframes tbLogoLoop{0%,74%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}86%{filter:brightness(1.3) saturate(1.1) drop-shadow(0 0 16px rgba(244,155,54,.8));opacity:1}100%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}}\nhtml:not([data-logo-motion='loop']) header .logo,html:not([data-logo-motion='loop']) header a.logo,html:not([data-logo-motion='loop']) .tb-drawer .tb-brand{animation:tbLogoOn 2.6s ease-in-out 1 both;transform-origin:center;}\nhtml[data-logo-motion='loop'] header .logo,html[data-logo-motion='loop'] header a.logo,html[data-logo-motion='loop'] .tb-drawer .tb-brand{animation:tbLogoLoop 9s ease-out infinite;transform-origin:center;}\nheader .logo img,header a.logo img{display:block;max-height:100%;}\n@media (prefers-reduced-motion: reduce){header .logo,header a.logo,.tb-drawer .tb-brand{animation:none !important;}}";

  var SITE = [
    { text: 'الرئيسية',    href: 'index.html',           keys: ['index.html', 'index.html#home', '#home'] },
    { text: 'شركائنا',     href: 'index.html#technicians', keys: ['index.html#technicians', '#technicians'] },
    { text: 'فنيين',       href: 'technicians.html',      keys: ['technicians.html'] },
    { text: 'من نحن',      href: 'index.html#about',      keys: ['index.html#about', '#about'] },
    { text: 'تواصل معنا',  href: 'index.html#contact',    keys: ['index.html#contact', '#contact'] }
  ];

  var menu = null;
  var LAST_ROLE = '';   // آخر دور معروف (tech / center_tech / customer / admin) — بيستخدمه بند «طلباتي»
  var DYN = [];   // بنود القائمة اللي بتتضاف من لوحة الأدمن (جدول nav_links)
  var DRAWER_HIDE = { 'الرسائل': 1, 'الخدمات': 1, 'خدماتنا': 1 };   // دول في البار السفلي بس
  var NAV = null;  // كل بنود القائمة من الجدول (أساسي + مضاف). null = استخدم القائمة الثابتة
  var lastOrder = '';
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
    'شركائنا': '<circle cx="8.5" cy="9" r="3.2"/><circle cx="16.2" cy="10" r="2.6"/><path d="M2.6 19.4a6 6 0 0 1 11.8 0"/><path d="M15 19.4a5 5 0 0 1 6.4-3.1"/>',
    'من نحن': '<circle cx="12" cy="12" r="9"/><path d="M12 10.4V17"/><path d="M12 7.4v.2"/>',
    'تواصل معنا': '<path d="M21 15.5V19a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3h3.5a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L9.5 10.9a14 14 0 0 0 3.6 3.6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    'دعوة': '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8 15.7 6.3"/><path d="M8.3 13.2l7.4 4.5"/>',
    'ملفي': '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    'الإشعارات': '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    'تسجيل خروج': '<path d="M9.5 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4.5"/><path d="M16 16.5l4.5-4.5L16 7.5"/><path d="M20.5 12H9"/>',
    'فعّل الإشعارات': '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    '__link': '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.3 6.5"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    'طلباتي كعميل': '<path d="M8 6h11"/><path d="M8 12h11"/><path d="M8 18h11"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>',
    'الرسائل': '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.4 9.4 0 0 1-3.9-.8L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/>',
    'ساحة الطلبات': '<path d="M3 10.5v3a1.2 1.2 0 0 0 1.2 1.2H6l6 4.3V5.9L6 10.2H4.2A1.2 1.2 0 0 0 3 11.4z"/><path d="M16.2 8.6a5 5 0 0 1 0 6.8"/><path d="M19 6a9 9 0 0 1 0 12"/>'
  };

  /* الإملاء بيتغير من صفحة لصفحة (شركاؤنا / شركائنا) — بنوحّد الحروف قبل ما ندور على الأيقونة */
  function iconKey(txt) {
    var t = String(txt || '').trim();
    if (ICONS[t]) return t;
    var a = t.replace(/ؤ/g, 'ئ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
    if (ICONS[a]) return a;
    var b = t.replace(/ئ/g, 'ؤ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
    if (ICONS[b]) return b;
    return '';
  }

  function svgFor(txt) {
    var d = ICONS[txt] || ICONS[iconKey(txt)];
    if (!d) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }

  // بند من لوحة الأدمن: نفس شكل بنود القائمة بالظبط، وأيقونة لينك لو مالوش أيقونة خاصة
  function dynAnchor(it) {
    var a = document.createElement('a');
    a.className = 'tb-dyn';
    a.setAttribute('data-navlink', '1');

    var label = String(it.label || '').trim();
    var url = String(it.url || '').trim();
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var onIndex = (here === '' || here === 'index.html');

    var href = url;
    if (url.charAt(0) === '#') {
      href = onIndex ? url : ('index.html' + url);
    } else if (url.indexOf('index.html#') === 0) {
      var h = url.split('#')[1];
      href = (onIndex && h) ? ('#' + h) : url;
    }
    a.setAttribute('href', href);
    if (/^https?:\/\//i.test(url)) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }

    var ic = document.createElement('span');
    ic.className = 'tb-ic';
    ic.innerHTML = svgFor(iconKey(label) || '__link');
    a.appendChild(ic);
    a.appendChild(document.createTextNode(label));
    return a;
  }

  // بنجيب البنود مرة واحدة. لو الجدول مش موجود أو فاضي أو الطلب فشل، القائمة بتفضل زي ما هي.
  // «تواصل معنا»: لو الأدمن حاطط لينك تواصل في اللوحة (contact_links)، الدرج بياخده
  // بدل #contact. الأحدث id هو اللي بيفوز (نفس منطق index.html)، ولو مفيش ولا لينك فعّال بيفضل #contact.
  var CONTACT_URL = '';

  function applyContactHref() {
    if (!CONTACT_URL || !menu) return;
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      var t = String(a.textContent || '').trim();
      var h = String(a.getAttribute('href') || '').trim();
      var isContact = (t === 'تواصل معنا') || (h === '#contact') || (h === 'index.html#contact');
      if (!isContact) return;
      if (h === CONTACT_URL) return;
      a.setAttribute('href', CONTACT_URL);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
  }

  function loadContactLink() {
    var c = null;
    try { c = (typeof supabaseClient !== 'undefined' && supabaseClient) ? supabaseClient : window.supabaseClient; } catch (e) {}
    if (!c || !c.from) return;
    try {
      c.from('contact_links')
        .select('id,label,url,is_active')
        .order('sort_order', { ascending: true })
        .then(function (res) {
          if (!res || res.error || !Array.isArray(res.data)) return;
          var first = res.data
            .filter(function (x) { return x && x.is_active !== false && x.url; })
            .sort(function (a, b) { return (b.id || 0) - (a.id || 0); })[0];
          if (!first) return;
          CONTACT_URL = String(first.url);
          applyContactHref();
        }, function () {});
    } catch (e) {}
  }

  function loadNavLinks() {
    var c = null;
    try { c = (typeof supabaseClient !== 'undefined' && supabaseClient) ? supabaseClient : window.supabaseClient; } catch (e) {}
    if (!c || !c.from) return;
    try {
      c.from('nav_links')
        .select('label,url,sort_order,is_active,builtin_key')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .then(function (res) {
          // لو الجدول مش موجود أو الطلب فشل: بنسيب القائمة الثابتة زي ما هي.
          // لو الجدول موجود ورجّع صفر بنود ظاهرة، يبقى هو عايز كده: مفيش بنود خالص.
          if (!res || res.error || !Array.isArray(res.data)) return;
          NAV = res.data.filter(function (r) { return r && r.label && r.url; });
          if (menu) normalize();
        }, function () {});
    } catch (e) {}
  }

  // أي بند بيوصّل لقسم جوه الرئيسية (شركائنا): من الرئيسية قفزة داخل الصفحة،
  // ومن أي صفحة تانية على index.html#...
  function fixHashHrefs() {
    if (!menu) return;
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var onIndex = (here === '' || here === 'index.html');
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      var t = String(a.textContent || '').trim();
      var hit = null;
      SITE.forEach(function (it) { if (it.text === t && it.href.indexOf('#') !== -1) hit = it; });
      if (!hit) return;
      var hash = hit.href.split('#')[1];
      a.setAttribute('href', onIndex ? ('#' + hash) : hit.href);
    });
  }

  function decorate() {
    if (!menu) return;
    fixHashHrefs();
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      // اللوجو وصف الحساب مش بنود في القائمة: مينفعش ياخدوا خلفية «الصفحة الحالية»
      if (String(a.className || '').indexOf('tb-brand') !== -1) { a.classList.remove('tb-active'); return; }
      if (String(a.className || '').indexOf('tb-acc') !== -1) { a.classList.remove('tb-active'); return; }
      var t = String(a.textContent || '').trim();
      var d = iconKey(t) || (isLogout(a) ? 'تسجيل خروج' : '');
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
        // البنود اللي بتشاور على أقسام جوه الرئيسية متتعلّمش غير لما نكون واقفين عليها
        if (target === '#technicians' || target === '#referral') isHere = (hash === target);
      } else {
        isHere = (f === here) && (!target || target === hash);
      }
      if (isHere) a.classList.add('tb-active'); else a.classList.remove('tb-active');
    });
  }

  function linkLogo() {
    var logos = document.querySelectorAll('header .logo, .site-header .logo');
    Array.prototype.forEach.call(logos, function (el) {
      if (!el || el.tagName === 'A' || el.__tbLogo) return;
      var a = document.createElement('a');
      a.className = (el.className ? el.className + ' ' : '') + 'tb-logo-link';
      a.href = 'index.html';
      a.setAttribute('aria-label', 'REPAIR');
      a.innerHTML = el.innerHTML;
      a.__tbLogo = '1';
      // branding.js بيراقب [data-brand] — لازم ينقله للعنصر الجديد وإلا بيرسم اللوجو تاني
      if (el.getAttribute && el.getAttribute('data-brand')) a.setAttribute('data-brand', el.getAttribute('data-brand'));
      if (el.className && String(el.className).indexOf('brand-cached') !== -1) a.className += ' brand-cached';
      if (el.parentNode) el.parentNode.replaceChild(a, el);
    });
  }

  /* ===== هيدر بيختفي مع النزول وبيرجع أول ما تطلع ===== */
  function stickyHeader() {
    if (window.REPAIR_NO_STICKY) return;   // صفحات اللوحة بتوقف اللزق بنفسها
    var hdr = document.querySelector('header');
    if (!hdr || hdr.__tbSticky) return;
    hdr.__tbSticky = '1';

    var root = document.documentElement;
    root.className += ' tb-sticky';

    var spacer = document.createElement('div');
    spacer.className = 'tb-hdr-space';
    if (hdr.parentNode) hdr.parentNode.insertBefore(spacer, hdr.nextSibling);

    function measure() {
      var h = hdr.offsetHeight || 0;
      spacer.style.height = h + 'px';
      root.style.scrollPaddingTop = h + 'px';
    }
    measure();
    window.addEventListener('resize', measure);
    if (window.MutationObserver) {
      try { new MutationObserver(measure).observe(hdr, { childList: true, subtree: true, attributes: true }); } catch (e) {}
    }
    setTimeout(measure, 300);
    setTimeout(measure, 1200);

    var TOP = 90;        // قريب من أول الصفحة: يفضل ظاهر دايماً
    var DOWN = 6;        // لازم ينزل شوية قبل ما يختفي
    var UP = 2;          // طلوع بسيط جداً يرجّعه
    var lastY = window.pageYOffset || root.scrollTop || 0;
    var tick = false;

    function show() { root.classList.remove('tb-hdr-hide'); }
    function hide() { root.classList.add('tb-hdr-hide'); }

    function update() {
      tick = false;
      if (document.body.classList.contains('tb-lock')) { show(); return; }
      var y = window.pageYOffset || root.scrollTop || 0;
      var d = y - lastY;
      if (y <= TOP) { show(); }
      else if (d >= DOWN) { hide(); }
      else if (d <= -UP) { show(); }
      lastY = y;
    }

    window.addEventListener('scroll', function () {
      if (tick) return;
      tick = true;
      var ran = false;
      var run = function () { if (ran) return; ran = true; update(); };
      if (window.requestAnimationFrame) window.requestAnimationFrame(run);
      setTimeout(run, 80); // احتياطي لو الـrAF متأخر أو المتصفح موقّفه
    }, { passive: true });

    window.addEventListener('load', measure);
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

  /* الإشعارات بقت من الجرس اللي في الهيدر — اللي يفضل في القائمة هو
     «فعّل الإشعارات» وبيظهر بس لو الإذن لسه متفعّلش. */
  function pushGranted() {
    try { return !!(window.Notification && window.Notification.permission === 'granted'); }
    catch (e) { return false; }
  }

  function makePushLink() {
    var a = document.createElement('a');
    a.href = '#';
    a.id = 'navPush';
    a.textContent = 'فعّل الإشعارات';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var b = document.getElementById('pushEnable');
      if (b) b.click();
      else if (window.Notification && window.Notification.requestPermission) {
        try { window.Notification.requestPermission(); } catch (err) {}
      }
      setTimeout(close, 120);
    });
    return a;
  }

  var PROFILE_RE = /(^|\/)(cust-profile|profile|tech-profile)\.html/i;
  var profileHref = (window.REPAIR_PROFILE_HREF || 'cust-profile.html');

  function isProfile(a) {
    try { return PROFILE_RE.test(String(a.getAttribute('href') || '')); } catch (e) { return false; }
  }

  function initials(name) {
    var t = String(name || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    var ch = t.charAt(0);
    return /[A-Za-z\u0600-\u06FF]/.test(ch) ? ch : '';
  }

  function findProfileHref() {
    // الصفحة بتقول ملفها بنفسها (الفني profile.html، العميل cust-profile.html)
    if (window.REPAIR_PROFILE_HREF) return window.REPAIR_PROFILE_HREF;
    // لكل صفحة ملفها الصح — مش cust-profile دايماً
    var path = String(location.pathname || '').toLowerCase();
    if (path.indexOf('admin') !== -1 || path.indexOf('center') !== -1) return 'index.html';
    if (path.indexOf('technician') !== -1) return 'profile.html';
    if (path.indexOf('tech-profile') !== -1) return 'technicians.html';
    if (path.indexOf('customer') !== -1) return 'cust-profile.html';
    var a = document.querySelector('header .hdr-avatar, header a[href*="profile.html"]');
    if (a) {
      var h = a.getAttribute('href') || '';
      if (h && !/^#/.test(h)) return h;
    }
    return profileHref || 'cust-profile.html';
  }

  // الجلسة المحفوظة في المتصفح — بنقراها على طول من غير أي طلب شبكة،
  // عشان صف الحساب ما يفضلش «حسابي» لو getSession اتأخر أو فشل.
  function cachedUser() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('-auth-token') === -1) continue;
        var v = JSON.parse(localStorage.getItem(k) || 'null');
        var u = (v && v.user) || (v && v.currentSession && v.currentSession.user) || null;
        if (u && u.id) return u;
      }
    } catch (e) {}
    return null;
  }

  /* «طلباتي» في الشريط الجانبي — للفني بس (الفني بيقدر يطلب زي العميل)، والعميل عنده الزرار فوق */
  function ensureMyOrders() {
    if (!menu) return;
    var role = LAST_ROLE || '';
    var isTech = (role === 'tech' || role === 'center_tech');
    var ex = menu.querySelector('a[data-tb-myorders]');
    if (!isTech) {
      if (ex && ex.parentNode) ex.parentNode.removeChild(ex);
      return;
    }
    if (ex) return;
    var a = document.createElement('a');
    a.setAttribute('data-tb-myorders', '1');
    a.setAttribute('href', 'customer.html');
    var ic = document.createElement('span');
    ic.className = 'tb-ic';
    ic.innerHTML = svgFor('طلباتي كعميل');
    a.appendChild(ic);
    a.appendChild(document.createTextNode('طلباتي'));
    var home = null;
    Array.prototype.slice.call(menu.querySelectorAll('a')).some(function (x) {
      if (String(x.textContent || '').trim().indexOf('الرئيسية') === 0) { home = x; return true; }
      return false;
    });
    if (home && home.parentNode) menu.insertBefore(a, home.nextSibling);
    else menu.appendChild(a);
  }

  function buildAccount() {
    if (!menu) return;
    // الكارت بيظهر في كل الصفحات — وفي اللوحة وصفحة المركز بيودّي على نفس اللوحة
    var pth = String(location.pathname || '').toLowerCase();
    var isAdminPage = pth.indexOf('admin') !== -1;
    var isCenterPage = (pth.indexOf('center') !== -1 && pth.indexOf('center-') === -1);
    var accHref = isAdminPage ? 'admin.html' : (isCenterPage ? 'center.html' : findProfileHref());
    var accLabel = isAdminPage ? 'لوحة الإدارة' : (isCenterPage ? 'لوحة المركز' : 'الملف الشخصي');
    var row = menu.querySelector('.tb-acc');
    // رسمة واحدة بس: أي نداء تاني (retry أو normalize) ما بيعيدش الرسم
    if (row && row.__tbPainted) {
      row.setAttribute('href', accHref);
      return;
    }
    if (!row) {
      row = document.createElement('a');
      row.className = 'tb-acc';
      row.innerHTML = '<span class="tb-acc-av"></span>' +
        '<span class="tb-acc-tx"><b><span class="tb-acc-name"></span></b><span class="tb-acc-id"></span><small>' + accLabel + '</small></span>';
      var head = menu.querySelector('.tb-head');
      if (head && head.nextSibling) menu.insertBefore(row, head.nextSibling);
      else if (head) menu.appendChild(row);
      else menu.insertBefore(row, menu.firstChild);
    }
    row.setAttribute('href', accHref);

    /* ذاكرة قصيرة للصف: نفس الاسم والصورة والعلامة في كل صفحة،
       ومن غير ما نستنى الشبكة كل مرة. مفتاحها الحساب نفسه. */
    var ACC_KEY = 'repair:acc:v1';
    function readCache(u) {
      try {
        var o = JSON.parse(localStorage.getItem(ACC_KEY) || 'null');
        if (o && u && String(o.id) === String(u.id) && o.name) return o;
      } catch (e) {}
      return null;
    }
    function writeCache(rec) {
      try { localStorage.setItem(ACC_KEY, JSON.stringify(rec)); } catch (e) {}
    }
    function hideRow() {
      row.style.visibility = 'hidden';
      row.style.display = 'none';
      row.removeAttribute('aria-busy');
    }
    /* الاسم من بيانات الحساب المحفوظة — بس لو اسم حقيقي (مش رقم ولا إيميل) */
    function metadataRecord(u) {
      var m = (u && u.user_metadata) || {};
      var n = String(m.full_name || m.name || m.display_name || '').trim();
      if (!n) return null;
      return { name: n, photo: m.avatar_url || '' };
    }
    /* رسمة واحدة للصف: نفس الداتا = مش بنعيد الرسم */
    var accKey = '';
    function applyRecord(u, rec, role) {
      if (!rec || !String(rec.name || '').trim()) { hideRow(); return; }
      // الكود جزء من المفتاح — من غيره الصف المحفوظ في الكاش كان بيمنع رسم الـ ID
      var key = [rec.name, rec.photo || '', role || '', rec.code || ''].join('|');
      if (key === accKey) return;
      accKey = key;
      paint(rec.name, rec.photo, role);
      paintCode(rec.code);
      setChipUid(row.querySelector('.tb-acc-tx b'), u && u.id);
      writeCache({ id: u && u.id, name: rec.name, photo: rec.photo, role: role || '', verified: rec.verified === true, code: rec.code || '' });
      row.__tbPainted = true;
      row.style.display = '';
      row.style.visibility = '';
      row.removeAttribute('aria-busy');
      try { ensureMyOrders(); } catch (e) {}
    }

    var lastPaint = { name: '', photo: '', role: '' };
    var STAFF = '';   // 'admin' لو الحساب مالك أو مشرف (الاتنين ليهم نفس العلامة)

    var CP_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.5 15H5A1.5 1.5 0 0 1 3.5 13.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5"/></svg>';
    var CP_OK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9 17.5 20 6.5"/></svg>';

    function paintCode(code) {
      var el = row.querySelector('.tb-acc-id');
      if (!el) return;
      var val = String(code || '').trim();
      el.innerHTML = '';
      if (!val) { el.className = 'tb-acc-id'; return; }
      el.className = 'tb-acc-id on';
      var t = document.createElement('span');
      t.textContent = 'ID ' + val;
      el.appendChild(t);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cp';
      b.setAttribute('title', 'انسخ');
      b.setAttribute('aria-label', 'انسخ الـ ID');
      b.innerHTML = CP_ICON;
      b.style.cssText = 'background:none;border:none;padding:0;margin:0;display:inline-flex;align-items:center;cursor:pointer;color:inherit;opacity:.85;font-family:inherit;';
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        copyCode(val, b);
      });
      el.appendChild(b);

      // دبل كليك أو ضغطة مطولة على سطر الـ ID بينسخو
      if (!el.__cpWired) {
        el.__cpWired = true;
        el.addEventListener('dblclick', function (ev) {
          ev.preventDefault();
          copyCode(val, el.querySelector('.cp'));
        });
        var tmr = null;
        el.addEventListener('touchstart', function () {
          tmr = setTimeout(function () { copyCode(val, el.querySelector('.cp')); }, 550);
        }, { passive: true });
        ['touchend', 'touchmove', 'touchcancel'].forEach(function (evn) {
          el.addEventListener(evn, function () { if (tmr) { clearTimeout(tmr); tmr = null; } }, { passive: true });
        });
      }
    }

    function copyCode(val, btn) {
      copyText(val);
      if (!btn) return;
      btn.innerHTML = CP_OK;
      btn.style.color = '#7CE38B';
      setTimeout(function () { btn.innerHTML = CP_ICON; btn.style.color = ''; }, 1300);
    }

    function copyText(v) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v); return; }
      } catch (e) {}
      try {
        var ta = document.createElement('textarea');
        ta.value = v;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {}
    }

    function setChipUid(node, uid) {
      if (!node || uid == null) return;
      var ch = node.querySelector ? node.querySelector('.vrf') : null;
      if (ch) ch.setAttribute('data-vrf-uid', String(uid));
    }

    /* حالة التوثيق من نفس مصدر قايمة الفنيين: عمود verified في صف الفني/العميل.
       بتتنادى بعد الرسم، فلو الصف اتوثّق بعد آخر زيارة العلامة تظهر على طول. */
    function ensureBadge(u) {
      if (!u || !u.id || !window.vrfPaint) return;
      var b = row.querySelector('.tb-acc-tx b');
      if (!b) return;
      if (STAFF) return;                       // علامة الإدارة الذهبية اترسمت خلاص
      if (b.querySelector('.vrf')) { setChipUid(b, u.id); return; }
      lookupRow(u).then(function (rec) {
        var role = (rec && rec.verified === true) ? (rec.role || '') : '';
        if (!role) return;
        var bb = row.querySelector('.tb-acc-tx b');
        if (!bb) return;
        window.vrfPaint(bb, role, 'sm', true);
        setChipUid(bb, u.id);
        var cacheRec = readCache(u) || { id: u.id, name: String(bb.textContent || '').trim(), photo: '' };
        cacheRec.role = role;
        cacheRec.verified = true;
        writeCache(cacheRec);
      }).catch(function () {});
    }

    function paint(name, photo, role) {
      var av = row.querySelector('.tb-acc-av');
      var b = row.querySelector('.tb-acc-tx b');
      var nameEl = row.querySelector('.tb-acc-name');
      var label = String(name || '').trim();
      if (!label) { hideRow(); return; }
      lastPaint = { name: name, photo: photo, role: role || '' };
      LAST_ROLE = role || '';
      // الاسم في span لوحده (هو اللي بيتقصّر بثلاث نقط) والعلامة جنبه في <b> عمرها ما تتقص
      if (nameEl) nameEl.textContent = label;
      else if (b) b.textContent = label;
      // علامة التوثيق جنب الاسم (نفس خريطة verify-badge.js، مقاس صغير).
      // الدرج خلفيته غامقة، فالعلامة بتاخد قرص فاتح وراها عشان تبان.
      if (b && window.vrfPaint) {
        var r = STAFF || role || '';
        window.vrfPaint(b, r, 'sm', true);
      }
      if (!av) return;
      var ini = initials(label);
      if (!ini) {
        var ch = label.replace(/\s+/g, '').charAt(0);
        ini = ch || 'ح';
      }
      if (photo) {
        av.innerHTML = '<img alt="">';
        var img = av.querySelector('img');
        img.onerror = function () { av.textContent = ini; };
        img.src = photo;
      } else {
        av.textContent = ini;
      }
    }
    // الاسم الحقيقي: نفس مصدر الملف الشخصي (user_metadata). لو فاضي بندوّر
    // في جدول الحساب/العملاء/الفنيين، وبعدين الموبايل أو أول جزء من الإيميل. مش بنحط «؟» أبداً.
    function fromUser(u) {
      var m = (u && u.user_metadata) || {};
      var n = m.full_name || m.name || m.display_name || '';
      if (String(n).trim()) return String(n).trim();
      var ph = String(m.phone || '').replace(/\D/g, '');
      if (ph) return ph;
      var em = String((u && u.email) || '');
      if (em.indexOf('@') > 0) return em.split('@')[0];
      return 'حسابي';
    }

    // اسم واحد للشخص في كل الصفحات.
    // الترتيب: صف الفني (هو اللي بيكتبه في ملفه واللي العملاء بيشوفوه) →
    // صف العميل → اسم الحساب → الإيميل. مفيش اسم بيتغيّر مع الصفحة.
    // الصورة زي ما هي: صورة الفني لو له صف فني، وإلا صورة الحساب.
    // العلامة: متوثّق لو أي صف من صفوفه متوثّق.
    // supabaseClient معرّف بـ const، فهو مش على window — لازم نقراه بالاسم
    function sbClient() {
      try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
      return window.supabaseClient || null;
    }

    /* أرقام محتملة لنفس الموبايل: 01xxxxxxxxx، ومن غير كود الدولة، وآخر 11 رقم */
    function phoneVariants(u) {
      var m = (u && u.user_metadata) || {};
      var raw = String(m.phone || (u && u.phone) || '').replace(/\D/g, '');
      var out = [];
      function add(v) { if (/^01\d{9}$/.test(v) && out.indexOf(v) === -1) out.push(v); }
      add(raw);
      add(raw.slice(-11));
      if (raw.length > 11) add('0' + raw.slice(-10));
      return out;
    }

    function lookupRow(u) {
      var sb = sbClient();
      if (!sb) return Promise.resolve(null);

      function one(table, col, val) {
        try {
          return sb.from(table).select('*').eq(col, val).limit(1).then(function (r) {
            return (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
          }).catch(function () { return null; });
        } catch (e) { return Promise.resolve(null); }
      }

      // صفوف كتير قديمة user_id بتاعها فاضي، فالبحث بالحساب لوحده بيرجع «مفيش».
      // بنكمّل بالرقم (نفس رقم التسجيل) على صفوف لسه مش مربوطة بحساب.
      function byPhone(ph) {
        if (!ph || !ph.length) return Promise.resolve([null, null]);
        function q(table) {
          try {
            return sb.from(table).select('*').in('phone', ph).limit(1).then(function (r) {
              var row = (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
              return (row && !row.user_id) ? row : null;   // صف مربوط بحساب تاني مش بنلمسه
            }, function () { return null; });
          } catch (e) { return Promise.resolve(null); }
        }
        return Promise.all([q('technicians'), q('customers')]).then(function (r) {
          return [r[0], r[1]];
        }).catch(function () { return [null, null]; });
      }

      return Promise.all([
        one('technicians', 'user_id', u.id),
        one('customers', 'user_id', u.id),
        one('accounts', 'id', u.id)
      ]).then(function (res) {
        var t = res[0] || null, c = res[1] || null, a = res[2] || null;
        if (t || c) return [t, c, a];
        /* صفوف قديمة مش مربوطة بحساب: السيرفر بيرجّع صف صاحب الحساب نفسه بالرقم */
        try {
          return sb.rpc('my_profile_row').then(function (rr) {
            var d = (rr && !rr.error) ? rr.data : null;
            var row = d && d.row ? d.row : null;
            if (row) return [d.kind === 'technician' ? row : null, d.kind === 'customer' ? row : null, a];
            return byPhone(phoneVariants(u)).then(function (p) { return [p[0], p[1], a]; });
          }, function () {
            return byPhone(phoneVariants(u)).then(function (p) { return [p[0], p[1], a]; });
          });
        } catch (e) {
          return byPhone(phoneVariants(u)).then(function (p) { return [p[0], p[1], a]; });
        }
      }).then(function (res) {
        var t = res[0] || null, c = res[1] || null, a = res[2] || null;

        var techName = t ? String(t.full_name || '').trim() : '';
        var custName = c ? String(c.full_name || '').trim() : '';
        var accName = a ? String(a.full_name || '').trim() : '';

        var name = techName || custName || accName || '';
        var photo = (t && t.photo_url) ? t.photo_url : String(((u && u.user_metadata && u.user_metadata.avatar_url) || '') || '');
        var code = String((t && t.code) || (c && c.code) || (a && a.code) || '').trim();
        var role = t ? (t.center_id ? 'center_tech' : 'tech') : (c ? 'customer' : '');
        var verified = !!((t && t.verified === true) || (c && c.verified === true) || (a && a.verified === true));

        if (!name && !photo && !verified) return { name: '', photo: '', role: role, verified: false, table: '', code: code };
        return { name: name, photo: photo, role: role, verified: verified, table: t ? 'technicians' : (c ? 'customers' : 'accounts'), code: code };
      }).catch(function () { return null; });
    }

    // هل الحساب ده إدارة؟ بنسأل admin_roles: المالك والمشرف ليهم نفس العلامة الذهبية

    /* ===== رسم واحد للصف =====
       مفيش رسم من بيانات التسجيل وانت مستني القراءة: الصف بيفضل مستخفي
       (ومكانه محجوز بالـCSS فمفيش زحزحة)، ولما البيانات توصل بنرسم الاسم
       والصورة والعلامة مع بعض مرة واحدة.
       الاستثناء الوحيد: لو القراءة فشلت أو خدت أكتر من ٢.٥ ثانية، بنرسم
       من بيانات الحساب المحفوظة مرة واحدة وبنقفل. */
    var painted = false;
    // لو فيه نسخة محفوظة من نفس الحساب، الصف بيظهر بيها في نفس اللحظة (من غير أي انتظار)
    var earlyRec = readCache(cachedUser());
    if (earlyRec) { applyRecord(cachedUser(), earlyRec, earlyRec.role || ''); }
    else { row.style.visibility = 'hidden'; row.setAttribute('aria-busy', 'true'); }

    function finish(u, resolved, pubRole) {
      // الصف موجود بس من غير اسم؟ بناخد الاسم من بيانات الحساب — الكارت ما يختفيش
      if (resolved && !String(resolved.name || '').trim()) {
        var metaName = metadataRecord(u);
        if (metaName) { resolved.name = metaName.name; resolved.photo = resolved.photo || metaName.photo; }
      }
      var rec = resolved || readCache(u);
      var role = STAFF || (rec && rec.verified === true ? (rec.role || '') : '') || pubRole || '';
      if (!rec) {
        // مفيش قراءة ولا كاش: بنستخدم اسم الحساب المحفوظ، وبنحفظه عشان يثبت بعد كده
        var meta = metadataRecord(u);
        if (meta) { applyRecord(u, meta, role); return; }
        if (!row.__tbPainted) hideRow();
        return;
      }
      applyRecord(u, rec, role || (rec.role || ''));
    }

    // نفس المصدر اللي القوايم بتستخدمه (verify-badge: جدول الفنيين/العملاء + verified)
    function publicVerified(u) {
      if (!u) return Promise.resolve('');
      var id = String(u.id);
      var maps = (window.vrfMap)
        ? Promise.all([window.vrfMap('technicians', 'user_id'), window.vrfMap('customers', 'user_id')])
        : Promise.resolve([{}, {}]);
      return maps.then(function (m) {
        var t = m[0] || {}, c = m[1] || {};
        if (t[id]) return 'tech';
        if (c[id]) return 'customer';
        // الصفوف القديمة اللي user_id بتاعها فاضي: بنسأل بالرقم
        var ph = phoneVariants(u);
        var sb = sbClient();
        if (!ph.length || !sb || !sb.from) return '';
        function q(table) {
          try {
            var cols = 'user_id, verified, phone' + (table === 'technicians' ? ', center_id' : '');
            return sb.from(table).select(cols).in('phone', ph).limit(1)
              .then(function (r) {
                var row = (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
                return (row && !row.user_id && row.verified === true) ? row : null;
              }, function () { return null; });
          } catch (e) { return Promise.resolve(null); }
        }
        return Promise.all([q('technicians'), q('customers')]).then(function (r) {
          if (r[0]) return r[0].center_id ? 'center_tech' : 'tech';
          if (r[1]) return 'customer';
          return '';
        });
      }).catch(function () { return ''; });
    }

    function staffRole() {
      var sb = sbClient();
      if (!sb || !sb.rpc) return Promise.resolve('');
      return sb.rpc('admin_roles_me').then(function (r) {
        var v = (r && !r.error && typeof r.data === 'string') ? r.data : '';
        return (v === 'owner' || v === 'moderator') ? 'admin' : '';
      }).catch(function () { return ''; });
    }

    // أول حاجة: لو فيه نسخة محفوظة من نفس الحساب، الصف يظهر بيها على طول
    (function () {
      var cu = cachedUser();
      var cr = readCache(cu);
      if (cr) applyRecord(cu, cr, cr.role || '');
    })();

    function resolve() {
      var early = cachedUser();
      var sb = sbClient();
      var sess = Promise.resolve(early);
      if (sb && sb.auth && sb.auth.getSession) {
        sess = sb.auth.getSession().then(function (r) {
          return (r && r.data && r.data.session) ? r.data.session.user : early;
        }).catch(function () { return early; });
      }
      return sess.then(function (u) {
        if (!u) return null;
        var m = u.user_metadata || {};
        // الفني: «حسابي» لازم تفتح ملفه هو (profile.html) مش ملف العميل
        if (String(m.role || '').toLowerCase() === 'technician' && /cust-profile\.html/i.test(String(row.getAttribute('href') || ''))) {
          row.setAttribute('href', 'profile.html');
        }
        return Promise.all([lookupRow(u), staffRole(), publicVerified(u)]).then(function (res) {
          STAFF = res[1] || '';
          return { u: u, row: res[0], pub: res[2] || '' };
        });
      }).catch(function () { return null; });
    }

    var timedOut = false;
    var guard = setTimeout(function () {
      timedOut = true;
      if (row.__tbPainted) return;      // اترسم خلاص — مفيش داعي لأي رسم احتياطي
      finish(cachedUser(), null);
    }, 4000);

    resolve().then(function (res) {
      clearTimeout(guard);
      if (timedOut || painted) return;      // الرسم الاحتياطي سبق
      if (!res || !res.u) { finish(cachedUser(), null, ''); return; }
      finish(res.u, res.row, res.pub);
      ensureBadge(res.u);
      setTimeout(function () { ensureBadge(cachedUser() || res.u); }, 1600);
      ensureLogout(res.u);
    }).catch(function () { clearTimeout(guard); finish(cachedUser(), null); });

    // أي توثيق/إلغاء توثيق من اللوحة بيحدّث العلامة هنا فورًا
    try {
      window.addEventListener('repair:verified', function () {
        var u = cachedUser();
        if (!u) return;
        lookupRow(u).then(function (rec) {
          if (!rec) return;
          row.__tbPainted = false;
          accKey = '';
          finish(u, rec);
        });
      });
    } catch (e) {}

    // لو العلامة اترسمت قبل ما verify-badge.js يوصل، بنحطها مرة واحدة (مش بنعيد الرسم)
    try {
      window.addEventListener('repair:badge-ready', function () {
        var b = row.querySelector('.tb-acc-tx b');
        if (!b || !window.vrfPaint) return;
        var role = STAFF || lastPaint.role || '';
        if (role) {
          if (!b.querySelector('.vrf')) window.vrfPaint(b, role, 'sm', true);
          return;
        }
        // الدور لسه ما وصلش: بنسأل خريطة العلامة نفسها (نفس مصدر القوايم)
        publicVerified(cachedUser()).then(function (p) {
          if (!p) return;
          lastPaint.role = p;
          var bb = row.querySelector('.tb-acc-tx b');
          if (bb && !bb.querySelector('.vrf')) window.vrfPaint(bb, p, 'sm', true);
        });
      });
    } catch (e) {}
  }



  /* ===== كارت تعريفي عند دوس علامة التوثيق =====
     العلامة نفسها بس هي اللي بتتضغط (مش الاسم ولا الصورة)، والكارت بيقول
     نوع الحساب ومعنى العلامة، واسم المركز ولوجوه لو فني تابع لمركز،
     ولو البيانات ناقصة بيقول ناقص إيه. بيتقفل بالدوس بره أو Esc. */
  (function () {
    var POP_ID = 'vrf-pop';
    var ROLE_TITLE = {
      customer: 'عميل موثق',
      tech: 'فني حر',
      center_tech: 'فني تابع لمركز',
      center: 'مركز موثق',
      admin: 'إدارة',
      owner: 'إدارة',
      moderator: 'إدارة'
    };

    function authUser() {
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i) || '';
          if (k.indexOf('-auth-token') === -1) continue;
          var v = JSON.parse(localStorage.getItem(k) || 'null');
          var u = (v && v.user) || (v && v.currentSession && v.currentSession.user) || null;
          if (u && u.id) return u;
        }
      } catch (e) {}
      return null;
    }

    function sbAny() {
      try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
      return window.supabaseClient || null;
    }

    function popClose() {
      var old = document.getElementById(POP_ID);
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }

    function line(txt, kind) {
      var d = document.createElement('div');
      d.textContent = txt;
      if (kind === 'muted') d.style.cssText = 'color:#6B6480;font-weight:600;margin-top:4px';
      if (kind === 'warn') d.style.cssText = 'color:#b45309;font-weight:700;margin-top:6px';
      return d;
    }

    function missingFor(kind, row) {
      var miss = [];
      var name = String(row.full_name || row.name || '').trim();
      var phone = String(row.phone || '').replace(/\D/g, '');
      if (!name) miss.push('الاسم');
      if (phone.length !== 11) miss.push('الموبايل');
      if (kind === 'customer' || kind === 'center') {
        if (!String(row.address || '').trim()) miss.push('العنوان');
      }
      if (kind !== 'customer') {
        if (!String(row.governorate || '').trim()) miss.push('المحافظة');
        if (!String(row.city || '').trim()) miss.push('المدينة');
      }
      if (kind === 'tech' || kind === 'center_tech') {
        if (!String(row.specialty || '').trim()) miss.push('التخصص');
      }
      return miss;
    }

    function one(table, col, val) {
      var c = sbAny();
      if (!c || !c.from || val == null || val === '') return Promise.resolve(null);
      try {
        return c.from(table).select('*').eq(col, val).limit(1).then(function (r) {
          return (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
        }, function () { return null; });
      } catch (e) { return Promise.resolve(null); }
    }

    /* الجداول الأصلية مبقتش مقروءة للزائر — بنقرا من العرض العام، ولو مش موجود نرجع للجدول */
    function oneSafe(view, table, col, val) {
      return one(view, col, val).then(function (r) { return r || one(table, col, val); });
    }

    function place(box, chip) {
      var r = chip.getBoundingClientRect();
      var w = box.offsetWidth, h = box.offsetHeight;
      var vw = window.innerWidth, vh = window.innerHeight;
      var minL = 8, maxR = vw - 8;
      var host = null;
      try { host = chip.closest('.tb-drawer') || chip.closest('.tb-acc'); } catch (e) {}
      if (host && host !== chip) {
        var hr = host.getBoundingClientRect();
        if (hr.width > 100) { minL = Math.max(8, hr.left + 8); maxR = Math.min(vw - 8, hr.right - 8); }
      }
      var left = r.left + r.width / 2 - w / 2;
      if (left < minL) left = minL;
      if (left + w > maxR) left = maxR - w;
      var top = r.bottom + 8;
      if (top + h > vh - 8) top = Math.max(8, r.top - 8 - h);
      box.style.left = left + 'px';
      box.style.top = top + 'px';
    }

    function target(chip) {
      var role = chip.getAttribute('data-vrf-role') || '';
      var uid = chip.getAttribute('data-vrf-uid') || '';
      var href = '';
      try {
        var a = chip.closest('a[href*="tech-profile"], a[href*="center-profile"]');
        href = a ? a.getAttribute('href') : '';
      } catch (e) {}
      if (!href) href = String(location.pathname || '') + String(location.search || '');
      var m = /(tech-profile|center-profile)\.html\?id=([^&#]+)/.exec(href);
      return { role: role, uid: uid, kind: m ? m[1] : '', id: m ? decodeURIComponent(m[2]) : '' };
    }

    function details(box, t, titleEl) {
      var p;
      if (t.kind === 'center-profile' && t.id) p = oneSafe('public_center_cards', 'centers', 'id', t.id).then(function (c) { return { kind: 'center', row: c }; });
      else if (t.kind === 'tech-profile' && t.id) p = oneSafe('public_techs', 'technicians', 'id', t.id).then(function (row) { return { kind: 'tech', row: row }; });
      else if (t.uid) {
        p = oneSafe('public_techs', 'technicians', 'user_id', t.uid).then(function (row) {
          if (row) return { kind: 'tech', row: row };
          return oneSafe('public_customers', 'customers', 'user_id', t.uid).then(function (c) { return { kind: 'customer', row: c }; });
        }).then(function (res) {
          if (res && res.row) return res;
          // نفس الحالة القديمة: الصف مش مربوط بالحساب — بندوّر بالرقم
          var u = authUser();
          var m = (u && u.user_metadata) || {};
          var raw = String(m.phone || (u && u.phone) || '').replace(/\D/g, '');
          var ph = [];
          [raw, raw.slice(-11), (raw.length > 11 ? '0' + raw.slice(-10) : '')].forEach(function (v) {
            if (/^01\d{9}$/.test(v) && ph.indexOf(v) === -1) ph.push(v);
          });
          if (!ph.length) return res;
          var c = sbAny();
          if (!c || !c.from) return res;
          function q(table) {
            try {
              return c.from(table).select('*').in('phone', ph).limit(1).then(function (r) {
                return (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
              }, function () { return null; });
            } catch (e) { return Promise.resolve(null); }
          }
          return Promise.all([q('technicians'), q('customers')]).then(function (r) {
            if (r[0]) return { kind: 'tech', row: r[0] };
            if (r[1]) return { kind: 'customer', row: r[1] };
            return res;
          });
        });
      } else return Promise.resolve();

      p.then(function (res) {
        if (!res || !res.row || !document.getElementById(POP_ID)) return;
        var row = res.row;
        var kind = res.kind === 'tech' && row.center_id ? 'center_tech' : res.kind;
        // العنوان بيتبع الصف الحقيقي (فني/عميل/مركز) مش الدور اللي اترسم بيه
        if (titleEl && box.getAttribute('data-vrf-admin') !== '1' && !/^(admin|owner|moderator)$/.test(t.role || '')) {
          titleEl.textContent = ROLE_TITLE[kind] || titleEl.textContent;
        }
        var centerId = (res.kind === 'center') ? row.id : row.center_id;

        function afterCenter(center) {
          if (!document.getElementById(POP_ID)) return;
          if (center && center.name) {
            var head = document.createElement('div');
            head.style.cssText = 'display:flex;align-items:center;gap:8px;margin:6px 0 4px';
            if (center.logo_url) {
              var im = document.createElement('img');
              im.src = center.logo_url;
              im.alt = '';
              im.style.cssText = 'width:24px;height:24px;border-radius:6px;object-fit:cover;flex:0 0 auto';
              head.appendChild(im);
            }
            var nm = document.createElement('span');
            nm.textContent = center.name;
            nm.style.cssText = 'font-weight:800;color:#4C1D95';
            head.appendChild(nm);
            box.appendChild(head);
          }
          /* سطر اكتمال الملف بيتحسب من الموبايل/العنوان — ودي بيانات مش بتظهر لحد غير صاحبها */
          if (row && Object.prototype.hasOwnProperty.call(row, 'phone')) {
            var miss = missingFor(kind, row);
            box.appendChild(miss.length
              ? line('الملف مش مكتمل — ناقص: ' + miss.join('، '), 'warn')
              : line('البيانات كاملة.', 'muted'));
          }
        }

        if (centerId) oneSafe('public_center_cards', 'centers', 'id', centerId).then(afterCenter, function () { afterCenter(null); });
        else afterCenter(null);
      }, function () {});
    }

    function open(chip) {
      popClose();
      var t = target(chip);
      var box = document.createElement('div');
      box.id = POP_ID;
      box.style.cssText = 'position:fixed;z-index:99999;max-width:262px;background:#fff;color:#3B1578;' +
        'border:1px solid #E4DBF7;border-radius:14px;box-shadow:0 14px 34px rgba(20,10,40,.2);' +
        'padding:12px 14px;font-size:12.5px;line-height:1.75;direction:rtl;text-align:right;' +
        'font-family:inherit;font-weight:600';

      var title = document.createElement('div');
      title.textContent = ROLE_TITLE[t.role] || 'حساب موثق';
      title.style.cssText = 'font-weight:800;font-size:13.5px;color:#4C1D95;margin-bottom:4px';
      box.appendChild(title);
      var note = line('العلامة دي معناها إن الإدارة راجعت بيانات الحساب وأكدتها.');
      box.appendChild(note);

      document.body.appendChild(box);
      place(box, chip);
      details(box, t, title);
      adminFix(box, t, title, note);
    }

    // حساب من الإدارة (admin_roles): العنوان والشرح يبقوا «إدارة» مهما كان الدور اللي اترسمت بيه العلامة
    function adminFix(box, t, title, note) {
      if (!t || !t.uid || !window.vrfStaffFetch || !window.vrfRoleFor) return;
      var p;
      try { p = window.vrfStaffFetch([t.uid]); } catch (e) { return; }
      Promise.resolve(p).then(function () {
        try {
          if (!document.getElementById(POP_ID)) return;
          if (window.vrfRoleFor(t.uid, '') !== 'admin') return;
          box.setAttribute('data-vrf-admin', '1');
          title.textContent = 'إدارة';
          note.textContent = 'حساب إدارة — بياناته كاملة، مش بيتحسب في «الأقرب»، ومش بيوصله طلبات.';
        } catch (e) {}
      }, function () {});
    }

    document.addEventListener('click', function (e) {
      var el = e.target;
      var chip = (el && el.closest) ? el.closest('.vrf') : null;
      if (chip) {
        e.preventDefault();
        e.stopPropagation();
        open(chip);
        return;
      }
      if (!(el && el.closest && el.closest('#' + POP_ID))) popClose();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) popClose();
    });
    window.addEventListener('scroll', popClose, true);
    window.addEventListener('resize', popClose);
  })();

  // ===== «تسجيل خروج» لازم يكون موجود في الدرج في كل صفحة وانت داخل =====
  function doSignOut(e) {
    if (e && e.preventDefault) e.preventDefault();
    var sb = sbClientGlobal();
    if (sb && sb.auth && sb.auth.signOut) {
      sb.auth.signOut().then(function () { window.location.replace('login.html'); },
                             function () { window.location.replace('login.html'); });
    } else {
      window.location.replace('login.html');
    }
  }
  function sbClientGlobal() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }
  function makeLogout() {
    var a = document.createElement('a');
    a.className = 'tb-logout';
    a.href = '#';
    a.textContent = 'تسجيل خروج';
    a.addEventListener('click', doSignOut);
    return a;
  }
  // بيضيف البند لو الحساب داخل، وبيشيله لو مفيش جلسة
  function ensureLogout(sessionUser) {
    if (!menu) return;
    var existing = null;
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      if (!existing && isLogout(a)) existing = a;
    });

    var signedIn = !!sessionUser || !!cachedUser();

    if (!signedIn) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (existing) return;   // موجود أصلاً — normalize هو اللي بيرتّبه آخر حاجة

    var a = makeLogout();
    // آخر حاجة في الدرج: بعد خط فاصل
    menu.appendChild(sep());
    menu.appendChild(a);
  }

  function normalize() {
    var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
    var logout = null;
    var push = null;
    var byKey = {};

    links.forEach(function (a) {
      if (a.id === 'navPush') { push = a; return; }
      if (String(a.className || '').indexOf('tb-brand') !== -1) return;
      if (isProfile(a)) { profileHref = a.getAttribute('href') || profileHref; return; }
      if (isLogout(a)) { logout = a; return; }
      byKey[normKey(a.getAttribute('href'))] = a;
    });

    // لو بند من بنود القائمة اتغيّر هريفه من برّه (زي «تواصل معنا» من اللوحة بيبقى واتساب)،
    // بناخد اللينك الجديد ونشيل أي نسخة تانية بنفس الاسم — مفيش سطرين متكررين
    var altByText = {};
    Object.keys(byKey).forEach(function (k) {
      var a = byKey[k];
      var t = String(a.textContent || '').trim();
      var site = null;
      SITE.forEach(function (it) { if (it.text === t) site = it; });
      if (!site) return;
      var h = String(a.getAttribute('href') || '').trim();
      if (!h) return;
      if (site.keys.indexOf(h) === -1 && normKey(h) !== normKey(site.href)) {
        altByText[t] = h;
        delete byKey[k];
      }
    });

    var ordered = [];
    if (NAV) {
      // كل القائمة من الجدول: الأساسي والمضاف، بترتيب sort_order، والمخفي مش موجود أصلاً.
      // «دعوة» بتفضل آخر بند دايمًا، حتى لو ترتيبها في الجدول في الأول.
      var pinned = [];
      NAV.forEach(function (r) {
        var label = String(r.label || '').trim();
        var href = String(r.url || '').trim();
        if (!label || !href) return;
        if (DRAWER_HIDE[label]) return;
        if (/messages\.html|services\.html|index\.html#services|^#services/i.test(href)) return;
        var a = document.createElement('a');
        a.href = href;
        a.textContent = label;
        if (/^https?:/i.test(href)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
        var isInvite = (label === 'دعوة') || /referral/i.test(href) || String(r.builtin_key || '') === 'invite';
        if (isInvite) pinned.push(a);
        else ordered.push(a);
      });
      ordered = ordered.concat(pinned);
      byKey = {};   // مفيش بنود قديمة من الكود تفضل في القائمة
    } else {
    SITE.forEach(function (it) {
      var found = null;
      it.keys.forEach(function (k) { if (!found && byKey[k]) found = byKey[k]; });
      if (found) {
        found.textContent = it.text;
        if (altByText[it.text]) {
          found.setAttribute('href', altByText[it.text]);
          found.setAttribute('target', '_blank');
          found.setAttribute('rel', 'noopener');
        }
        ordered.push(found);
        delete byKey[normKey(found.getAttribute('href'))];
      } else {
        var a = document.createElement('a');
        a.href = altByText[it.text] || it.href;
        if (altByText[it.text]) {
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener');
        }
        a.textContent = it.text;
        ordered.push(a);
      }
    });

    }

    var rest = Object.keys(byKey).map(function (k) { return byKey[k]; })
      .filter(function (a) { return a && a.parentNode; });

    Array.prototype.slice.call(menu.querySelectorAll('a, .tb-sep, .nav-sep')).forEach(function (n) {
      if (n.parentNode === menu) menu.removeChild(n);
    });

    ordered.forEach(function (a) { menu.appendChild(a); });
    rest.forEach(function (a) { menu.appendChild(a); });

    // بنود لوحة الأدمن بعد بنود الموقع الأساسية
    var dyn = NAV ? [] : DYN.map(dynAnchor);
    dyn.forEach(function (a) { menu.appendChild(a); });

    if (pushGranted()) {
      // الإشعارات مفعّلة: مفيش داعي لأي بند في القائمة
      if (push && push.parentNode) push.parentNode.removeChild(push);
      push = null;
    } else {
      if (!push) push = makePushLink();
      menu.appendChild(sep());
      menu.appendChild(push);
    }
    if (logout) {
      menu.appendChild(sep());
      menu.appendChild(logout);
    }

    // مفيش أي لينك مكرر: أي <a> جوه القائمة مش من الروابط المعتمدة بيتشال
    var keep = ordered.concat(rest).concat(dyn || []);
    var special = [];
    if (push) special.push(push);
    if (logout) special.push(logout);
    var seenHref = {};
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      if (String(a.className || '').indexOf('tb-brand') !== -1) return;
      if (String(a.className || '').indexOf('tb-acc') !== -1) return;
      if (a.hasAttribute('data-tb-myorders')) return;
      if (special.indexOf(a) !== -1) return;
      var h = normKey(a.getAttribute('href'));
      if (keep.indexOf(a) === -1 || seenHref[h]) {
        if (a.parentNode) a.parentNode.removeChild(a);
        return;
      }
      seenHref[h] = 1;
    });

    buildAccount();
    ensureLogout();
    try { ensureMyOrders(); } catch (e) {}

    decorate();
    try { applyContactHref(); } catch (e) {}
    lastOrder = orderKey();
  }

  /* بصمة لترتيب القائمة — بنستخدمها عشان نعرف لو حاجة اتضافت/اتغيرت بعد التحميل */
  function orderKey() {
    if (!menu) return '';
    return Array.prototype.slice.call(menu.querySelectorAll('a')).map(function (a) {
      return String(a.id || '') + '|' + normKey(a.getAttribute('href')) + '|' + String(a.textContent || '').trim();
    }).join('>');
  }

  /* أي لينك بيتضاف للقائمة بعد ما الصفحة تحمّلت (زي «فعّل الإشعارات» اللي push.js بيضيفه متأخر)
     بيترتب في مكانه الصح بدل ما يقع في آخر القائمة جنب «تسجيل خروج» */
  var watchTimer = null;
  function watchMenu() {
    if (!menu || !window.MutationObserver) return;
    var mo = new MutationObserver(function () {
      if (watchTimer) clearTimeout(watchTimer);
      watchTimer = setTimeout(function () {
        watchTimer = null;
        if (menu && orderKey() !== lastOrder) normalize();
      }, 60);
    });
    mo.observe(menu, { childList: true });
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
    var rootEl = document.documentElement;
    // من غير أي transition لحد ما الدرج يستقر مقفول (يمنع زحلقة لحظة التحميل)
    rootEl.className += ' tb-noanim';
    injectCss();
    menu.classList.add('tb-drawer');
    // القائمة بقت درج مقفول: نشيل قفل أول رسمة فوراً (مش مستنيين rAF)
    rootEl.classList.remove('tb-booting');
    // الدرج بيتنقل بره الهيدر: الهيدر بقى fixed وبيعمل transform،
    // وده بيعمل سياق تراكب بيحجز الدرج جواه فيخلي الطبقة الغامقة تغطيه.
    if (menu.parentNode && menu.parentNode !== document.body) {
      document.body.appendChild(menu);
    }

    overlay = document.createElement('div');
    overlay.className = 'tb-overlay';
    overlay.id = 'tbOverlay';
    document.body.appendChild(overlay);

    var head = document.createElement('div');
    head.className = 'tb-head';
    var lbl = document.createElement('a');
    lbl.className = 'tb-brand';
    lbl.href = 'index.html';
    lbl.setAttribute('aria-label', 'REPAIR');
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
      try {
        if (menu.classList.contains('tb-on')) close(); else open();
      } catch (err) {
        // حتى لو حصل خطأ، الدرج لازم يفتح
        try { menu.classList.add('tb-on'); if (overlay) overlay.classList.add('tb-on'); document.body.classList.add('tb-lock'); } catch (e2) {}
      }
    });
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    // أي بند في الدرج بيقفله — حتى البنود اللي بتتضاف بعد كده من لوحة الأدمن.
    // لو البند قفزة جوه نفس الصفحة (#قسم): نقفل الدرج ونفك قفل التمرير الأول،
    // وبعدها ننزل للقسم — ضغطة واحدة من غير ما يقفله بنفسه.
    menu.addEventListener('click', function (e) {
      var a = (e.target && e.target.closest) ? e.target.closest('a') : null;
      if (!a || !menu.contains(a)) return;

      var href = String(a.getAttribute('href') || '');
      var isSamePageHash = (href.charAt(0) === '#') ||
        (function () {
          if (href.indexOf('#') === -1) return false;
          var file = href.split('#')[0].split('/').pop().toLowerCase();
          var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
          return !file || file === here;
        })();

      if (!isSamePageHash) { setTimeout(close, 80); return; }

      var id = href.split('#')[1] || '';
      close();
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      setTimeout(function () {
        try { history.replaceState(null, '', '#' + id); } catch (err) {}
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.dispatchEvent(new Event('hashchange'));
      }, 30);
    }, true);

    anchorBell();
    watchBell();

    // بعد أول إطارين: الدرج بقى في مكانه المقفول، نفعّل الأنيميشن ونعلن الجاهزية
    var settle = function () {
      rootEl.classList.add('tb-ready');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { rootEl.classList.remove('tb-noanim'); });
      });
    };
    if (window.requestAnimationFrame) requestAnimationFrame(settle); else setTimeout(settle, 32);

    // الصف لازم يكون موجود أول ما الدرج يتفتح — حتى لو اتشال في أي إعادة ترتيب
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('.nav-toggle')) setTimeout(buildAccount, 30);
    }, true);

    // إعادة محاولة رسم صف الحساب بعد ما الجلسة تتأكد (الشبكة بتتأخر على الموبايل)
    setTimeout(buildAccount, 1200);
    setTimeout(buildAccount, 2600);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) buildAccount();
    });

    // لو صفحة ضافت لينك بعد التحميل (زي «ملفي») تعيد ترتيب القائمة
    window.__tbNormalize = function () { if (menu) normalize(); };
    watchMenu();

    // أي حاجة بتتضاف للقائمة بعد التحميل (زي «فعّل الإشعارات») بتترتب في مكانها
    setTimeout(function () { if (menu) normalize(); }, 700);
    setTimeout(function () { if (menu) normalize(); }, 1900);
    window.addEventListener('load', function () { if (menu) normalize(); });
    loadNavLinks();
    try { loadContactLink(); } catch (e) {}
    try { initBell(); } catch (e) {}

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

  /* ================= جرس إشعارات حساب الإدارة =================
     - بيظهر في كل صفحة فيها الهيدر الموحّد، لحساب الإدارة بس (admin_roles / إيميل الأدمن).
     - ظاهر دايمًا، وعليه العدد لو فيه جديد.
     - index.html عندها جرسها الخاص، فمش بنعمل جرس تاني هناك.
     - المصادر: تعليقات على صفحته + ردود على تعليقاته + حالة طلباته ورسايل الفني (لو موجودة).
     - المقروء في نفس repair_bell_read، والمفاتيح: c:<id> للتعليقات، st:/chat: للطلبات. */
  var BELL_ADMIN_EMAILS = ['yh1608171@gmail.com'];
  var bellEl = null, bellPanel = null, bellOv = null, bellList = null, bellCnt = null;
  var bellItems = [], bellKeys = [], bellUid = null, bellTimer = null, bellBusy = false;

  var BELL_CSS = [
    '.notif-bell{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:10px;border:2px solid #E4DBF7;background:#fff;color:#4C1D95;cursor:pointer;padding:0;flex:0 0 auto;}',
    '.notif-bell:hover{border-color:#4C1D95;background:#F7F3FF;}',
    '.notif-bell svg{width:20px;height:20px;display:block;flex:0 0 auto;}',
    '.notif-bell .nc{position:absolute;top:-6px;inset-inline-start:-6px;background:#ef4444;color:#fff;font-size:11px;font-weight:700;min-width:19px;height:19px;border-radius:999px;display:none;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff;}',
    '.bell-panel{position:fixed;top:84px;left:12px;width:400px;max-width:calc(100vw - 24px);max-height:min(72vh,560px);background:#fff;border:1px solid #EAE4F7;border-radius:16px;box-shadow:0 18px 50px rgba(20,10,40,.22);z-index:9600;display:none;flex-direction:column;overflow:hidden;}',
    '.bell-panel.on{display:flex;}',
    '.bell-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid #F1ECFA;}',
    '.bell-head b{font-size:15px;color:#3B1578;}',
    '.bell-acts{display:flex;align-items:center;gap:8px;}',
    '.bell-readall{background:#F5F1FF;border:none;color:#4C1D95;font-family:inherit;font-size:12px;font-weight:700;padding:7px 11px;border-radius:9px;cursor:pointer;white-space:nowrap;}',
    '.bell-readall:hover{background:#EDE7FB;}',
    '.bell-readall:disabled{opacity:.45;cursor:default;}',
    '.bell-x{width:30px;height:30px;border-radius:50%;border:none;background:#F5F1FF;color:#4C1D95;font-size:17px;line-height:1;cursor:pointer;font-family:inherit;flex:0 0 auto;}',
    '.bell-list{overflow-y:auto;}',
    '.bell-item{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:start;background:#fff;border:none;border-bottom:1px solid #F6F3FD;padding:11px 14px;font-family:inherit;cursor:pointer;}',
    '.bell-item:hover{background:#FAF8FF;}',
    '.bell-item.read{opacity:.55;}',
    '.bell-ico{flex:0 0 auto;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;}',
    '.bell-ico svg{width:17px;height:17px;}',
    '.bell-ico.new{background:#EDE7FB;color:#4C1D95;}',
    '.bell-ico.chat{background:#F5F1FF;color:#6D28D9;}',
    '.bell-txt{flex:1;min-width:0;}',
    '.bell-txt b{display:block;color:#2B0F5C;font-size:13.5px;font-weight:700;line-height:1.45;margin-bottom:2px;}',
    '.bell-txt span{display:block;color:#6B6480;font-size:12px;line-height:1.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.bell-txt em{display:block;color:#9A93B0;font-size:11px;font-style:normal;margin-top:3px;}',
    '.bell-dot{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#f49b36;margin-top:7px;}',
    '.bell-empty{padding:34px 18px;text-align:center;color:#8A83A3;font-size:13.5px;line-height:1.9;}',
    '.bell-ov{position:fixed;inset:0;background:rgba(20,10,40,.45);z-index:9590;display:none;}',
    '.bell-ov.on{display:block;}',
    'body.bell-lock{overflow:hidden;}',
    '@media (max-width:640px){.bell-panel{top:auto!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;max-width:none!important;max-height:82vh;border-radius:18px 18px 0 0;}}'
  ].join('\n');

  var BELL_ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>',
    new: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.7 21a2 2 0 0 1-3.4 0"></path></svg>'
  };

  function bellClient() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    try { if (window.supabaseClient) return window.supabaseClient; } catch (e) {}
    return null;
  }

  function bellInjectCss() {
    if (document.getElementById('tbBellCss')) return;
    var st = document.createElement('style');
    st.id = 'tbBellCss';
    st.textContent = BELL_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function bellReadMap() {
    try { return JSON.parse(localStorage.getItem('repair_bell_read') || '{}') || {}; } catch (e) { return {}; }
  }
  function bellMarkKeys(keys) {
    var m = bellReadMap();
    keys.forEach(function (k) { m[k] = 1; });
    try { localStorage.setItem('repair_bell_read', JSON.stringify(m)); } catch (e) {}
  }

  function bellEl2(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function bellWhen(iso) {
    if (!iso) return '';
    try { return new Date(iso).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }); }
    catch (e) { return ''; }
  }

  function bellAmIAdmin(user, cb) {
    try {
      var em = String((user && user.email) || '').toLowerCase();
      if (BELL_ADMIN_EMAILS.indexOf(em) !== -1) { cb(true); return; }
      var meta = (user && user.user_metadata) || {};
      if (meta.role === 'admin') { cb(true); return; }
      var c = bellClient();
      if (!c || !c.rpc) { cb(false); return; }
      c.rpc('admin_roles_me').then(function (r) {
        if (r && !r.error && r.data) { cb(true); return; }
        c.rpc('is_staff').then(function (r2) {
          cb(!!(r2 && !r2.error && r2.data === true));
        }).catch(function () { cb(false); });
      }).catch(function () { cb(false); });
    } catch (e) { cb(false); }
  }

  function initBell() {
    try {
      var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (!file || file === 'index.html') return;          // الرئيسية عندها جرسها الخاص
      if (document.getElementById('notifBell')) return;     // فيه جرس بالفعل
      if (document.getElementById('tbBellCss')) return;     // اتعمل قبل كده
      var holder = document.querySelector('.header-actions');
      if (!holder || !document.getElementById('navToggle')) return;
      var c = bellClient();
      if (!c || !c.auth) return;
      c.auth.getSession().then(function (res) {
        var s = res && res.data ? res.data.session : null;
        if (!s || !s.user) return;
        bellUid = s.user.id;
        bellAmIAdmin(s.user, function (ok) { if (ok) buildBell(s.user); });
      }).catch(function () {});
    } catch (e) {}
  }

  function killOtherBells() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.notif-bell, #bellBtn, .bell-btn, .ad-bell'), function (n) {
        if (!n || n === bellEl || n.id === 'notifBell') return;
        if (n.closest && n.closest('#tbDrawer')) return;
        n.style.display = 'none';
        n.setAttribute('aria-hidden', 'true');
      });
    } catch (e) {}
  }

  function buildBell(user) {
    if (document.getElementById('notifBell')) return;
    var holder = document.querySelector('.header-actions');
    var tg = document.getElementById('navToggle');
    if (!holder || !tg) return;
    bellInjectCss();

    // بنستبدل جرس الصفحة القديم (لينك لصفحة العميل) في نفس مكانه بالظبط —
    // لو حطينا واحد جديد جنبه، مراقب التخطيط بيفضل ينقل بينهم في لفة لا نهائية.
    var oldBell = holder.querySelector('.bell-btn, #bellBtn');

    bellEl = document.createElement('button');
    bellEl.type = 'button';
    bellEl.id = 'notifBell';
    bellEl.className = 'notif-bell';
    bellEl.title = 'الإشعارات';
    bellEl.setAttribute('aria-label', 'الإشعارات');
    bellEl.innerHTML = BELL_ICON.new + '<span class="nc"></span>';
    bellEl.style.display = 'inline-flex';
    if (oldBell && oldBell.parentNode === holder) holder.replaceChild(bellEl, oldBell);
    else holder.insertBefore(bellEl, tg);
    bellCnt = bellEl.querySelector('.nc');

    // نشيل أي جرس تاني في الصفحة (زي جرس لوحة الأدمن القديم .ad-bell) عشان مايبقاش فيه اتنين
    killOtherBells();
    // جرس لوحة الأدمن بيتعمل بعد شوية (بعد ما الجلسة تتأكد)، فبنعيد المحاولة كام مرة
    setTimeout(killOtherBells, 400);
    setTimeout(killOtherBells, 1200);
    setTimeout(killOtherBells, 2500);
    setTimeout(killOtherBells, 4500);

    bellPanel = bellEl2('div', 'bell-panel');
    bellPanel.id = 'notifPanel';
    var head = bellEl2('div', 'bell-head');
    head.appendChild(bellEl2('b', '', 'الإشعارات'));
    var acts = bellEl2('div', 'bell-acts');
    var ra = bellEl2('button', 'bell-readall', 'تمييز الكل كمقروء');
    ra.type = 'button';
    ra.id = 'bellReadAll';
    var x = bellEl2('button', 'bell-x', '\u00d7');
    x.type = 'button';
    x.id = 'bellClose';
    x.setAttribute('aria-label', 'إغلاق');
    acts.appendChild(ra);
    acts.appendChild(x);
    head.appendChild(acts);
    bellPanel.appendChild(head);
    bellList = bellEl2('div', 'bell-list');
    bellList.id = 'npList';
    bellPanel.appendChild(bellList);
    document.body.appendChild(bellPanel);

    bellOv = bellEl2('div', 'bell-ov');
    bellOv.id = 'bellOv';
    document.body.appendChild(bellOv);

    bellEl.addEventListener('click', function (e) {
      e.preventDefault();
      if (bellPanel.classList.contains('on')) { bellClose(); return; }
      bellOpen();
      bellRefresh();
    });
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#bellReadAll')) {
        bellMarkKeys(bellKeys);
        bellRender();
        if (bellCnt) bellCnt.style.display = 'none';
        return;
      }
      if (e.target.closest('#bellClose')) { bellClose(); return; }
      if (e.target.id === 'bellOv') { bellClose(); return; }
      if (e.target.closest('#notifBell') || e.target.closest('#notifPanel')) return;
      bellClose();
    });

    bellRefresh();
    if (bellTimer) clearInterval(bellTimer);
    bellTimer = setInterval(bellRefresh, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) bellRefresh(); });
  }

  function bellOpen() {
    if (!bellPanel || !bellEl) return;
    bellPanel.classList.add('on');
    if (bellOv) bellOv.classList.add('on');
    document.body.classList.add('bell-lock');
    if (window.innerWidth > 640) {
      var r = bellEl.getBoundingClientRect();
      var w = Math.min(400, window.innerWidth - 24);
      bellPanel.style.width = w + 'px';
      var left = r.left + (r.width / 2) - (w / 2);
      if (left < 12) left = 12;
      if (left + w > window.innerWidth - 12) left = window.innerWidth - w - 12;
      bellPanel.style.left = left + 'px';
      bellPanel.style.top = (r.bottom + 10) + 'px';
    }
  }

  function bellClose() {
    if (bellPanel) bellPanel.classList.remove('on');
    if (bellOv) bellOv.classList.remove('on');
    document.body.classList.remove('bell-lock');
  }

  function bellRender() {
    if (!bellList) return;
    var read = bellReadMap();
    bellKeys = bellItems.map(function (o) { return o.key; });
    bellList.innerHTML = '';
    if (!bellItems.length) {
      bellList.appendChild(bellEl2('div', 'bell-empty', 'مفيش إشعارات لسه'));
      var ra2 = document.getElementById('bellReadAll');
      if (ra2) ra2.disabled = true;
      return;
    }
    var ra3 = document.getElementById('bellReadAll');
    if (ra3) ra3.disabled = false;
    bellItems.forEach(function (o) {
      var isRead = !!read[o.key];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bell-item' + (isRead ? ' read' : '');
      var ico = bellEl2('span', 'bell-ico ' + (o.kind || 'chat'));
      ico.innerHTML = BELL_ICON[o.kind] || BELL_ICON.chat;
      var txt = bellEl2('span', 'bell-txt');
      txt.appendChild(bellEl2('b', '', o.title || ''));
      if (o.sub) txt.appendChild(bellEl2('span', '', o.sub));
      if (o.meta) txt.appendChild(bellEl2('em', '', o.meta));
      btn.appendChild(ico);
      btn.appendChild(txt);
      if (!isRead) btn.appendChild(bellEl2('span', 'bell-dot'));
      btn.addEventListener('click', function () {
        bellMarkKeys([o.key]);
        if (o.go) window.location.href = o.go;
      });
      bellList.appendChild(btn);
    });
  }

  async function bellRefresh() {
    if (!bellUid || bellBusy) return;
    var c = bellClient();
    if (!c || !c.from) return;
    bellBusy = true;
    var items = [];
    try {
      // ١) تعليقات على صفحتي
      var p1 = await c.from('tech_comments')
        .select('id, tech_user_id, author_id, author_name, body, parent_id, created_at')
        .eq('tech_user_id', bellUid)
        .eq('hidden', false)
        .order('created_at', { ascending: false })
        .limit(50);
      var rows1 = (p1 && !p1.error && p1.data ? p1.data : []);
      rows1.forEach(function (k) {
        if (String(k.author_id) === String(bellUid)) return;
        if (k.parent_id) return;
        items.push({
          key: 'c:' + k.id,
          kind: 'chat',
          title: (k.author_name || 'حد') + ' علّق على صفحتك',
          sub: String(k.body || '').slice(0, 60),
          meta: bellWhen(k.created_at),
          go: 'tech-profile.html?id=' + encodeURIComponent(String(k.tech_user_id || bellUid))
        });
      });

      // ٢) ردود على تعليقاتي
      var p2 = await c.from('tech_comments').select('id').eq('author_id', bellUid).order('created_at', { ascending: false }).limit(50);
      var mine = (p2 && !p2.error && p2.data ? p2.data : []).map(function (k) { return k.id; });
      if (mine.length) {
        var p3 = await c.from('tech_comments')
          .select('id, tech_user_id, author_id, author_name, body, parent_id, created_at')
          .in('parent_id', mine)
          .eq('hidden', false)
          .order('created_at', { ascending: false })
          .limit(50);
        var rows3 = (p3 && !p3.error && p3.data ? p3.data : []);
        var seen = {};
        rows3.forEach(function (k) {
          if (String(k.author_id) === String(bellUid)) return;
          if (seen[k.id]) return;
          seen[k.id] = true;
          items.push({
            key: 'c:' + k.id,
            kind: 'chat',
            title: (k.author_name || 'حد') + ' رد على تعليقك',
            sub: String(k.body || '').slice(0, 60),
            meta: bellWhen(k.created_at),
            go: 'tech-profile.html?id=' + encodeURIComponent(String(k.tech_user_id || bellUid))
          });
        });
      }

      // ٣) طلباته كعميل (لو موجودة) — نفس مفاتيح index.html
      var p4 = await c.from('repair_requests').select('id, device_type, status, order_no').eq('customer_id', bellUid);
      var reqs = (p4 && !p4.error && p4.data ? p4.data : []);
      if (reqs.length) {
        var ST_TXT = {
          new: 'طلبك وصل ومستني فني يقبله',
          accepted: 'فني قبل طلبك',
          in_progress: 'الفني شغال على طلبك دلوقتي',
          done: 'طلبك اتنفذ — قيّمه من صفحة «قيّم طلبك»',
          cancelled: 'الطلب اتلغى'
        };
        var ids = [];
        reqs.forEach(function (r) { ids.push(String(r.id)); });
        reqs.slice(0, 4).forEach(function (r) {
          var st = r.status || 'new';
          if (!ST_TXT[st]) return;
          items.push({
            key: 'st:' + r.id + ':' + st,
            kind: 'new',
            title: ST_TXT[st],
            sub: (r.device_type || '') + (r.order_no ? ' — \u200E#' + r.order_no : ''),
            go: 'admin.html'
          });
        });
        var p5 = await c.from('request_messages')
          .select('request_id, sender_name, body, created_at')
          .in('request_id', ids)
          .eq('sender_role', 'technician')
          .order('created_at', { ascending: false })
          .limit(30);
        var msgs = (p5 && !p5.error && p5.data ? p5.data : []);
        var doneRid = {};
        msgs.forEach(function (m) {
          var rid = String(m.request_id);
          if (doneRid[rid]) return;
          doneRid[rid] = true;
          items.push({
            key: 'chat:' + rid + ':' + (m.created_at || ''),
            kind: 'chat',
            title: 'رسالة من ' + (m.sender_name || 'الفني'),
            sub: String(m.body || '').slice(0, 70),
            meta: bellWhen(m.created_at),
            go: 'admin.html'
          });
        });
      }
    } catch (e) {}

    bellItems = items;
    var read = bellReadMap();
    var unseen = items.filter(function (o) { return !read[o.key]; }).length;
    if (bellCnt) {
      if (unseen) { bellCnt.textContent = unseen > 9 ? '9+' : String(unseen); bellCnt.style.display = 'flex'; }
      else { bellCnt.style.display = 'none'; }
    }
    bellRender();
    bellBusy = false;
  }


  /* ===== البار السفلي: ٤ تابات (الرئيسية · الخدمات · الرسائل · العروض) =====
     بيظهر في صفحات التابات الأربعة بس — مش في لوحة التحكم ولا صفحات الحسابات. */
  var TABCSS = ".tb-tabs{position:fixed;inset-inline:0;bottom:0;z-index:9300;display:flex;align-items:stretch;justify-content:space-around;gap:2px;background:rgba(255,255,255,.97);border-top:1px solid #EDE7FB;box-shadow:0 -6px 22px rgba(76,29,149,.10);padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);}" +
    ".tb-tab{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 2px;text-decoration:none !important;color:#8A83A3 !important;font-size:10.5px;font-weight:800;border-radius:12px;min-height:46px;-webkit-tap-highlight-color:transparent;background:none !important;border:none !important;}" +
    ".tb-tab .ti{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;}" +
    ".tb-tab .ti svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;}" +
    ".tb-tab b{font-size:10.5px;font-weight:800;line-height:1;}" +
    ".tb-tab.on{color:#4C1D95 !important;}" +
    ".tb-tab.on .ti{background:#F1EAFE;border-radius:10px;}" +
    ".tb-tab.on::after{content:'';width:16px;height:3px;border-radius:2px;background:#f49b36;margin-top:1px;}" +
    "html.tb-has-tabs body{padding-bottom:calc(64px + env(safe-area-inset-bottom,0px));}" +
    "@media (min-width:861px){.tb-tabs{inset-inline:auto;left:50%;transform:translateX(-50%);bottom:18px;width:auto;max-width:460px;border:1px solid #E4D8FB;border-radius:999px;padding:7px 10px;gap:4px;box-shadow:0 12px 34px rgba(76,29,149,.18);}" +
    ".tb-tab{flex:0 0 auto;flex-direction:row;gap:7px;padding:8px 16px;border-radius:999px;min-height:0;}" +
    ".tb-tab b{font-size:12.5px;}.tb-tab.on{background:#F1EAFE !important;}.tb-tab.on::after{display:none;}" +
    "html.tb-has-tabs body{padding-bottom:84px;}}";

  var TABS = [
    { t: 'الرئيسية', h: 'index.html',    p: ['', 'index.html'],    d: 'M3 10.6 12 3l9 7.6M5.5 9.6V21h13V9.6' },
    { t: 'الخدمات',  h: 'services.html', p: ['services.html'],     d: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
    { t: 'الرسائل',  h: 'messages.html', p: ['messages.html'],     d: 'M21 11.5a8.4 8.4 0 0 1-9 8.4 9.4 9.4 0 0 1-3.9-.8L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z' },
    { t: 'العروض',   h: 'offers.html',   p: ['offers.html'],       d: 'M20.6 12.3 12.3 20.6a2 2 0 0 1-2.8 0L3.4 14.5a2 2 0 0 1-.6-1.4V4.6a1.2 1.2 0 0 1 1.2-1.2h8.5a2 2 0 0 1 1.4.6l6.7 6.7a1.2 1.2 0 0 1 0 1.6z' }
  ];

  function buildTabs() {
    try {
      if (!document.body || document.getElementById('tbTabs')) return;
      var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (here === '') here = 'index.html';
      var hit = null;
      for (var i = 0; i < TABS.length; i++) { if (TABS[i].p.indexOf(here) !== -1) { hit = TABS[i]; break; } }
      if (!hit) return;   // الصفحة مش من التابات → مفيش بار سفلي

      if (!document.getElementById('tbTabsCss')) {
        var st = document.createElement('style');
        st.id = 'tbTabsCss';
        st.textContent = TABCSS;
        (document.head || document.documentElement).appendChild(st);
      }
      var nav = document.createElement('nav');
      nav.id = 'tbTabs';
      nav.className = 'tb-tabs';
      nav.setAttribute('aria-label', 'تنقل سريع');
      TABS.forEach(function (it) {
        var a = document.createElement('a');
        a.className = 'tb-tab' + (it === hit ? ' on' : '');
        a.href = it.h;
        if (it === hit) a.setAttribute('aria-current', 'page');
        a.innerHTML = '<span class="ti"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + it.d + '"/></svg></span><b>' + it.t + '</b>';
        nav.appendChild(a);
      });
      document.body.appendChild(nav);
      document.documentElement.className += ' tb-has-tabs';
    } catch (e) {}
  }


  /* ==== لينك الهيدر: «تسجيل الدخول» → «طلباتي» / «لوحة الفني» ====
     كان متكرر في كل صفحة لوحدها؛ بقى هنا مرة واحدة لكل الصفحات اللي بتستدعي topbar.js */
  /* ستايل لينك الدخول في الصفحات اللي مفيهاش لينك أصلاً */
  function injectAuthCss() {
    try {
      if (document.getElementById('tbAuthCss')) return;
      var st = document.createElement('style');
      st.id = 'tbAuthCss';
      st.textContent =
        '.header-actions a.tb-auth{display:inline-flex;align-items:center;justify-content:center;padding:11px 18px;' +
        'border:2px solid #E4DBF7;border-radius:8px;background:#fff;color:#4C1D95 !important;font-family:inherit;' +
        'font-size:15px;font-weight:700;text-decoration:none !important;white-space:nowrap;line-height:1.2;}' +
        '.header-actions a.tb-auth:hover{border-color:#4C1D95;background:#F7F3FF;}' +
        '@media (max-width:760px){.header-actions a.tb-auth{padding:9px 12px;font-size:13px;border-radius:8px;}}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  /* الصفحات اللي مفيهاش لينك دخول في الهيدر: نعمله هنا بنفس الشكل */
  function ensureAuthLink() {
    try {
      var host = document.querySelector('.header-actions');
      if (!host) return null;
      var a = host.querySelector('a.auth-link');
      if (a) return a;
      a = document.createElement('a');
      a.className = 'login-link auth-link tb-auth';
      a.setAttribute('data-tb', '1');
      a.href = 'login.html';
      a.textContent = 'تسجيل الدخول';
      a.style.visibility = 'hidden';
      injectAuthCss();
      try { host.insertBefore(a, host.firstChild); } catch (e) { host.appendChild(a); }
      return a;
    } catch (e) { return null; }
  }

  function syncAuthLinks() {
    try {
      var c = sbClientGlobal();
      if (!c || !c.auth || !c.auth.getSession) return;
      var done = false;
      ensureAuthLink();

      function unhide() {
        try { document.documentElement.classList.remove('auth-wait'); } catch (e) {}
        Array.prototype.forEach.call(document.querySelectorAll('a.tb-auth'), function (a) {
          a.style.visibility = 'visible';
        });
      }

      function paint(name, href) {
        Array.prototype.forEach.call(
          document.querySelectorAll('.header-actions .auth-link, header .auth-link, #mainNav .auth-link, #siteMenu .auth-link'),
          function (a) {
            if (!a) return;
            a.textContent = name;
            a.setAttribute('href', href);
            a.classList.remove('logout-link');
          }
        );
        Array.prototype.forEach.call(document.querySelectorAll('.tech-signup-link'), function (a) {
          a.style.display = 'none';
        });
        unhide();
      }

      function apply(user) {
        if (!user) { unhide(); return; }
        if (done) return;
        done = true;
        paint('طلباتي', 'customer.html');
        /* الفني عنده لوحة بدل «طلباتي» */
        try {
          c.from('technicians').select('id').eq('user_id', user.id).limit(1).then(function (r) {
            if (r && !r.error && r.data && r.data.length) paint('لوحة الفني', 'technician.html');
          }, function () {});
        } catch (e) {}
      }

      c.auth.getSession().then(function (res) {
        apply(res && res.data && res.data.session ? res.data.session.user : null);
      }, unhide);

      /* لو الـsession اتأخرت أو اتغيرت، الهيدر بيحدّث نفسه لما تخلص */
      if (c.auth.onAuthStateChange) {
        c.auth.onAuthStateChange(function (_evt, session) {
          apply(session ? session.user : null);
        });
      }
    } catch (e) {}
  }

  function boot() {
    try { linkLogo(); } catch (e) {}
    try { stickyHeader(); } catch (e) {}
    try { buildTabs(); } catch (e) {}
    try { syncAuthLinks(); } catch (e) {}
    if (build()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      try { linkLogo(); } catch (e) {}
      if (build() || tries > 12) clearInterval(t);
    }, 400);
  }

  try {
    if (document.documentElement) document.documentElement.className += ' tb-js';
  } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { try { linkLogo(); } catch (e) {} });
})();
/* =====================================================================
   REPAIR — الشريط العلوي الموحّد + قائمة التلات شرط
   - نفس القائمة في كل الصفحات: الرئيسية · خدماتنا · فنيين · من نحن · تواصل معنا
     + ملفي + الإشعارات + تسجيل خروج
   - القائمة بتفتح من الشمال، بارتفاع الشاشة، وفيها زرار إغلاق واحد بس
   ===================================================================== */
(function () {
  'use strict';

  var CSS = "header{position:relative;}\n.nav-toggle{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:2px solid #E4DBF7;border-radius:10px;background:#fff;color:#4C1D95;cursor:pointer;padding:0;flex:0 0 auto;}\n.nav-toggle:hover{border-color:#4C1D95;background:#F7F3FF;}\n.tb-overlay{position:fixed;inset:0;background:rgba(20,10,40,.5);opacity:0;visibility:hidden;transition:opacity .25s ease,visibility .25s ease;z-index:9400;}\n.tb-overlay.tb-on{opacity:1;visibility:visible;}\n.tb-drawer{position:fixed !important;top:0 !important;left:0 !important;right:auto !important;bottom:auto !important;width:min(340px,86vw) !important;height:100vh !important;height:100dvh !important;max-height:none !important;overflow-y:auto;overflow-x:hidden;display:flex !important;flex-direction:column !important;flex-wrap:nowrap !important;justify-content:flex-start !important;align-items:stretch !important;gap:3px;background:linear-gradient(170deg,#4C1D95 0%,#3B1578 55%,#2B0F5C 100%) !important;border:none !important;border-radius:0 !important;box-shadow:18px 0 44px rgba(20,10,40,.34);padding:14px 12px 22px !important;margin:0 !important;z-index:9500;transform:translateX(-100%);visibility:hidden;transition:transform .26s ease,visibility .26s ease;}\n.tb-drawer.tb-on{transform:translateX(0);visibility:visible;}\n.tb-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 6px 14px;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,.16);flex:0 0 auto;}\n.tb-head .tb-brand{font-size:18px;font-weight:800;color:#fff;letter-spacing:.6px;direction:ltr;display:inline-block;text-decoration:none !important;cursor:pointer;}\n.tb-drawer a.tb-brand{display:inline-block !important;width:auto !important;min-height:0 !important;padding:0 !important;margin:0 !important;background:none !important;border:none !important;gap:0 !important;font-size:18px !important;font-weight:800 !important;letter-spacing:.6px !important;text-decoration:none !important;line-height:1.2;}\n.tb-drawer a.tb-brand:hover,.tb-drawer a.tb-brand:active{background:none !important;}\na.tb-logo-link{text-decoration:none !important;cursor:pointer;}\na.tb-logo-link:hover,a.tb-logo-link:active,a.tb-logo-link:focus{text-decoration:none !important;}\nhtml.tb-sticky header{position:fixed !important;top:0 !important;left:0 !important;right:0 !important;width:100% !important;z-index:9200 !important;transform:translateY(0);transition:transform .2s ease,box-shadow .2s ease;will-change:transform;box-shadow:0 4px 16px rgba(20,10,40,.07);}\nhtml.tb-sticky.tb-hdr-hide header{transform:translateY(-102%) !important;box-shadow:none;}\nhtml.tb-sticky body.tb-lock header{transform:translateY(0) !important;}\n.tb-hdr-space{display:block;width:100%;height:0;margin:0;padding:0;border:0;}\nhtml:not(.tb-ready) #mainNav,html:not(.tb-ready) #siteMenu{visibility:hidden !important;}\nhtml.tb-noanim .tb-drawer,html.tb-noanim .tb-overlay,html.tb-noanim header{transition:none !important;}\n.tb-drawer a.tb-acc{display:flex !important;flex-direction:row !important;align-items:center !important;gap:11px !important;width:auto !important;min-height:0 !important;padding:10px 12px !important;margin:2px 2px 12px !important;border-radius:14px !important;background:rgba(255,255,255,.12) !important;border:1px solid rgba(255,255,255,.18) !important;text-decoration:none !important;flex:0 0 auto !important;}\n.tb-drawer a.tb-acc:hover,.tb-drawer a.tb-acc:active{background:rgba(255,255,255,.2) !important;}\n.tb-acc .tb-acc-av{width:40px;height:40px;border-radius:50%;background:#f49b36;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;line-height:1;padding-bottom:2px;box-sizing:border-box;overflow:hidden;flex:0 0 auto;}\n.tb-acc .tb-acc-av img{width:100%;height:100%;object-fit:cover;display:block;}\n.tb-acc .tb-acc-tx{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0;text-align:right;}\n.tb-acc .tb-acc-tx b{font-size:14.5px;font-weight:800;color:#fff !important;display:flex;align-items:center;gap:6px;min-width:0;width:auto;max-width:none;overflow:visible;}.tb-acc .tb-acc-name{flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;}.tb-acc .vrf{flex:0 0 auto;}\n.tb-acc .tb-acc-tx small{font-size:11.5px;color:rgba(255,255,255,.78) !important;font-weight:600;}.tb-acc .tb-acc-id{display:none;align-items:center;gap:6px;font-size:11.5px;font-weight:800;color:#FFD9AE !important;letter-spacing:.4px;direction:ltr;}.tb-acc .tb-acc-id.on{display:flex;}.tb-acc .tb-acc-id .cp{border:none;background:rgba(255,255,255,.18);color:#fff;border-radius:7px;padding:1px 6px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;line-height:1.6;}\n.tb-acc .tb-acc-ch{margin-inline-start:auto;width:18px;height:18px;color:rgba(255,255,255,.72);flex:0 0 auto;}\n.tb-acc .tb-acc-ch svg{width:18px;height:18px;display:block;}\n.tb-head span.tb-brand::after{content:'.';color:#f49b36;margin-left:1px;}\n.tb-close{width:38px;height:38px;border-radius:50%;border:none;background:rgba(255,255,255,.15);color:#fff;font-size:20px;line-height:1;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;padding:0;transition:background .18s;}\n.tb-close:hover{background:rgba(255,255,255,.28);}\n.tb-drawer>a,.tb-drawer>div{flex:0 0 auto !important;width:100% !important;box-sizing:border-box;}\n.tb-drawer a{display:flex !important;flex-direction:row !important;direction:rtl !important;justify-content:flex-start !important;align-items:center;gap:11px;text-align:right !important;width:100% !important;box-sizing:border-box;min-height:50px;padding:0 14px !important;border-radius:12px !important;color:#fff !important;text-decoration:none !important;font-size:15px !important;font-weight:700 !important;background:none !important;border:none !important;white-space:normal !important;flex:0 0 auto;letter-spacing:.2px;transition:background .16s;}\n.tb-drawer a::before,.tb-drawer a::marker{display:none !important;content:none !important;}\n.tb-drawer a:hover,.tb-drawer a:active{background:rgba(255,255,255,.13) !important;}\n.tb-drawer a.tb-active{background:rgba(255,255,255,.19) !important;}\n.tb-drawer a.tb-active::after{content:'';width:3px;height:22px;border-radius:2px;background:#f49b36;margin-left:auto;flex:0 0 auto;}\n.vrf{cursor:pointer;}\n.tb-ic{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;flex:0 0 auto;opacity:.95;}\n.tb-ic svg{width:19px;height:19px;display:block;}\n.tb-drawer a.tb-logout,.tb-drawer a.nav-logout{color:#FFC078 !important;background:rgba(244,155,54,.14) !important;border:1px solid rgba(244,155,54,.34) !important;margin-top:4px;font-weight:800 !important;}\n.tb-drawer a.tb-logout:hover,.tb-drawer a.nav-logout:hover{background:rgba(244,155,54,.24) !important;}\n.tb-drawer .nav-sep,.tb-drawer .tb-sep{height:1px;background:rgba(255,255,255,.14);margin:9px 8px;flex:0 0 auto;}\n.tb-js header .close-x,.tb-js header .nav-close,.tb-js header .menu-close{display:none !important;}\nbody.tb-lock{overflow:hidden;}\n.tb-js #mainNav:not([data-tb]),.tb-js #siteMenu:not([data-tb]){visibility:hidden !important;}\n@keyframes tbLogoOn{0%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}11%{filter:brightness(1.42) saturate(1.15) drop-shadow(0 0 18px rgba(244,155,54,.9));opacity:1}50%{filter:brightness(1.42) saturate(1.15) drop-shadow(0 0 18px rgba(244,155,54,.9));opacity:1}100%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}}\n@keyframes tbLogoLoop{0%,74%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}86%{filter:brightness(1.3) saturate(1.1) drop-shadow(0 0 16px rgba(244,155,54,.8));opacity:1}100%{filter:brightness(1) saturate(1) drop-shadow(0 0 0 rgba(244,155,54,0));opacity:1}}\nhtml:not([data-logo-motion='loop']) header .logo,html:not([data-logo-motion='loop']) header a.logo,html:not([data-logo-motion='loop']) .tb-drawer .tb-brand{animation:tbLogoOn 2.6s ease-in-out 1 both;transform-origin:center;}\nhtml[data-logo-motion='loop'] header .logo,html[data-logo-motion='loop'] header a.logo,html[data-logo-motion='loop'] .tb-drawer .tb-brand{animation:tbLogoLoop 9s ease-out infinite;transform-origin:center;}\nheader .logo img,header a.logo img{display:block;max-height:100%;}\n@media (prefers-reduced-motion: reduce){header .logo,header a.logo,.tb-drawer .tb-brand{animation:none !important;}}";

  var SITE = [
    { text: 'الرئيسية',    href: 'index.html',           keys: ['index.html', 'index.html#home', '#home'] },
    { text: 'شركائنا',     href: 'index.html#technicians', keys: ['index.html#technicians', '#technicians'] },
    { text: 'فنيين',       href: 'technicians.html',      keys: ['technicians.html'] },
    { text: 'من نحن',      href: 'index.html#about',      keys: ['index.html#about', '#about'] },
    { text: 'تواصل معنا',  href: 'index.html#contact',    keys: ['index.html#contact', '#contact'] }
  ];

  var menu = null;
  var LAST_ROLE = '';   // آخر دور معروف (tech / center_tech / customer / admin) — بيستخدمه بند «طلباتي»
  var DYN = [];   // بنود القائمة اللي بتتضاف من لوحة الأدمن (جدول nav_links)
  var DRAWER_HIDE = { 'الرسائل': 1, 'الخدمات': 1, 'خدماتنا': 1 };   // دول في البار السفلي بس
  var NAV = null;  // كل بنود القائمة من الجدول (أساسي + مضاف). null = استخدم القائمة الثابتة
  var lastOrder = '';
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
    'شركائنا': '<circle cx="8.5" cy="9" r="3.2"/><circle cx="16.2" cy="10" r="2.6"/><path d="M2.6 19.4a6 6 0 0 1 11.8 0"/><path d="M15 19.4a5 5 0 0 1 6.4-3.1"/>',
    'من نحن': '<circle cx="12" cy="12" r="9"/><path d="M12 10.4V17"/><path d="M12 7.4v.2"/>',
    'تواصل معنا': '<path d="M21 15.5V19a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3h3.5a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L9.5 10.9a14 14 0 0 0 3.6 3.6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    'دعوة': '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8 15.7 6.3"/><path d="M8.3 13.2l7.4 4.5"/>',
    'ملفي': '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    'الإشعارات': '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    'تسجيل خروج': '<path d="M9.5 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4.5"/><path d="M16 16.5l4.5-4.5L16 7.5"/><path d="M20.5 12H9"/>',
    'فعّل الإشعارات': '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    '__link': '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11.3 6.5"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    'طلباتي كعميل': '<path d="M8 6h11"/><path d="M8 12h11"/><path d="M8 18h11"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>',
    'الرسائل': '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.4 9.4 0 0 1-3.9-.8L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/>',
    'ساحة الطلبات': '<path d="M3 10.5v3a1.2 1.2 0 0 0 1.2 1.2H6l6 4.3V5.9L6 10.2H4.2A1.2 1.2 0 0 0 3 11.4z"/><path d="M16.2 8.6a5 5 0 0 1 0 6.8"/><path d="M19 6a9 9 0 0 1 0 12"/>'
  };

  /* الإملاء بيتغير من صفحة لصفحة (شركاؤنا / شركائنا) — بنوحّد الحروف قبل ما ندور على الأيقونة */
  function iconKey(txt) {
    var t = String(txt || '').trim();
    if (ICONS[t]) return t;
    var a = t.replace(/ؤ/g, 'ئ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
    if (ICONS[a]) return a;
    var b = t.replace(/ئ/g, 'ؤ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
    if (ICONS[b]) return b;
    return '';
  }

  function svgFor(txt) {
    var d = ICONS[txt] || ICONS[iconKey(txt)];
    if (!d) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }

  // بند من لوحة الأدمن: نفس شكل بنود القائمة بالظبط، وأيقونة لينك لو مالوش أيقونة خاصة
  function dynAnchor(it) {
    var a = document.createElement('a');
    a.className = 'tb-dyn';
    a.setAttribute('data-navlink', '1');

    var label = String(it.label || '').trim();
    var url = String(it.url || '').trim();
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var onIndex = (here === '' || here === 'index.html');

    var href = url;
    if (url.charAt(0) === '#') {
      href = onIndex ? url : ('index.html' + url);
    } else if (url.indexOf('index.html#') === 0) {
      var h = url.split('#')[1];
      href = (onIndex && h) ? ('#' + h) : url;
    }
    a.setAttribute('href', href);
    if (/^https?:\/\//i.test(url)) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }

    var ic = document.createElement('span');
    ic.className = 'tb-ic';
    ic.innerHTML = svgFor(iconKey(label) || '__link');
    a.appendChild(ic);
    a.appendChild(document.createTextNode(label));
    return a;
  }

  // بنجيب البنود مرة واحدة. لو الجدول مش موجود أو فاضي أو الطلب فشل، القائمة بتفضل زي ما هي.
  // «تواصل معنا»: لو الأدمن حاطط لينك تواصل في اللوحة (contact_links)، الدرج بياخده
  // بدل #contact. الأحدث id هو اللي بيفوز (نفس منطق index.html)، ولو مفيش ولا لينك فعّال بيفضل #contact.
  var CONTACT_URL = '';

  function applyContactHref() {
    if (!CONTACT_URL || !menu) return;
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      var t = String(a.textContent || '').trim();
      var h = String(a.getAttribute('href') || '').trim();
      var isContact = (t === 'تواصل معنا') || (h === '#contact') || (h === 'index.html#contact');
      if (!isContact) return;
      if (h === CONTACT_URL) return;
      a.setAttribute('href', CONTACT_URL);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
  }

  function loadContactLink() {
    var c = null;
    try { c = (typeof supabaseClient !== 'undefined' && supabaseClient) ? supabaseClient : window.supabaseClient; } catch (e) {}
    if (!c || !c.from) return;
    try {
      c.from('contact_links')
        .select('id,label,url,is_active')
        .order('sort_order', { ascending: true })
        .then(function (res) {
          if (!res || res.error || !Array.isArray(res.data)) return;
          var first = res.data
            .filter(function (x) { return x && x.is_active !== false && x.url; })
            .sort(function (a, b) { return (b.id || 0) - (a.id || 0); })[0];
          if (!first) return;
          CONTACT_URL = String(first.url);
          applyContactHref();
        }, function () {});
    } catch (e) {}
  }

  function loadNavLinks() {
    var c = null;
    try { c = (typeof supabaseClient !== 'undefined' && supabaseClient) ? supabaseClient : window.supabaseClient; } catch (e) {}
    if (!c || !c.from) return;
    try {
      c.from('nav_links')
        .select('label,url,sort_order,is_active,builtin_key')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .then(function (res) {
          // لو الجدول مش موجود أو الطلب فشل: بنسيب القائمة الثابتة زي ما هي.
          // لو الجدول موجود ورجّع صفر بنود ظاهرة، يبقى هو عايز كده: مفيش بنود خالص.
          if (!res || res.error || !Array.isArray(res.data)) return;
          NAV = res.data.filter(function (r) { return r && r.label && r.url; });
          if (menu) normalize();
        }, function () {});
    } catch (e) {}
  }

  // أي بند بيوصّل لقسم جوه الرئيسية (شركائنا): من الرئيسية قفزة داخل الصفحة،
  // ومن أي صفحة تانية على index.html#...
  function fixHashHrefs() {
    if (!menu) return;
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var onIndex = (here === '' || here === 'index.html');
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      var t = String(a.textContent || '').trim();
      var hit = null;
      SITE.forEach(function (it) { if (it.text === t && it.href.indexOf('#') !== -1) hit = it; });
      if (!hit) return;
      var hash = hit.href.split('#')[1];
      a.setAttribute('href', onIndex ? ('#' + hash) : hit.href);
    });
  }

  function decorate() {
    if (!menu) return;
    fixHashHrefs();
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      // اللوجو وصف الحساب مش بنود في القائمة: مينفعش ياخدوا خلفية «الصفحة الحالية»
      if (String(a.className || '').indexOf('tb-brand') !== -1) { a.classList.remove('tb-active'); return; }
      if (String(a.className || '').indexOf('tb-acc') !== -1) { a.classList.remove('tb-active'); return; }
      var t = String(a.textContent || '').trim();
      var d = iconKey(t) || (isLogout(a) ? 'تسجيل خروج' : '');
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
        // البنود اللي بتشاور على أقسام جوه الرئيسية متتعلّمش غير لما نكون واقفين عليها
        if (target === '#technicians' || target === '#referral') isHere = (hash === target);
      } else {
        isHere = (f === here) && (!target || target === hash);
      }
      if (isHere) a.classList.add('tb-active'); else a.classList.remove('tb-active');
    });
  }

  function linkLogo() {
    var logos = document.querySelectorAll('header .logo, .site-header .logo');
    Array.prototype.forEach.call(logos, function (el) {
      if (!el || el.tagName === 'A' || el.__tbLogo) return;
      var a = document.createElement('a');
      a.className = (el.className ? el.className + ' ' : '') + 'tb-logo-link';
      a.href = 'index.html';
      a.setAttribute('aria-label', 'REPAIR');
      a.innerHTML = el.innerHTML;
      a.__tbLogo = '1';
      // branding.js بيراقب [data-brand] — لازم ينقله للعنصر الجديد وإلا بيرسم اللوجو تاني
      if (el.getAttribute && el.getAttribute('data-brand')) a.setAttribute('data-brand', el.getAttribute('data-brand'));
      if (el.className && String(el.className).indexOf('brand-cached') !== -1) a.className += ' brand-cached';
      if (el.parentNode) el.parentNode.replaceChild(a, el);
    });
  }

  /* ===== هيدر بيختفي مع النزول وبيرجع أول ما تطلع ===== */
  function stickyHeader() {
    if (window.REPAIR_NO_STICKY) return;   // صفحات اللوحة بتوقف اللزق بنفسها
    var hdr = document.querySelector('header');
    if (!hdr || hdr.__tbSticky) return;
    hdr.__tbSticky = '1';

    var root = document.documentElement;
    root.className += ' tb-sticky';

    var spacer = document.createElement('div');
    spacer.className = 'tb-hdr-space';
    if (hdr.parentNode) hdr.parentNode.insertBefore(spacer, hdr.nextSibling);

    function measure() {
      var h = hdr.offsetHeight || 0;
      spacer.style.height = h + 'px';
      root.style.scrollPaddingTop = h + 'px';
    }
    measure();
    window.addEventListener('resize', measure);
    if (window.MutationObserver) {
      try { new MutationObserver(measure).observe(hdr, { childList: true, subtree: true, attributes: true }); } catch (e) {}
    }
    setTimeout(measure, 300);
    setTimeout(measure, 1200);

    var TOP = 90;        // قريب من أول الصفحة: يفضل ظاهر دايماً
    var DOWN = 6;        // لازم ينزل شوية قبل ما يختفي
    var UP = 2;          // طلوع بسيط جداً يرجّعه
    var lastY = window.pageYOffset || root.scrollTop || 0;
    var tick = false;

    function show() { root.classList.remove('tb-hdr-hide'); }
    function hide() { root.classList.add('tb-hdr-hide'); }

    function update() {
      tick = false;
      if (document.body.classList.contains('tb-lock')) { show(); return; }
      var y = window.pageYOffset || root.scrollTop || 0;
      var d = y - lastY;
      if (y <= TOP) { show(); }
      else if (d >= DOWN) { hide(); }
      else if (d <= -UP) { show(); }
      lastY = y;
    }

    window.addEventListener('scroll', function () {
      if (tick) return;
      tick = true;
      var ran = false;
      var run = function () { if (ran) return; ran = true; update(); };
      if (window.requestAnimationFrame) window.requestAnimationFrame(run);
      setTimeout(run, 80); // احتياطي لو الـrAF متأخر أو المتصفح موقّفه
    }, { passive: true });

    window.addEventListener('load', measure);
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

  /* الإشعارات بقت من الجرس اللي في الهيدر — اللي يفضل في القائمة هو
     «فعّل الإشعارات» وبيظهر بس لو الإذن لسه متفعّلش. */
  function pushGranted() {
    try { return !!(window.Notification && window.Notification.permission === 'granted'); }
    catch (e) { return false; }
  }

  function makePushLink() {
    var a = document.createElement('a');
    a.href = '#';
    a.id = 'navPush';
    a.textContent = 'فعّل الإشعارات';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var b = document.getElementById('pushEnable');
      if (b) b.click();
      else if (window.Notification && window.Notification.requestPermission) {
        try { window.Notification.requestPermission(); } catch (err) {}
      }
      setTimeout(close, 120);
    });
    return a;
  }

  var PROFILE_RE = /(^|\/)(cust-profile|profile|tech-profile)\.html/i;
  var profileHref = (window.REPAIR_PROFILE_HREF || 'cust-profile.html');

  function isProfile(a) {
    try { return PROFILE_RE.test(String(a.getAttribute('href') || '')); } catch (e) { return false; }
  }

  function initials(name) {
    var t = String(name || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    var ch = t.charAt(0);
    return /[A-Za-z\u0600-\u06FF]/.test(ch) ? ch : '';
  }

  function findProfileHref() {
    // الصفحة بتقول ملفها بنفسها (الفني profile.html، العميل cust-profile.html)
    if (window.REPAIR_PROFILE_HREF) return window.REPAIR_PROFILE_HREF;
    // لكل صفحة ملفها الصح — مش cust-profile دايماً
    var path = String(location.pathname || '').toLowerCase();
    if (path.indexOf('admin') !== -1 || path.indexOf('center') !== -1) return 'index.html';
    if (path.indexOf('technician') !== -1) return 'profile.html';
    if (path.indexOf('tech-profile') !== -1) return 'technicians.html';
    if (path.indexOf('customer') !== -1) return 'cust-profile.html';
    var a = document.querySelector('header .hdr-avatar, header a[href*="profile.html"]');
    if (a) {
      var h = a.getAttribute('href') || '';
      if (h && !/^#/.test(h)) return h;
    }
    return profileHref || 'cust-profile.html';
  }

  // الجلسة المحفوظة في المتصفح — بنقراها على طول من غير أي طلب شبكة،
  // عشان صف الحساب ما يفضلش «حسابي» لو getSession اتأخر أو فشل.
  function cachedUser() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('-auth-token') === -1) continue;
        var v = JSON.parse(localStorage.getItem(k) || 'null');
        var u = (v && v.user) || (v && v.currentSession && v.currentSession.user) || null;
        if (u && u.id) return u;
      }
    } catch (e) {}
    return null;
  }

  /* «طلباتي» في الشريط الجانبي — للفني بس (الفني بيقدر يطلب زي العميل)، والعميل عنده الزرار فوق */
  function ensureMyOrders() {
    if (!menu) return;
    var role = LAST_ROLE || '';
    var isTech = (role === 'tech' || role === 'center_tech');
    var ex = menu.querySelector('a[data-tb-myorders]');
    if (!isTech) {
      if (ex && ex.parentNode) ex.parentNode.removeChild(ex);
      return;
    }
    if (ex) return;
    var a = document.createElement('a');
    a.setAttribute('data-tb-myorders', '1');
    a.setAttribute('href', 'customer.html');
    var ic = document.createElement('span');
    ic.className = 'tb-ic';
    ic.innerHTML = svgFor('طلباتي كعميل');
    a.appendChild(ic);
    a.appendChild(document.createTextNode('طلباتي'));
    var home = null;
    Array.prototype.slice.call(menu.querySelectorAll('a')).some(function (x) {
      if (String(x.textContent || '').trim().indexOf('الرئيسية') === 0) { home = x; return true; }
      return false;
    });
    if (home && home.parentNode) menu.insertBefore(a, home.nextSibling);
    else menu.appendChild(a);
  }

  function buildAccount() {
    if (!menu) return;
    // الكارت بيظهر في كل الصفحات — وفي اللوحة وصفحة المركز بيودّي على نفس اللوحة
    var pth = String(location.pathname || '').toLowerCase();
    var isAdminPage = pth.indexOf('admin') !== -1;
    var isCenterPage = (pth.indexOf('center') !== -1 && pth.indexOf('center-') === -1);
    var accHref = isAdminPage ? 'admin.html' : (isCenterPage ? 'center.html' : findProfileHref());
    var accLabel = isAdminPage ? 'لوحة الإدارة' : (isCenterPage ? 'لوحة المركز' : 'الملف الشخصي');
    var row = menu.querySelector('.tb-acc');
    // رسمة واحدة بس: أي نداء تاني (retry أو normalize) ما بيعيدش الرسم
    if (row && row.__tbPainted) {
      row.setAttribute('href', accHref);
      return;
    }
    if (!row) {
      row = document.createElement('a');
      row.className = 'tb-acc';
      row.innerHTML = '<span class="tb-acc-av"></span>' +
        '<span class="tb-acc-tx"><b><span class="tb-acc-name"></span></b><span class="tb-acc-id"></span><small>' + accLabel + '</small></span>';
      var head = menu.querySelector('.tb-head');
      if (head && head.nextSibling) menu.insertBefore(row, head.nextSibling);
      else if (head) menu.appendChild(row);
      else menu.insertBefore(row, menu.firstChild);
    }
    row.setAttribute('href', accHref);

    /* ذاكرة قصيرة للصف: نفس الاسم والصورة والعلامة في كل صفحة،
       ومن غير ما نستنى الشبكة كل مرة. مفتاحها الحساب نفسه. */
    var ACC_KEY = 'repair:acc:v1';
    function readCache(u) {
      try {
        var o = JSON.parse(localStorage.getItem(ACC_KEY) || 'null');
        if (o && u && String(o.id) === String(u.id) && o.name) return o;
      } catch (e) {}
      return null;
    }
    function writeCache(rec) {
      try { localStorage.setItem(ACC_KEY, JSON.stringify(rec)); } catch (e) {}
    }
    function hideRow() {
      row.style.visibility = 'hidden';
      row.style.display = 'none';
      row.removeAttribute('aria-busy');
    }
    /* الاسم من بيانات الحساب المحفوظة — بس لو اسم حقيقي (مش رقم ولا إيميل) */
    function metadataRecord(u) {
      var m = (u && u.user_metadata) || {};
      var n = String(m.full_name || m.name || m.display_name || '').trim();
      if (!n) return null;
      return { name: n, photo: m.avatar_url || '' };
    }
    /* رسمة واحدة للصف: نفس الداتا = مش بنعيد الرسم */
    var accKey = '';
    function applyRecord(u, rec, role) {
      if (!rec || !String(rec.name || '').trim()) { hideRow(); return; }
      // الكود جزء من المفتاح — من غيره الصف المحفوظ في الكاش كان بيمنع رسم الـ ID
      var key = [rec.name, rec.photo || '', role || '', rec.code || ''].join('|');
      if (key === accKey) return;
      accKey = key;
      paint(rec.name, rec.photo, role);
      paintCode(rec.code);
      setChipUid(row.querySelector('.tb-acc-tx b'), u && u.id);
      writeCache({ id: u && u.id, name: rec.name, photo: rec.photo, role: role || '', verified: rec.verified === true, code: rec.code || '' });
      row.__tbPainted = true;
      row.style.display = '';
      row.style.visibility = '';
      row.removeAttribute('aria-busy');
      try { ensureMyOrders(); } catch (e) {}
    }

    var lastPaint = { name: '', photo: '', role: '' };
    var STAFF = '';   // 'admin' لو الحساب مالك أو مشرف (الاتنين ليهم نفس العلامة)

    var CP_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5.5 15H5A1.5 1.5 0 0 1 3.5 13.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5"/></svg>';
    var CP_OK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9 17.5 20 6.5"/></svg>';

    function paintCode(code) {
      var el = row.querySelector('.tb-acc-id');
      if (!el) return;
      var val = String(code || '').trim();
      el.innerHTML = '';
      if (!val) { el.className = 'tb-acc-id'; return; }
      el.className = 'tb-acc-id on';
      var t = document.createElement('span');
      t.textContent = 'ID ' + val;
      el.appendChild(t);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cp';
      b.setAttribute('title', 'انسخ');
      b.setAttribute('aria-label', 'انسخ الـ ID');
      b.innerHTML = CP_ICON;
      b.style.cssText = 'background:none;border:none;padding:0;margin:0;display:inline-flex;align-items:center;cursor:pointer;color:inherit;opacity:.85;font-family:inherit;';
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        copyCode(val, b);
      });
      el.appendChild(b);

      // دبل كليك أو ضغطة مطولة على سطر الـ ID بينسخو
      if (!el.__cpWired) {
        el.__cpWired = true;
        el.addEventListener('dblclick', function (ev) {
          ev.preventDefault();
          copyCode(val, el.querySelector('.cp'));
        });
        var tmr = null;
        el.addEventListener('touchstart', function () {
          tmr = setTimeout(function () { copyCode(val, el.querySelector('.cp')); }, 550);
        }, { passive: true });
        ['touchend', 'touchmove', 'touchcancel'].forEach(function (evn) {
          el.addEventListener(evn, function () { if (tmr) { clearTimeout(tmr); tmr = null; } }, { passive: true });
        });
      }
    }

    function copyCode(val, btn) {
      copyText(val);
      if (!btn) return;
      btn.innerHTML = CP_OK;
      btn.style.color = '#7CE38B';
      setTimeout(function () { btn.innerHTML = CP_ICON; btn.style.color = ''; }, 1300);
    }

    function copyText(v) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(v); return; }
      } catch (e) {}
      try {
        var ta = document.createElement('textarea');
        ta.value = v;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {}
    }

    function setChipUid(node, uid) {
      if (!node || uid == null) return;
      var ch = node.querySelector ? node.querySelector('.vrf') : null;
      if (ch) ch.setAttribute('data-vrf-uid', String(uid));
    }

    /* حالة التوثيق من نفس مصدر قايمة الفنيين: عمود verified في صف الفني/العميل.
       بتتنادى بعد الرسم، فلو الصف اتوثّق بعد آخر زيارة العلامة تظهر على طول. */
    function ensureBadge(u) {
      if (!u || !u.id || !window.vrfPaint) return;
      var b = row.querySelector('.tb-acc-tx b');
      if (!b) return;
      if (STAFF) return;                       // علامة الإدارة الذهبية اترسمت خلاص
      if (b.querySelector('.vrf')) { setChipUid(b, u.id); return; }
      lookupRow(u).then(function (rec) {
        var role = (rec && rec.verified === true) ? (rec.role || '') : '';
        if (!role) return;
        var bb = row.querySelector('.tb-acc-tx b');
        if (!bb) return;
        window.vrfPaint(bb, role, 'sm', true);
        setChipUid(bb, u.id);
        var cacheRec = readCache(u) || { id: u.id, name: String(bb.textContent || '').trim(), photo: '' };
        cacheRec.role = role;
        cacheRec.verified = true;
        writeCache(cacheRec);
      }).catch(function () {});
    }

    function paint(name, photo, role) {
      var av = row.querySelector('.tb-acc-av');
      var b = row.querySelector('.tb-acc-tx b');
      var nameEl = row.querySelector('.tb-acc-name');
      var label = String(name || '').trim();
      if (!label) { hideRow(); return; }
      lastPaint = { name: name, photo: photo, role: role || '' };
      LAST_ROLE = role || '';
      // الاسم في span لوحده (هو اللي بيتقصّر بثلاث نقط) والعلامة جنبه في <b> عمرها ما تتقص
      if (nameEl) nameEl.textContent = label;
      else if (b) b.textContent = label;
      // علامة التوثيق جنب الاسم (نفس خريطة verify-badge.js، مقاس صغير).
      // الدرج خلفيته غامقة، فالعلامة بتاخد قرص فاتح وراها عشان تبان.
      if (b && window.vrfPaint) {
        var r = STAFF || role || '';
        window.vrfPaint(b, r, 'sm', true);
      }
      if (!av) return;
      var ini = initials(label);
      if (!ini) {
        var ch = label.replace(/\s+/g, '').charAt(0);
        ini = ch || 'ح';
      }
      if (photo) {
        av.innerHTML = '<img alt="">';
        var img = av.querySelector('img');
        img.onerror = function () { av.textContent = ini; };
        img.src = photo;
      } else {
        av.textContent = ini;
      }
    }
    // الاسم الحقيقي: نفس مصدر الملف الشخصي (user_metadata). لو فاضي بندوّر
    // في جدول الحساب/العملاء/الفنيين، وبعدين الموبايل أو أول جزء من الإيميل. مش بنحط «؟» أبداً.
    function fromUser(u) {
      var m = (u && u.user_metadata) || {};
      var n = m.full_name || m.name || m.display_name || '';
      if (String(n).trim()) return String(n).trim();
      var ph = String(m.phone || '').replace(/\D/g, '');
      if (ph) return ph;
      var em = String((u && u.email) || '');
      if (em.indexOf('@') > 0) return em.split('@')[0];
      return 'حسابي';
    }

    // اسم واحد للشخص في كل الصفحات.
    // الترتيب: صف الفني (هو اللي بيكتبه في ملفه واللي العملاء بيشوفوه) →
    // صف العميل → اسم الحساب → الإيميل. مفيش اسم بيتغيّر مع الصفحة.
    // الصورة زي ما هي: صورة الفني لو له صف فني، وإلا صورة الحساب.
    // العلامة: متوثّق لو أي صف من صفوفه متوثّق.
    // supabaseClient معرّف بـ const، فهو مش على window — لازم نقراه بالاسم
    function sbClient() {
      try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
      return window.supabaseClient || null;
    }

    /* أرقام محتملة لنفس الموبايل: 01xxxxxxxxx، ومن غير كود الدولة، وآخر 11 رقم */
    function phoneVariants(u) {
      var m = (u && u.user_metadata) || {};
      var raw = String(m.phone || (u && u.phone) || '').replace(/\D/g, '');
      var out = [];
      function add(v) { if (/^01\d{9}$/.test(v) && out.indexOf(v) === -1) out.push(v); }
      add(raw);
      add(raw.slice(-11));
      if (raw.length > 11) add('0' + raw.slice(-10));
      return out;
    }

    function lookupRow(u) {
      var sb = sbClient();
      if (!sb) return Promise.resolve(null);

      function one(table, col, val) {
        try {
          return sb.from(table).select('*').eq(col, val).limit(1).then(function (r) {
            return (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
          }).catch(function () { return null; });
        } catch (e) { return Promise.resolve(null); }
      }

      // صفوف كتير قديمة user_id بتاعها فاضي، فالبحث بالحساب لوحده بيرجع «مفيش».
      // بنكمّل بالرقم (نفس رقم التسجيل) على صفوف لسه مش مربوطة بحساب.
      function byPhone(ph) {
        if (!ph || !ph.length) return Promise.resolve([null, null]);
        function q(table) {
          try {
            return sb.from(table).select('*').in('phone', ph).limit(1).then(function (r) {
              var row = (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
              return (row && !row.user_id) ? row : null;   // صف مربوط بحساب تاني مش بنلمسه
            }, function () { return null; });
          } catch (e) { return Promise.resolve(null); }
        }
        return Promise.all([q('technicians'), q('customers')]).then(function (r) {
          return [r[0], r[1]];
        }).catch(function () { return [null, null]; });
      }

      return Promise.all([
        one('technicians', 'user_id', u.id),
        one('customers', 'user_id', u.id),
        one('accounts', 'id', u.id)
      ]).then(function (res) {
        var t = res[0] || null, c = res[1] || null, a = res[2] || null;
        if (t || c) return [t, c, a];
        /* صفوف قديمة مش مربوطة بحساب: السيرفر بيرجّع صف صاحب الحساب نفسه بالرقم */
        try {
          return sb.rpc('my_profile_row').then(function (rr) {
            var d = (rr && !rr.error) ? rr.data : null;
            var row = d && d.row ? d.row : null;
            if (row) return [d.kind === 'technician' ? row : null, d.kind === 'customer' ? row : null, a];
            return byPhone(phoneVariants(u)).then(function (p) { return [p[0], p[1], a]; });
          }, function () {
            return byPhone(phoneVariants(u)).then(function (p) { return [p[0], p[1], a]; });
          });
        } catch (e) {
          return byPhone(phoneVariants(u)).then(function (p) { return [p[0], p[1], a]; });
        }
      }).then(function (res) {
        var t = res[0] || null, c = res[1] || null, a = res[2] || null;

        var techName = t ? String(t.full_name || '').trim() : '';
        var custName = c ? String(c.full_name || '').trim() : '';
        var accName = a ? String(a.full_name || '').trim() : '';

        var name = techName || custName || accName || '';
        var photo = (t && t.photo_url) ? t.photo_url : String(((u && u.user_metadata && u.user_metadata.avatar_url) || '') || '');
        var code = String((t && t.code) || (c && c.code) || (a && a.code) || '').trim();
        var role = t ? (t.center_id ? 'center_tech' : 'tech') : (c ? 'customer' : '');
        var verified = !!((t && t.verified === true) || (c && c.verified === true) || (a && a.verified === true));

        if (!name && !photo && !verified) return { name: '', photo: '', role: role, verified: false, table: '', code: code };
        return { name: name, photo: photo, role: role, verified: verified, table: t ? 'technicians' : (c ? 'customers' : 'accounts'), code: code };
      }).catch(function () { return null; });
    }

    // هل الحساب ده إدارة؟ بنسأل admin_roles: المالك والمشرف ليهم نفس العلامة الذهبية

    /* ===== رسم واحد للصف =====
       مفيش رسم من بيانات التسجيل وانت مستني القراءة: الصف بيفضل مستخفي
       (ومكانه محجوز بالـCSS فمفيش زحزحة)، ولما البيانات توصل بنرسم الاسم
       والصورة والعلامة مع بعض مرة واحدة.
       الاستثناء الوحيد: لو القراءة فشلت أو خدت أكتر من ٢.٥ ثانية، بنرسم
       من بيانات الحساب المحفوظة مرة واحدة وبنقفل. */
    var painted = false;
    // لو فيه نسخة محفوظة من نفس الحساب، الصف بيظهر بيها في نفس اللحظة (من غير أي انتظار)
    var earlyRec = readCache(cachedUser());
    if (earlyRec) { applyRecord(cachedUser(), earlyRec, earlyRec.role || ''); }
    else { row.style.visibility = 'hidden'; row.setAttribute('aria-busy', 'true'); }

    function finish(u, resolved, pubRole) {
      // الصف موجود بس من غير اسم؟ بناخد الاسم من بيانات الحساب — الكارت ما يختفيش
      if (resolved && !String(resolved.name || '').trim()) {
        var metaName = metadataRecord(u);
        if (metaName) { resolved.name = metaName.name; resolved.photo = resolved.photo || metaName.photo; }
      }
      var rec = resolved || readCache(u);
      var role = STAFF || (rec && rec.verified === true ? (rec.role || '') : '') || pubRole || '';
      if (!rec) {
        // مفيش قراءة ولا كاش: بنستخدم اسم الحساب المحفوظ، وبنحفظه عشان يثبت بعد كده
        var meta = metadataRecord(u);
        if (meta) { applyRecord(u, meta, role); return; }
        if (!row.__tbPainted) hideRow();
        return;
      }
      applyRecord(u, rec, role || (rec.role || ''));
    }

    // نفس المصدر اللي القوايم بتستخدمه (verify-badge: جدول الفنيين/العملاء + verified)
    function publicVerified(u) {
      if (!u) return Promise.resolve('');
      var id = String(u.id);
      var maps = (window.vrfMap)
        ? Promise.all([window.vrfMap('technicians', 'user_id'), window.vrfMap('customers', 'user_id')])
        : Promise.resolve([{}, {}]);
      return maps.then(function (m) {
        var t = m[0] || {}, c = m[1] || {};
        if (t[id]) return 'tech';
        if (c[id]) return 'customer';
        // الصفوف القديمة اللي user_id بتاعها فاضي: بنسأل بالرقم
        var ph = phoneVariants(u);
        var sb = sbClient();
        if (!ph.length || !sb || !sb.from) return '';
        function q(table) {
          try {
            var cols = 'user_id, verified, phone' + (table === 'technicians' ? ', center_id' : '');
            return sb.from(table).select(cols).in('phone', ph).limit(1)
              .then(function (r) {
                var row = (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
                return (row && !row.user_id && row.verified === true) ? row : null;
              }, function () { return null; });
          } catch (e) { return Promise.resolve(null); }
        }
        return Promise.all([q('technicians'), q('customers')]).then(function (r) {
          if (r[0]) return r[0].center_id ? 'center_tech' : 'tech';
          if (r[1]) return 'customer';
          return '';
        });
      }).catch(function () { return ''; });
    }

    function staffRole() {
      var sb = sbClient();
      if (!sb || !sb.rpc) return Promise.resolve('');
      return sb.rpc('admin_roles_me').then(function (r) {
        var v = (r && !r.error && typeof r.data === 'string') ? r.data : '';
        return (v === 'owner' || v === 'moderator') ? 'admin' : '';
      }).catch(function () { return ''; });
    }

    // أول حاجة: لو فيه نسخة محفوظة من نفس الحساب، الصف يظهر بيها على طول
    (function () {
      var cu = cachedUser();
      var cr = readCache(cu);
      if (cr) applyRecord(cu, cr, cr.role || '');
    })();

    function resolve() {
      var early = cachedUser();
      var sb = sbClient();
      var sess = Promise.resolve(early);
      if (sb && sb.auth && sb.auth.getSession) {
        sess = sb.auth.getSession().then(function (r) {
          return (r && r.data && r.data.session) ? r.data.session.user : early;
        }).catch(function () { return early; });
      }
      return sess.then(function (u) {
        if (!u) return null;
        var m = u.user_metadata || {};
        // الفني: «حسابي» لازم تفتح ملفه هو (profile.html) مش ملف العميل
        if (String(m.role || '').toLowerCase() === 'technician' && /cust-profile\.html/i.test(String(row.getAttribute('href') || ''))) {
          row.setAttribute('href', 'profile.html');
        }
        return Promise.all([lookupRow(u), staffRole(), publicVerified(u)]).then(function (res) {
          STAFF = res[1] || '';
          return { u: u, row: res[0], pub: res[2] || '' };
        });
      }).catch(function () { return null; });
    }

    var timedOut = false;
    var guard = setTimeout(function () {
      timedOut = true;
      if (row.__tbPainted) return;      // اترسم خلاص — مفيش داعي لأي رسم احتياطي
      finish(cachedUser(), null);
    }, 4000);

    resolve().then(function (res) {
      clearTimeout(guard);
      if (timedOut || painted) return;      // الرسم الاحتياطي سبق
      if (!res || !res.u) { finish(cachedUser(), null, ''); return; }
      finish(res.u, res.row, res.pub);
      ensureBadge(res.u);
      setTimeout(function () { ensureBadge(cachedUser() || res.u); }, 1600);
      ensureLogout(res.u);
    }).catch(function () { clearTimeout(guard); finish(cachedUser(), null); });

    // أي توثيق/إلغاء توثيق من اللوحة بيحدّث العلامة هنا فورًا
    try {
      window.addEventListener('repair:verified', function () {
        var u = cachedUser();
        if (!u) return;
        lookupRow(u).then(function (rec) {
          if (!rec) return;
          row.__tbPainted = false;
          accKey = '';
          finish(u, rec);
        });
      });
    } catch (e) {}

    // لو العلامة اترسمت قبل ما verify-badge.js يوصل، بنحطها مرة واحدة (مش بنعيد الرسم)
    try {
      window.addEventListener('repair:badge-ready', function () {
        var b = row.querySelector('.tb-acc-tx b');
        if (!b || !window.vrfPaint) return;
        var role = STAFF || lastPaint.role || '';
        if (role) {
          if (!b.querySelector('.vrf')) window.vrfPaint(b, role, 'sm', true);
          return;
        }
        // الدور لسه ما وصلش: بنسأل خريطة العلامة نفسها (نفس مصدر القوايم)
        publicVerified(cachedUser()).then(function (p) {
          if (!p) return;
          lastPaint.role = p;
          var bb = row.querySelector('.tb-acc-tx b');
          if (bb && !bb.querySelector('.vrf')) window.vrfPaint(bb, p, 'sm', true);
        });
      });
    } catch (e) {}
  }



  /* ===== كارت تعريفي عند دوس علامة التوثيق =====
     العلامة نفسها بس هي اللي بتتضغط (مش الاسم ولا الصورة)، والكارت بيقول
     نوع الحساب ومعنى العلامة، واسم المركز ولوجوه لو فني تابع لمركز،
     ولو البيانات ناقصة بيقول ناقص إيه. بيتقفل بالدوس بره أو Esc. */
  (function () {
    var POP_ID = 'vrf-pop';
    var ROLE_TITLE = {
      customer: 'عميل موثق',
      tech: 'فني حر',
      center_tech: 'فني تابع لمركز',
      center: 'مركز موثق',
      admin: 'إدارة',
      owner: 'إدارة',
      moderator: 'إدارة'
    };

    function authUser() {
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i) || '';
          if (k.indexOf('-auth-token') === -1) continue;
          var v = JSON.parse(localStorage.getItem(k) || 'null');
          var u = (v && v.user) || (v && v.currentSession && v.currentSession.user) || null;
          if (u && u.id) return u;
        }
      } catch (e) {}
      return null;
    }

    function sbAny() {
      try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
      return window.supabaseClient || null;
    }

    function popClose() {
      var old = document.getElementById(POP_ID);
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }

    function line(txt, kind) {
      var d = document.createElement('div');
      d.textContent = txt;
      if (kind === 'muted') d.style.cssText = 'color:#6B6480;font-weight:600;margin-top:4px';
      if (kind === 'warn') d.style.cssText = 'color:#b45309;font-weight:700;margin-top:6px';
      return d;
    }

    function missingFor(kind, row) {
      var miss = [];
      var name = String(row.full_name || row.name || '').trim();
      var phone = String(row.phone || '').replace(/\D/g, '');
      if (!name) miss.push('الاسم');
      if (phone.length !== 11) miss.push('الموبايل');
      if (kind === 'customer' || kind === 'center') {
        if (!String(row.address || '').trim()) miss.push('العنوان');
      }
      if (kind !== 'customer') {
        if (!String(row.governorate || '').trim()) miss.push('المحافظة');
        if (!String(row.city || '').trim()) miss.push('المدينة');
      }
      if (kind === 'tech' || kind === 'center_tech') {
        if (!String(row.specialty || '').trim()) miss.push('التخصص');
      }
      return miss;
    }

    function one(table, col, val) {
      var c = sbAny();
      if (!c || !c.from || val == null || val === '') return Promise.resolve(null);
      try {
        return c.from(table).select('*').eq(col, val).limit(1).then(function (r) {
          return (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
        }, function () { return null; });
      } catch (e) { return Promise.resolve(null); }
    }

    /* الجداول الأصلية مبقتش مقروءة للزائر — بنقرا من العرض العام، ولو مش موجود نرجع للجدول */
    function oneSafe(view, table, col, val) {
      return one(view, col, val).then(function (r) { return r || one(table, col, val); });
    }

    function place(box, chip) {
      var r = chip.getBoundingClientRect();
      var w = box.offsetWidth, h = box.offsetHeight;
      var vw = window.innerWidth, vh = window.innerHeight;
      var minL = 8, maxR = vw - 8;
      var host = null;
      try { host = chip.closest('.tb-drawer') || chip.closest('.tb-acc'); } catch (e) {}
      if (host && host !== chip) {
        var hr = host.getBoundingClientRect();
        if (hr.width > 100) { minL = Math.max(8, hr.left + 8); maxR = Math.min(vw - 8, hr.right - 8); }
      }
      var left = r.left + r.width / 2 - w / 2;
      if (left < minL) left = minL;
      if (left + w > maxR) left = maxR - w;
      var top = r.bottom + 8;
      if (top + h > vh - 8) top = Math.max(8, r.top - 8 - h);
      box.style.left = left + 'px';
      box.style.top = top + 'px';
    }

    function target(chip) {
      var role = chip.getAttribute('data-vrf-role') || '';
      var uid = chip.getAttribute('data-vrf-uid') || '';
      var href = '';
      try {
        var a = chip.closest('a[href*="tech-profile"], a[href*="center-profile"]');
        href = a ? a.getAttribute('href') : '';
      } catch (e) {}
      if (!href) href = String(location.pathname || '') + String(location.search || '');
      var m = /(tech-profile|center-profile)\.html\?id=([^&#]+)/.exec(href);
      return { role: role, uid: uid, kind: m ? m[1] : '', id: m ? decodeURIComponent(m[2]) : '' };
    }

    function details(box, t, titleEl) {
      var p;
      if (t.kind === 'center-profile' && t.id) p = oneSafe('public_center_cards', 'centers', 'id', t.id).then(function (c) { return { kind: 'center', row: c }; });
      else if (t.kind === 'tech-profile' && t.id) p = oneSafe('public_techs', 'technicians', 'id', t.id).then(function (row) { return { kind: 'tech', row: row }; });
      else if (t.uid) {
        p = oneSafe('public_techs', 'technicians', 'user_id', t.uid).then(function (row) {
          if (row) return { kind: 'tech', row: row };
          return oneSafe('public_customers', 'customers', 'user_id', t.uid).then(function (c) { return { kind: 'customer', row: c }; });
        }).then(function (res) {
          if (res && res.row) return res;
          // نفس الحالة القديمة: الصف مش مربوط بالحساب — بندوّر بالرقم
          var u = authUser();
          var m = (u && u.user_metadata) || {};
          var raw = String(m.phone || (u && u.phone) || '').replace(/\D/g, '');
          var ph = [];
          [raw, raw.slice(-11), (raw.length > 11 ? '0' + raw.slice(-10) : '')].forEach(function (v) {
            if (/^01\d{9}$/.test(v) && ph.indexOf(v) === -1) ph.push(v);
          });
          if (!ph.length) return res;
          var c = sbAny();
          if (!c || !c.from) return res;
          function q(table) {
            try {
              return c.from(table).select('*').in('phone', ph).limit(1).then(function (r) {
                return (r && !r.error && r.data && r.data[0]) ? r.data[0] : null;
              }, function () { return null; });
            } catch (e) { return Promise.resolve(null); }
          }
          return Promise.all([q('technicians'), q('customers')]).then(function (r) {
            if (r[0]) return { kind: 'tech', row: r[0] };
            if (r[1]) return { kind: 'customer', row: r[1] };
            return res;
          });
        });
      } else return Promise.resolve();

      p.then(function (res) {
        if (!res || !res.row || !document.getElementById(POP_ID)) return;
        var row = res.row;
        var kind = res.kind === 'tech' && row.center_id ? 'center_tech' : res.kind;
        // العنوان بيتبع الصف الحقيقي (فني/عميل/مركز) مش الدور اللي اترسم بيه
        if (titleEl && box.getAttribute('data-vrf-admin') !== '1' && !/^(admin|owner|moderator)$/.test(t.role || '')) {
          titleEl.textContent = ROLE_TITLE[kind] || titleEl.textContent;
        }
        var centerId = (res.kind === 'center') ? row.id : row.center_id;

        function afterCenter(center) {
          if (!document.getElementById(POP_ID)) return;
          if (center && center.name) {
            var head = document.createElement('div');
            head.style.cssText = 'display:flex;align-items:center;gap:8px;margin:6px 0 4px';
            if (center.logo_url) {
              var im = document.createElement('img');
              im.src = center.logo_url;
              im.alt = '';
              im.style.cssText = 'width:24px;height:24px;border-radius:6px;object-fit:cover;flex:0 0 auto';
              head.appendChild(im);
            }
            var nm = document.createElement('span');
            nm.textContent = center.name;
            nm.style.cssText = 'font-weight:800;color:#4C1D95';
            head.appendChild(nm);
            box.appendChild(head);
          }
          /* سطر اكتمال الملف بيتحسب من الموبايل/العنوان — ودي بيانات مش بتظهر لحد غير صاحبها */
          if (row && Object.prototype.hasOwnProperty.call(row, 'phone')) {
            var miss = missingFor(kind, row);
            box.appendChild(miss.length
              ? line('الملف مش مكتمل — ناقص: ' + miss.join('، '), 'warn')
              : line('البيانات كاملة.', 'muted'));
          }
        }

        if (centerId) oneSafe('public_center_cards', 'centers', 'id', centerId).then(afterCenter, function () { afterCenter(null); });
        else afterCenter(null);
      }, function () {});
    }

    function open(chip) {
      popClose();
      var t = target(chip);
      var box = document.createElement('div');
      box.id = POP_ID;
      box.style.cssText = 'position:fixed;z-index:99999;max-width:262px;background:#fff;color:#3B1578;' +
        'border:1px solid #E4DBF7;border-radius:14px;box-shadow:0 14px 34px rgba(20,10,40,.2);' +
        'padding:12px 14px;font-size:12.5px;line-height:1.75;direction:rtl;text-align:right;' +
        'font-family:inherit;font-weight:600';

      var title = document.createElement('div');
      title.textContent = ROLE_TITLE[t.role] || 'حساب موثق';
      title.style.cssText = 'font-weight:800;font-size:13.5px;color:#4C1D95;margin-bottom:4px';
      box.appendChild(title);
      var note = line('العلامة دي معناها إن الإدارة راجعت بيانات الحساب وأكدتها.');
      box.appendChild(note);

      document.body.appendChild(box);
      place(box, chip);
      details(box, t, title);
      adminFix(box, t, title, note);
    }

    // حساب من الإدارة (admin_roles): العنوان والشرح يبقوا «إدارة» مهما كان الدور اللي اترسمت بيه العلامة
    function adminFix(box, t, title, note) {
      if (!t || !t.uid || !window.vrfStaffFetch || !window.vrfRoleFor) return;
      var p;
      try { p = window.vrfStaffFetch([t.uid]); } catch (e) { return; }
      Promise.resolve(p).then(function () {
        try {
          if (!document.getElementById(POP_ID)) return;
          if (window.vrfRoleFor(t.uid, '') !== 'admin') return;
          box.setAttribute('data-vrf-admin', '1');
          title.textContent = 'إدارة';
          note.textContent = 'حساب إدارة — بياناته كاملة، مش بيتحسب في «الأقرب»، ومش بيوصله طلبات.';
        } catch (e) {}
      }, function () {});
    }

    document.addEventListener('click', function (e) {
      var el = e.target;
      var chip = (el && el.closest) ? el.closest('.vrf') : null;
      if (chip) {
        e.preventDefault();
        e.stopPropagation();
        open(chip);
        return;
      }
      if (!(el && el.closest && el.closest('#' + POP_ID))) popClose();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) popClose();
    });
    window.addEventListener('scroll', popClose, true);
    window.addEventListener('resize', popClose);
  })();

  // ===== «تسجيل خروج» لازم يكون موجود في الدرج في كل صفحة وانت داخل =====
  function doSignOut(e) {
    if (e && e.preventDefault) e.preventDefault();
    var sb = sbClientGlobal();
    if (sb && sb.auth && sb.auth.signOut) {
      sb.auth.signOut().then(function () { window.location.replace('login.html'); },
                             function () { window.location.replace('login.html'); });
    } else {
      window.location.replace('login.html');
    }
  }
  function sbClientGlobal() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }
  function makeLogout() {
    var a = document.createElement('a');
    a.className = 'tb-logout';
    a.href = '#';
    a.textContent = 'تسجيل خروج';
    a.addEventListener('click', doSignOut);
    return a;
  }
  // بيضيف البند لو الحساب داخل، وبيشيله لو مفيش جلسة
  function ensureLogout(sessionUser) {
    if (!menu) return;
    var existing = null;
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      if (!existing && isLogout(a)) existing = a;
    });

    var signedIn = !!sessionUser || !!cachedUser();

    if (!signedIn) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (existing) return;   // موجود أصلاً — normalize هو اللي بيرتّبه آخر حاجة

    var a = makeLogout();
    // آخر حاجة في الدرج: بعد خط فاصل
    menu.appendChild(sep());
    menu.appendChild(a);
  }

  function normalize() {
    var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
    var logout = null;
    var push = null;
    var byKey = {};

    links.forEach(function (a) {
      if (a.id === 'navPush') { push = a; return; }
      if (String(a.className || '').indexOf('tb-brand') !== -1) return;
      if (isProfile(a)) { profileHref = a.getAttribute('href') || profileHref; return; }
      if (isLogout(a)) { logout = a; return; }
      byKey[normKey(a.getAttribute('href'))] = a;
    });

    // لو بند من بنود القائمة اتغيّر هريفه من برّه (زي «تواصل معنا» من اللوحة بيبقى واتساب)،
    // بناخد اللينك الجديد ونشيل أي نسخة تانية بنفس الاسم — مفيش سطرين متكررين
    var altByText = {};
    Object.keys(byKey).forEach(function (k) {
      var a = byKey[k];
      var t = String(a.textContent || '').trim();
      var site = null;
      SITE.forEach(function (it) { if (it.text === t) site = it; });
      if (!site) return;
      var h = String(a.getAttribute('href') || '').trim();
      if (!h) return;
      if (site.keys.indexOf(h) === -1 && normKey(h) !== normKey(site.href)) {
        altByText[t] = h;
        delete byKey[k];
      }
    });

    var ordered = [];
    if (NAV) {
      // كل القائمة من الجدول: الأساسي والمضاف، بترتيب sort_order، والمخفي مش موجود أصلاً.
      // «دعوة» بتفضل آخر بند دايمًا، حتى لو ترتيبها في الجدول في الأول.
      var pinned = [];
      NAV.forEach(function (r) {
        var label = String(r.label || '').trim();
        var href = String(r.url || '').trim();
        if (!label || !href) return;
        if (DRAWER_HIDE[label]) return;
        if (/messages\.html|services\.html|index\.html#services|^#services/i.test(href)) return;
        var a = document.createElement('a');
        a.href = href;
        a.textContent = label;
        if (/^https?:/i.test(href)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
        var isInvite = (label === 'دعوة') || /referral/i.test(href) || String(r.builtin_key || '') === 'invite';
        if (isInvite) pinned.push(a);
        else ordered.push(a);
      });
      ordered = ordered.concat(pinned);
      byKey = {};   // مفيش بنود قديمة من الكود تفضل في القائمة
    } else {
    SITE.forEach(function (it) {
      var found = null;
      it.keys.forEach(function (k) { if (!found && byKey[k]) found = byKey[k]; });
      if (found) {
        found.textContent = it.text;
        if (altByText[it.text]) {
          found.setAttribute('href', altByText[it.text]);
          found.setAttribute('target', '_blank');
          found.setAttribute('rel', 'noopener');
        }
        ordered.push(found);
        delete byKey[normKey(found.getAttribute('href'))];
      } else {
        var a = document.createElement('a');
        a.href = altByText[it.text] || it.href;
        if (altByText[it.text]) {
          a.setAttribute('target', '_blank');
          a.setAttribute('rel', 'noopener');
        }
        a.textContent = it.text;
        ordered.push(a);
      }
    });

    }

    var rest = Object.keys(byKey).map(function (k) { return byKey[k]; })
      .filter(function (a) { return a && a.parentNode; });

    Array.prototype.slice.call(menu.querySelectorAll('a, .tb-sep, .nav-sep')).forEach(function (n) {
      if (n.parentNode === menu) menu.removeChild(n);
    });

    ordered.forEach(function (a) { menu.appendChild(a); });
    rest.forEach(function (a) { menu.appendChild(a); });

    // بنود لوحة الأدمن بعد بنود الموقع الأساسية
    var dyn = NAV ? [] : DYN.map(dynAnchor);
    dyn.forEach(function (a) { menu.appendChild(a); });

    if (pushGranted()) {
      // الإشعارات مفعّلة: مفيش داعي لأي بند في القائمة
      if (push && push.parentNode) push.parentNode.removeChild(push);
      push = null;
    } else {
      if (!push) push = makePushLink();
      menu.appendChild(sep());
      menu.appendChild(push);
    }
    if (logout) {
      menu.appendChild(sep());
      menu.appendChild(logout);
    }

    // مفيش أي لينك مكرر: أي <a> جوه القائمة مش من الروابط المعتمدة بيتشال
    var keep = ordered.concat(rest).concat(dyn || []);
    var special = [];
    if (push) special.push(push);
    if (logout) special.push(logout);
    var seenHref = {};
    Array.prototype.slice.call(menu.querySelectorAll('a')).forEach(function (a) {
      if (String(a.className || '').indexOf('tb-brand') !== -1) return;
      if (String(a.className || '').indexOf('tb-acc') !== -1) return;
      if (a.hasAttribute('data-tb-myorders')) return;
      if (special.indexOf(a) !== -1) return;
      var h = normKey(a.getAttribute('href'));
      if (keep.indexOf(a) === -1 || seenHref[h]) {
        if (a.parentNode) a.parentNode.removeChild(a);
        return;
      }
      seenHref[h] = 1;
    });

    buildAccount();
    ensureLogout();
    try { ensureMyOrders(); } catch (e) {}

    decorate();
    try { applyContactHref(); } catch (e) {}
    lastOrder = orderKey();
  }

  /* بصمة لترتيب القائمة — بنستخدمها عشان نعرف لو حاجة اتضافت/اتغيرت بعد التحميل */
  function orderKey() {
    if (!menu) return '';
    return Array.prototype.slice.call(menu.querySelectorAll('a')).map(function (a) {
      return String(a.id || '') + '|' + normKey(a.getAttribute('href')) + '|' + String(a.textContent || '').trim();
    }).join('>');
  }

  /* أي لينك بيتضاف للقائمة بعد ما الصفحة تحمّلت (زي «فعّل الإشعارات» اللي push.js بيضيفه متأخر)
     بيترتب في مكانه الصح بدل ما يقع في آخر القائمة جنب «تسجيل خروج» */
  var watchTimer = null;
  function watchMenu() {
    if (!menu || !window.MutationObserver) return;
    var mo = new MutationObserver(function () {
      if (watchTimer) clearTimeout(watchTimer);
      watchTimer = setTimeout(function () {
        watchTimer = null;
        if (menu && orderKey() !== lastOrder) normalize();
      }, 60);
    });
    mo.observe(menu, { childList: true });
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
    var rootEl = document.documentElement;
    // من غير أي transition لحد ما الدرج يستقر مقفول (يمنع زحلقة لحظة التحميل)
    rootEl.className += ' tb-noanim';
    injectCss();
    menu.classList.add('tb-drawer');
    // القائمة بقت درج مقفول: نشيل قفل أول رسمة فوراً (مش مستنيين rAF)
    rootEl.classList.remove('tb-booting');
    // الدرج بيتنقل بره الهيدر: الهيدر بقى fixed وبيعمل transform،
    // وده بيعمل سياق تراكب بيحجز الدرج جواه فيخلي الطبقة الغامقة تغطيه.
    if (menu.parentNode && menu.parentNode !== document.body) {
      document.body.appendChild(menu);
    }

    overlay = document.createElement('div');
    overlay.className = 'tb-overlay';
    overlay.id = 'tbOverlay';
    document.body.appendChild(overlay);

    var head = document.createElement('div');
    head.className = 'tb-head';
    var lbl = document.createElement('a');
    lbl.className = 'tb-brand';
    lbl.href = 'index.html';
    lbl.setAttribute('aria-label', 'REPAIR');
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
      try {
        if (menu.classList.contains('tb-on')) close(); else open();
      } catch (err) {
        // حتى لو حصل خطأ، الدرج لازم يفتح
        try { menu.classList.add('tb-on'); if (overlay) overlay.classList.add('tb-on'); document.body.classList.add('tb-lock'); } catch (e2) {}
      }
    });
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    // أي بند في الدرج بيقفله — حتى البنود اللي بتتضاف بعد كده من لوحة الأدمن.
    // لو البند قفزة جوه نفس الصفحة (#قسم): نقفل الدرج ونفك قفل التمرير الأول،
    // وبعدها ننزل للقسم — ضغطة واحدة من غير ما يقفله بنفسه.
    menu.addEventListener('click', function (e) {
      var a = (e.target && e.target.closest) ? e.target.closest('a') : null;
      if (!a || !menu.contains(a)) return;

      var href = String(a.getAttribute('href') || '');
      var isSamePageHash = (href.charAt(0) === '#') ||
        (function () {
          if (href.indexOf('#') === -1) return false;
          var file = href.split('#')[0].split('/').pop().toLowerCase();
          var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
          return !file || file === here;
        })();

      if (!isSamePageHash) { setTimeout(close, 80); return; }

      var id = href.split('#')[1] || '';
      close();
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      setTimeout(function () {
        try { history.replaceState(null, '', '#' + id); } catch (err) {}
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.dispatchEvent(new Event('hashchange'));
      }, 30);
    }, true);

    anchorBell();
    watchBell();

    // بعد أول إطارين: الدرج بقى في مكانه المقفول، نفعّل الأنيميشن ونعلن الجاهزية
    var settle = function () {
      rootEl.classList.add('tb-ready');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { rootEl.classList.remove('tb-noanim'); });
      });
    };
    if (window.requestAnimationFrame) requestAnimationFrame(settle); else setTimeout(settle, 32);

    // الصف لازم يكون موجود أول ما الدرج يتفتح — حتى لو اتشال في أي إعادة ترتيب
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('.nav-toggle')) setTimeout(buildAccount, 30);
    }, true);

    // إعادة محاولة رسم صف الحساب بعد ما الجلسة تتأكد (الشبكة بتتأخر على الموبايل)
    setTimeout(buildAccount, 1200);
    setTimeout(buildAccount, 2600);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) buildAccount();
    });

    // لو صفحة ضافت لينك بعد التحميل (زي «ملفي») تعيد ترتيب القائمة
    window.__tbNormalize = function () { if (menu) normalize(); };
    watchMenu();

    // أي حاجة بتتضاف للقائمة بعد التحميل (زي «فعّل الإشعارات») بتترتب في مكانها
    setTimeout(function () { if (menu) normalize(); }, 700);
    setTimeout(function () { if (menu) normalize(); }, 1900);
    window.addEventListener('load', function () { if (menu) normalize(); });
    loadNavLinks();
    try { loadContactLink(); } catch (e) {}
    try { initBell(); } catch (e) {}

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

  /* ================= جرس إشعارات حساب الإدارة =================
     - بيظهر في كل صفحة فيها الهيدر الموحّد، لحساب الإدارة بس (admin_roles / إيميل الأدمن).
     - ظاهر دايمًا، وعليه العدد لو فيه جديد.
     - index.html عندها جرسها الخاص، فمش بنعمل جرس تاني هناك.
     - المصادر: تعليقات على صفحته + ردود على تعليقاته + حالة طلباته ورسايل الفني (لو موجودة).
     - المقروء في نفس repair_bell_read، والمفاتيح: c:<id> للتعليقات، st:/chat: للطلبات. */
  var BELL_ADMIN_EMAILS = ['yh1608171@gmail.com'];
  var bellEl = null, bellPanel = null, bellOv = null, bellList = null, bellCnt = null;
  var bellItems = [], bellKeys = [], bellUid = null, bellTimer = null, bellBusy = false;

  var BELL_CSS = [
    '.notif-bell{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:10px;border:2px solid #E4DBF7;background:#fff;color:#4C1D95;cursor:pointer;padding:0;flex:0 0 auto;}',
    '.notif-bell:hover{border-color:#4C1D95;background:#F7F3FF;}',
    '.notif-bell svg{width:20px;height:20px;display:block;flex:0 0 auto;}',
    '.notif-bell .nc{position:absolute;top:-6px;inset-inline-start:-6px;background:#ef4444;color:#fff;font-size:11px;font-weight:700;min-width:19px;height:19px;border-radius:999px;display:none;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff;}',
    '.bell-panel{position:fixed;top:84px;left:12px;width:400px;max-width:calc(100vw - 24px);max-height:min(72vh,560px);background:#fff;border:1px solid #EAE4F7;border-radius:16px;box-shadow:0 18px 50px rgba(20,10,40,.22);z-index:9600;display:none;flex-direction:column;overflow:hidden;}',
    '.bell-panel.on{display:flex;}',
    '.bell-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid #F1ECFA;}',
    '.bell-head b{font-size:15px;color:#3B1578;}',
    '.bell-acts{display:flex;align-items:center;gap:8px;}',
    '.bell-readall{background:#F5F1FF;border:none;color:#4C1D95;font-family:inherit;font-size:12px;font-weight:700;padding:7px 11px;border-radius:9px;cursor:pointer;white-space:nowrap;}',
    '.bell-readall:hover{background:#EDE7FB;}',
    '.bell-readall:disabled{opacity:.45;cursor:default;}',
    '.bell-x{width:30px;height:30px;border-radius:50%;border:none;background:#F5F1FF;color:#4C1D95;font-size:17px;line-height:1;cursor:pointer;font-family:inherit;flex:0 0 auto;}',
    '.bell-list{overflow-y:auto;}',
    '.bell-item{display:flex;align-items:flex-start;gap:10px;width:100%;text-align:start;background:#fff;border:none;border-bottom:1px solid #F6F3FD;padding:11px 14px;font-family:inherit;cursor:pointer;}',
    '.bell-item:hover{background:#FAF8FF;}',
    '.bell-item.read{opacity:.55;}',
    '.bell-ico{flex:0 0 auto;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;}',
    '.bell-ico svg{width:17px;height:17px;}',
    '.bell-ico.new{background:#EDE7FB;color:#4C1D95;}',
    '.bell-ico.chat{background:#F5F1FF;color:#6D28D9;}',
    '.bell-txt{flex:1;min-width:0;}',
    '.bell-txt b{display:block;color:#2B0F5C;font-size:13.5px;font-weight:700;line-height:1.45;margin-bottom:2px;}',
    '.bell-txt span{display:block;color:#6B6480;font-size:12px;line-height:1.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.bell-txt em{display:block;color:#9A93B0;font-size:11px;font-style:normal;margin-top:3px;}',
    '.bell-dot{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#f49b36;margin-top:7px;}',
    '.bell-empty{padding:34px 18px;text-align:center;color:#8A83A3;font-size:13.5px;line-height:1.9;}',
    '.bell-ov{position:fixed;inset:0;background:rgba(20,10,40,.45);z-index:9590;display:none;}',
    '.bell-ov.on{display:block;}',
    'body.bell-lock{overflow:hidden;}',
    '@media (max-width:640px){.bell-panel{top:auto!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;max-width:none!important;max-height:82vh;border-radius:18px 18px 0 0;}}'
  ].join('\n');

  var BELL_ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>',
    new: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.7 21a2 2 0 0 1-3.4 0"></path></svg>'
  };

  function bellClient() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    try { if (window.supabaseClient) return window.supabaseClient; } catch (e) {}
    return null;
  }

  function bellInjectCss() {
    if (document.getElementById('tbBellCss')) return;
    var st = document.createElement('style');
    st.id = 'tbBellCss';
    st.textContent = BELL_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function bellReadMap() {
    try { return JSON.parse(localStorage.getItem('repair_bell_read') || '{}') || {}; } catch (e) { return {}; }
  }
  function bellMarkKeys(keys) {
    var m = bellReadMap();
    keys.forEach(function (k) { m[k] = 1; });
    try { localStorage.setItem('repair_bell_read', JSON.stringify(m)); } catch (e) {}
  }

  function bellEl2(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function bellWhen(iso) {
    if (!iso) return '';
    try { return new Date(iso).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }); }
    catch (e) { return ''; }
  }

  function bellAmIAdmin(user, cb) {
    try {
      var em = String((user && user.email) || '').toLowerCase();
      if (BELL_ADMIN_EMAILS.indexOf(em) !== -1) { cb(true); return; }
      var meta = (user && user.user_metadata) || {};
      if (meta.role === 'admin') { cb(true); return; }
      var c = bellClient();
      if (!c || !c.rpc) { cb(false); return; }
      c.rpc('admin_roles_me').then(function (r) {
        if (r && !r.error && r.data) { cb(true); return; }
        c.rpc('is_staff').then(function (r2) {
          cb(!!(r2 && !r2.error && r2.data === true));
        }).catch(function () { cb(false); });
      }).catch(function () { cb(false); });
    } catch (e) { cb(false); }
  }

  function initBell() {
    try {
      var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (!file || file === 'index.html') return;          // الرئيسية عندها جرسها الخاص
      if (document.getElementById('notifBell')) return;     // فيه جرس بالفعل
      if (document.getElementById('tbBellCss')) return;     // اتعمل قبل كده
      var holder = document.querySelector('.header-actions');
      if (!holder || !document.getElementById('navToggle')) return;
      var c = bellClient();
      if (!c || !c.auth) return;
      c.auth.getSession().then(function (res) {
        var s = res && res.data ? res.data.session : null;
        if (!s || !s.user) return;
        bellUid = s.user.id;
        bellAmIAdmin(s.user, function (ok) { if (ok) buildBell(s.user); });
      }).catch(function () {});
    } catch (e) {}
  }

  function killOtherBells() {
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.notif-bell, #bellBtn, .bell-btn, .ad-bell'), function (n) {
        if (!n || n === bellEl || n.id === 'notifBell') return;
        if (n.closest && n.closest('#tbDrawer')) return;
        n.style.display = 'none';
        n.setAttribute('aria-hidden', 'true');
      });
    } catch (e) {}
  }

  function buildBell(user) {
    if (document.getElementById('notifBell')) return;
    var holder = document.querySelector('.header-actions');
    var tg = document.getElementById('navToggle');
    if (!holder || !tg) return;
    bellInjectCss();

    // بنستبدل جرس الصفحة القديم (لينك لصفحة العميل) في نفس مكانه بالظبط —
    // لو حطينا واحد جديد جنبه، مراقب التخطيط بيفضل ينقل بينهم في لفة لا نهائية.
    var oldBell = holder.querySelector('.bell-btn, #bellBtn');

    bellEl = document.createElement('button');
    bellEl.type = 'button';
    bellEl.id = 'notifBell';
    bellEl.className = 'notif-bell';
    bellEl.title = 'الإشعارات';
    bellEl.setAttribute('aria-label', 'الإشعارات');
    bellEl.innerHTML = BELL_ICON.new + '<span class="nc"></span>';
    bellEl.style.display = 'inline-flex';
    if (oldBell && oldBell.parentNode === holder) holder.replaceChild(bellEl, oldBell);
    else holder.insertBefore(bellEl, tg);
    bellCnt = bellEl.querySelector('.nc');

    // نشيل أي جرس تاني في الصفحة (زي جرس لوحة الأدمن القديم .ad-bell) عشان مايبقاش فيه اتنين
    killOtherBells();
    // جرس لوحة الأدمن بيتعمل بعد شوية (بعد ما الجلسة تتأكد)، فبنعيد المحاولة كام مرة
    setTimeout(killOtherBells, 400);
    setTimeout(killOtherBells, 1200);
    setTimeout(killOtherBells, 2500);
    setTimeout(killOtherBells, 4500);

    bellPanel = bellEl2('div', 'bell-panel');
    bellPanel.id = 'notifPanel';
    var head = bellEl2('div', 'bell-head');
    head.appendChild(bellEl2('b', '', 'الإشعارات'));
    var acts = bellEl2('div', 'bell-acts');
    var ra = bellEl2('button', 'bell-readall', 'تمييز الكل كمقروء');
    ra.type = 'button';
    ra.id = 'bellReadAll';
    var x = bellEl2('button', 'bell-x', '\u00d7');
    x.type = 'button';
    x.id = 'bellClose';
    x.setAttribute('aria-label', 'إغلاق');
    acts.appendChild(ra);
    acts.appendChild(x);
    head.appendChild(acts);
    bellPanel.appendChild(head);
    bellList = bellEl2('div', 'bell-list');
    bellList.id = 'npList';
    bellPanel.appendChild(bellList);
    document.body.appendChild(bellPanel);

    bellOv = bellEl2('div', 'bell-ov');
    bellOv.id = 'bellOv';
    document.body.appendChild(bellOv);

    bellEl.addEventListener('click', function (e) {
      e.preventDefault();
      if (bellPanel.classList.contains('on')) { bellClose(); return; }
      bellOpen();
      bellRefresh();
    });
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#bellReadAll')) {
        bellMarkKeys(bellKeys);
        bellRender();
        if (bellCnt) bellCnt.style.display = 'none';
        return;
      }
      if (e.target.closest('#bellClose')) { bellClose(); return; }
      if (e.target.id === 'bellOv') { bellClose(); return; }
      if (e.target.closest('#notifBell') || e.target.closest('#notifPanel')) return;
      bellClose();
    });

    bellRefresh();
    if (bellTimer) clearInterval(bellTimer);
    bellTimer = setInterval(bellRefresh, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) bellRefresh(); });
  }

  function bellOpen() {
    if (!bellPanel || !bellEl) return;
    bellPanel.classList.add('on');
    if (bellOv) bellOv.classList.add('on');
    document.body.classList.add('bell-lock');
    if (window.innerWidth > 640) {
      var r = bellEl.getBoundingClientRect();
      var w = Math.min(400, window.innerWidth - 24);
      bellPanel.style.width = w + 'px';
      var left = r.left + (r.width / 2) - (w / 2);
      if (left < 12) left = 12;
      if (left + w > window.innerWidth - 12) left = window.innerWidth - w - 12;
      bellPanel.style.left = left + 'px';
      bellPanel.style.top = (r.bottom + 10) + 'px';
    }
  }

  function bellClose() {
    if (bellPanel) bellPanel.classList.remove('on');
    if (bellOv) bellOv.classList.remove('on');
    document.body.classList.remove('bell-lock');
  }

  function bellRender() {
    if (!bellList) return;
    var read = bellReadMap();
    bellKeys = bellItems.map(function (o) { return o.key; });
    bellList.innerHTML = '';
    if (!bellItems.length) {
      bellList.appendChild(bellEl2('div', 'bell-empty', 'مفيش إشعارات لسه'));
      var ra2 = document.getElementById('bellReadAll');
      if (ra2) ra2.disabled = true;
      return;
    }
    var ra3 = document.getElementById('bellReadAll');
    if (ra3) ra3.disabled = false;
    bellItems.forEach(function (o) {
      var isRead = !!read[o.key];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bell-item' + (isRead ? ' read' : '');
      var ico = bellEl2('span', 'bell-ico ' + (o.kind || 'chat'));
      ico.innerHTML = BELL_ICON[o.kind] || BELL_ICON.chat;
      var txt = bellEl2('span', 'bell-txt');
      txt.appendChild(bellEl2('b', '', o.title || ''));
      if (o.sub) txt.appendChild(bellEl2('span', '', o.sub));
      if (o.meta) txt.appendChild(bellEl2('em', '', o.meta));
      btn.appendChild(ico);
      btn.appendChild(txt);
      if (!isRead) btn.appendChild(bellEl2('span', 'bell-dot'));
      btn.addEventListener('click', function () {
        bellMarkKeys([o.key]);
        if (o.go) window.location.href = o.go;
      });
      bellList.appendChild(btn);
    });
  }

  async function bellRefresh() {
    if (!bellUid || bellBusy) return;
    var c = bellClient();
    if (!c || !c.from) return;
    bellBusy = true;
    var items = [];
    try {
      // ١) تعليقات على صفحتي
      var p1 = await c.from('tech_comments')
        .select('id, tech_user_id, author_id, author_name, body, parent_id, created_at')
        .eq('tech_user_id', bellUid)
        .eq('hidden', false)
        .order('created_at', { ascending: false })
        .limit(50);
      var rows1 = (p1 && !p1.error && p1.data ? p1.data : []);
      rows1.forEach(function (k) {
        if (String(k.author_id) === String(bellUid)) return;
        if (k.parent_id) return;
        items.push({
          key: 'c:' + k.id,
          kind: 'chat',
          title: (k.author_name || 'حد') + ' علّق على صفحتك',
          sub: String(k.body || '').slice(0, 60),
          meta: bellWhen(k.created_at),
          go: 'tech-profile.html?id=' + encodeURIComponent(String(k.tech_user_id || bellUid))
        });
      });

      // ٢) ردود على تعليقاتي
      var p2 = await c.from('tech_comments').select('id').eq('author_id', bellUid).order('created_at', { ascending: false }).limit(50);
      var mine = (p2 && !p2.error && p2.data ? p2.data : []).map(function (k) { return k.id; });
      if (mine.length) {
        var p3 = await c.from('tech_comments')
          .select('id, tech_user_id, author_id, author_name, body, parent_id, created_at')
          .in('parent_id', mine)
          .eq('hidden', false)
          .order('created_at', { ascending: false })
          .limit(50);
        var rows3 = (p3 && !p3.error && p3.data ? p3.data : []);
        var seen = {};
        rows3.forEach(function (k) {
          if (String(k.author_id) === String(bellUid)) return;
          if (seen[k.id]) return;
          seen[k.id] = true;
          items.push({
            key: 'c:' + k.id,
            kind: 'chat',
            title: (k.author_name || 'حد') + ' رد على تعليقك',
            sub: String(k.body || '').slice(0, 60),
            meta: bellWhen(k.created_at),
            go: 'tech-profile.html?id=' + encodeURIComponent(String(k.tech_user_id || bellUid))
          });
        });
      }

      // ٣) طلباته كعميل (لو موجودة) — نفس مفاتيح index.html
      var p4 = await c.from('repair_requests').select('id, device_type, status, order_no').eq('customer_id', bellUid);
      var reqs = (p4 && !p4.error && p4.data ? p4.data : []);
      if (reqs.length) {
        var ST_TXT = {
          new: 'طلبك وصل ومستني فني يقبله',
          accepted: 'فني قبل طلبك',
          in_progress: 'الفني شغال على طلبك دلوقتي',
          done: 'طلبك اتنفذ — قيّمه من صفحة «قيّم طلبك»',
          cancelled: 'الطلب اتلغى'
        };
        var ids = [];
        reqs.forEach(function (r) { ids.push(String(r.id)); });
        reqs.slice(0, 4).forEach(function (r) {
          var st = r.status || 'new';
          if (!ST_TXT[st]) return;
          items.push({
            key: 'st:' + r.id + ':' + st,
            kind: 'new',
            title: ST_TXT[st],
            sub: (r.device_type || '') + (r.order_no ? ' — \u200E#' + r.order_no : ''),
            go: 'admin.html'
          });
        });
        var p5 = await c.from('request_messages')
          .select('request_id, sender_name, body, created_at')
          .in('request_id', ids)
          .eq('sender_role', 'technician')
          .order('created_at', { ascending: false })
          .limit(30);
        var msgs = (p5 && !p5.error && p5.data ? p5.data : []);
        var doneRid = {};
        msgs.forEach(function (m) {
          var rid = String(m.request_id);
          if (doneRid[rid]) return;
          doneRid[rid] = true;
          items.push({
            key: 'chat:' + rid + ':' + (m.created_at || ''),
            kind: 'chat',
            title: 'رسالة من ' + (m.sender_name || 'الفني'),
            sub: String(m.body || '').slice(0, 70),
            meta: bellWhen(m.created_at),
            go: 'admin.html'
          });
        });
      }
    } catch (e) {}

    bellItems = items;
    var read = bellReadMap();
    var unseen = items.filter(function (o) { return !read[o.key]; }).length;
    if (bellCnt) {
      if (unseen) { bellCnt.textContent = unseen > 9 ? '9+' : String(unseen); bellCnt.style.display = 'flex'; }
      else { bellCnt.style.display = 'none'; }
    }
    bellRender();
    bellBusy = false;
  }


  /* ===== البار السفلي: ٤ تابات (الرئيسية · الخدمات · الرسائل · العروض) =====
     بيظهر في صفحات التابات الأربعة بس — مش في لوحة التحكم ولا صفحات الحسابات. */
  var TABCSS = ".tb-tabs{position:fixed;inset-inline:0;bottom:0;z-index:9300;display:flex;align-items:stretch;justify-content:space-around;gap:2px;background:rgba(255,255,255,.97);border-top:1px solid #EDE7FB;box-shadow:0 -6px 22px rgba(76,29,149,.10);padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);}" +
    ".tb-tab{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 2px;text-decoration:none !important;color:#8A83A3 !important;font-size:10.5px;font-weight:800;border-radius:12px;min-height:46px;-webkit-tap-highlight-color:transparent;background:none !important;border:none !important;}" +
    ".tb-tab .ti{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;}" +
    ".tb-tab .ti svg{width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;}" +
    ".tb-tab b{font-size:10.5px;font-weight:800;line-height:1;}" +
    ".tb-tab.on{color:#4C1D95 !important;}" +
    ".tb-tab.on .ti{background:#F1EAFE;border-radius:10px;}" +
    ".tb-tab.on::after{content:'';width:16px;height:3px;border-radius:2px;background:#f49b36;margin-top:1px;}" +
    "html.tb-has-tabs body{padding-bottom:calc(64px + env(safe-area-inset-bottom,0px));}" +
    "@media (min-width:861px){.tb-tabs{inset-inline:auto;left:50%;transform:translateX(-50%);bottom:18px;width:auto;max-width:460px;border:1px solid #E4D8FB;border-radius:999px;padding:7px 10px;gap:4px;box-shadow:0 12px 34px rgba(76,29,149,.18);}" +
    ".tb-tab{flex:0 0 auto;flex-direction:row;gap:7px;padding:8px 16px;border-radius:999px;min-height:0;}" +
    ".tb-tab b{font-size:12.5px;}.tb-tab.on{background:#F1EAFE !important;}.tb-tab.on::after{display:none;}" +
    "html.tb-has-tabs body{padding-bottom:84px;}}";

  var TABS = [
    { t: 'الرئيسية', h: 'index.html',    p: ['', 'index.html'],    d: 'M3 10.6 12 3l9 7.6M5.5 9.6V21h13V9.6' },
    { t: 'الخدمات',  h: 'services.html', p: ['services.html'],     d: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
    { t: 'الرسائل',  h: 'messages.html', p: ['messages.html'],     d: 'M21 11.5a8.4 8.4 0 0 1-9 8.4 9.4 9.4 0 0 1-3.9-.8L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z' },
    { t: 'العروض',   h: 'offers.html',   p: ['offers.html'],       d: 'M20.6 12.3 12.3 20.6a2 2 0 0 1-2.8 0L3.4 14.5a2 2 0 0 1-.6-1.4V4.6a1.2 1.2 0 0 1 1.2-1.2h8.5a2 2 0 0 1 1.4.6l6.7 6.7a1.2 1.2 0 0 1 0 1.6z' }
  ];

  function buildTabs() {
    try {
      if (!document.body || document.getElementById('tbTabs')) return;
      var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (here === '') here = 'index.html';
      var hit = null;
      for (var i = 0; i < TABS.length; i++) { if (TABS[i].p.indexOf(here) !== -1) { hit = TABS[i]; break; } }
      if (!hit) return;   // الصفحة مش من التابات → مفيش بار سفلي

      if (!document.getElementById('tbTabsCss')) {
        var st = document.createElement('style');
        st.id = 'tbTabsCss';
        st.textContent = TABCSS;
        (document.head || document.documentElement).appendChild(st);
      }
      var nav = document.createElement('nav');
      nav.id = 'tbTabs';
      nav.className = 'tb-tabs';
      nav.setAttribute('aria-label', 'تنقل سريع');
      TABS.forEach(function (it) {
        var a = document.createElement('a');
        a.className = 'tb-tab' + (it === hit ? ' on' : '');
        a.href = it.h;
        if (it === hit) a.setAttribute('aria-current', 'page');
        a.innerHTML = '<span class="ti"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + it.d + '"/></svg></span><b>' + it.t + '</b>';
        nav.appendChild(a);
      });
      document.body.appendChild(nav);
      document.documentElement.className += ' tb-has-tabs';
    } catch (e) {}
  }


  /* ==== لينك الهيدر: «تسجيل الدخول» → «طلباتي» / «لوحة الفني» ====
     كان متكرر في كل صفحة لوحدها؛ بقى هنا مرة واحدة لكل الصفحات اللي بتستدعي topbar.js */
  /* ستايل لينك الدخول في الصفحات اللي مفيهاش لينك أصلاً */
  function injectAuthCss() {
    try {
      if (document.getElementById('tbAuthCss')) return;
      var st = document.createElement('style');
      st.id = 'tbAuthCss';
      st.textContent =
        '.header-actions a.tb-auth{display:inline-flex;align-items:center;justify-content:center;padding:11px 18px;' +
        'border:2px solid #E4DBF7;border-radius:8px;background:#fff;color:#4C1D95 !important;font-family:inherit;' +
        'font-size:15px;font-weight:700;text-decoration:none !important;white-space:nowrap;line-height:1.2;}' +
        '.header-actions a.tb-auth:hover{border-color:#4C1D95;background:#F7F3FF;}' +
        '@media (max-width:760px){.header-actions a.tb-auth{padding:9px 12px;font-size:13px;border-radius:8px;}}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  /* الصفحات اللي مفيهاش لينك دخول في الهيدر: نعمله هنا بنفس الشكل */
  function ensureAuthLink() {
    try {
      var host = document.querySelector('.header-actions');
      if (!host) return null;
      var a = host.querySelector('a.auth-link');
      if (a) return a;
      a = document.createElement('a');
      a.className = 'login-link auth-link tb-auth';
      a.setAttribute('data-tb', '1');
      a.href = 'login.html';
      a.textContent = 'تسجيل الدخول';
      a.style.visibility = 'hidden';
      injectAuthCss();
      try { host.insertBefore(a, host.firstChild); } catch (e) { host.appendChild(a); }
      return a;
    } catch (e) { return null; }
  }

  function syncAuthLinks() {
    try {
      var c = sbClientGlobal();
      if (!c || !c.auth || !c.auth.getSession) return;
      var done = false;
      ensureAuthLink();

      function unhide() {
        try { document.documentElement.classList.remove('auth-wait'); } catch (e) {}
        Array.prototype.forEach.call(document.querySelectorAll('a.tb-auth'), function (a) {
          a.style.visibility = 'visible';
        });
      }

      function paint(name, href) {
        Array.prototype.forEach.call(
          document.querySelectorAll('.header-actions .auth-link, header .auth-link, #mainNav .auth-link, #siteMenu .auth-link'),
          function (a) {
            if (!a) return;
            a.textContent = name;
            a.setAttribute('href', href);
            a.classList.remove('logout-link');
          }
        );
        Array.prototype.forEach.call(document.querySelectorAll('.tech-signup-link'), function (a) {
          a.style.display = 'none';
        });
        unhide();
      }

      function apply(user) {
        if (!user) { unhide(); return; }
        if (done) return;
        done = true;
        paint('طلباتي', 'customer.html');
        /* الفني عنده لوحة بدل «طلباتي» */
        try {
          c.from('technicians').select('id').eq('user_id', user.id).limit(1).then(function (r) {
            if (r && !r.error && r.data && r.data.length) paint('لوحة الفني', 'technician.html');
          }, function () {});
        } catch (e) {}
      }

      c.auth.getSession().then(function (res) {
        apply(res && res.data && res.data.session ? res.data.session.user : null);
      }, unhide);

      /* لو الـsession اتأخرت أو اتغيرت، الهيدر بيحدّث نفسه لما تخلص */
      if (c.auth.onAuthStateChange) {
        c.auth.onAuthStateChange(function (_evt, session) {
          apply(session ? session.user : null);
        });
      }
    } catch (e) {}
  }


  /* ==== سهم رجوع في الهيدر (كل الصفحات ما عدا الرئيسية وصفحات الدخول) ==== */
  function injectBackCss() {
    try {
      if (document.getElementById('tbBackCss')) return;
      var st = document.createElement('style');
      st.id = 'tbBackCss';
      st.textContent =
        '.header-actions .tb-back{display:inline-flex;align-items:center;justify-content:center;' +
        'width:44px;height:44px;border:2px solid #E4DBF7;border-radius:10px;background:#fff;color:#4C1D95;' +
        'cursor:pointer;padding:0;flex:0 0 auto;line-height:0;transition:border-color .15s,background .15s;}' +
        '.header-actions .tb-back:hover{border-color:#4C1D95;background:#F7F3FF;}' +
        '.header-actions .tb-back svg{width:20px;height:20px;display:block;}' +
        '@media (max-width:760px){.header-actions .tb-back{width:40px;height:40px;}.header-actions .tb-back svg{width:18px;height:18px;}}' +
        /* الصفحات اللي فيها سهم: نضيّق الهيدر على الموبايل عشان ما يزنقش اللوجو */
        '@media (max-width:430px){' +
        'html.tb-has-back .header-actions{gap:5px !important;}' +
        'html.tb-has-back .header-actions .tb-back{width:34px;height:34px;border-radius:9px;}' +
        'html.tb-has-back .header-actions .tb-back svg{width:16px;height:16px;}' +
        'html.tb-has-back .header-actions .auth-link{padding:8px 10px !important;font-size:12.5px !important;}' +
        'html.tb-has-back .header-actions .nav-toggle{width:40px;height:40px;}' +
        'html.tb-has-back .header-actions .bell-btn{width:38px;height:38px;}' +
        'html.tb-has-back .header-actions .pwaInstall{width:38px;height:38px;}' +
        '}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  function buildBack() {
    try {
      if (document.getElementById('tbBack')) return;

      /* أثر الزيارة: أول صفحة في الجلسة مفيش قبلها حاجة، أي صفحة بعدها فيه */
      var seenBefore = false;
      try {
        seenBefore = !!sessionStorage.getItem('tbTrail');
        sessionStorage.setItem('tbTrail', '1');
      } catch (e) {}

      var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (!file) file = 'index.html';
      /* الرئيسية وصفحات الدخول/التسجيل: مفيش سهم */
      if (file === 'index.html' || file === '') return;
      if (/^(login|signin|sign-in|register|signup|sign-up|reset|forgot)/.test(file)) return;

      var host = document.querySelector('.header-actions');
      if (!host) return;

      /* يظهر بس لو جاي من صفحة تانية جوه نفس الموقع:
         بنعتمد على الـreferrer، وكمان على أثر في sessionStorage
         (عشان التنقّل بالجافاسكربت أو لو المتصفح شال الـreferrer). */
      var ref = document.referrer || '';
      var sameSite = false;
      try {
        sameSite = !!ref && new URL(ref).origin === location.origin && new URL(ref).pathname !== location.pathname;
      } catch (e) {}
      if (!sameSite && !seenBefore) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'tbBack';
      btn.className = 'tb-back';
      btn.setAttribute('aria-label', 'رجوع');
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg>';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        try { history.back(); } catch (err) { location.href = 'index.html'; }
      });

      injectBackCss();
      try { document.documentElement.classList.add('tb-has-back'); } catch (e) {}
      var tg = document.getElementById('navToggle');
      if (tg && tg.parentNode === host) host.insertBefore(btn, tg);
      else host.appendChild(btn);
    } catch (e) {}
  }

  function boot() {
    try { linkLogo(); } catch (e) {}
    try { stickyHeader(); } catch (e) {}
    try { buildTabs(); } catch (e) {}
    try { syncAuthLinks(); } catch (e) {}
    try { buildBack(); } catch (e) {}
    if (build()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      try { linkLogo(); } catch (e) {}
      if (build() || tries > 12) clearInterval(t);
    }, 400);
  }

  try {
    if (document.documentElement) document.documentElement.className += ' tb-js';
  } catch (e) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { try { linkLogo(); } catch (e) {} });
})();
