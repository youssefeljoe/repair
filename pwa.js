/* ============================================================
   REPAIR — زرار «ثبّت التطبيق»
   - بيسجّل الـservice worker
   - بيوريك الزرار بس لما التثبيت يكون متاح فعلاً
   - بيختفي خلاص بعد ما التطبيق يتثبت
   - على الآيفون (سفاري) مفيش beforeinstallprompt، فبنقول له
     يعمل إيه بدل ما الزرار يبقى ميت
   ============================================================ */
(function () {
  'use strict';

  var INSTALLED_KEY = 'repair_app_installed';
  var deferredPrompt = null;
  var btn = null;
  var toastTimer = null;

  function byId(id) { return document.getElementById(id); }

  function isStandalone() {
    try {
      if (window.matchMedia) {
        if (window.matchMedia('(display-mode: standalone)').matches) return true;
        if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
        if (window.matchMedia('(display-mode: minimal-ui)').matches) return true;
        if (window.matchMedia('(display-mode: window-controls-overlay)').matches) return true;
      }
    } catch (e) {}
    return window.navigator.standalone === true;
  }

  /* التطبيق متثبت فعلاً؟ (أي إشارة من الإشارات معناها متثبت) */
  function isInstalled() {
    return wasInstalled() || isStandalone();
  }

  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function isIOSSafari() {
    var ua = navigator.userAgent || '';
    if (!isIOS()) return false;
    /* كروم وفايرفوكس على الآيفون بيحطوا CriOS / FxiOS */
    return /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  }

  function flagInstalled() {
    try { localStorage.setItem(INSTALLED_KEY, '1'); } catch (e) {}
  }
  function wasInstalled() {
    try { return localStorage.getItem(INSTALLED_KEY) === '1'; } catch (e) { return false; }
  }
  function clearInstalled() {
    try { localStorage.removeItem(INSTALLED_KEY); } catch (e) {}
  }

  function hide() {
    if (!btn) return;
    btn.hidden = true;
    btn.removeAttribute('data-ready');
  }

  function show() {
    if (!btn) return;
    /* مفيش إظهار إلا لو التطبيق مش متثبت */
    if (isInstalled()) { hide(); return; }
    /* ومفيش إظهار إلا لو المتصفح قال إن التثبيت متاح فعلاً */
    if (!deferredPrompt && !(isIOS() && isIOSSafari())) { hide(); return; }
    btn.hidden = false;
    btn.setAttribute('data-ready', '1');
  }

  /* شكل الزرار: نفس أزرار الهيدر (خلفية بيضا، حدود بنفسجية، نفس الارتفاع والزوايا).
     قبل كده الزرار كان بيتعمل من غير أي CSS، فكان بيبان كزر HTML خام بإطار أسود. */
  function ensureStyle() {
    if (byId('pwaInstallStyle')) return;
    var st = document.createElement('style');
    st.id = 'pwaInstallStyle';
    st.textContent = [
      '.pwa-install{',
      'display:none;align-items:center;justify-content:center;gap:6px;',
      'background:#fff;color:#3F1676;border:2px solid #E4DBF7;border-radius:10px;',
      'height:42px;padding:0 14px;font-family:inherit;font-size:13px;font-weight:700;',
      'line-height:1;white-space:nowrap;cursor:pointer;',
      'box-shadow:0 2px 10px rgba(76,29,149,.05);transition:.18s;',
      '}',
      '.pwa-install:not([hidden]):not([data-ready]){display:none!important;}',
      '.pwa-install[data-ready]:not([hidden]){display:inline-flex;}',
      '.pwa-install:hover{background:#F7F3FF;border-color:#3F1676;}',
      '.pwa-install:active{transform:translateY(1px);}',
      '.pwa-install:focus-visible{outline:2px solid #3F1676;outline-offset:2px;}',
      '.pwa-install svg{flex:0 0 auto;}',
      '@media (max-width:640px){.pwa-install{height:42px;padding:0 10px;font-size:12px;}}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  /* الزرار موجود في الهيدر، ولو مش موجود بنعمله بنفسنا */
  function ensureButton() {
    btn = byId('pwaInstall');
    if (btn) {
      btn.classList.add('pwa-install');
      /* علامة على الهيدر بتخلي الزرار ينزل سطر لوحده على الموبايل */
      if (btn.parentNode && btn.parentNode.classList) btn.parentNode.classList.add('has-pwa');
      return btn;
    }

    var holder = document.querySelector('.header-actions');
    if (!holder) return null;

    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pwaInstall';
    btn.className = 'pwa-install';
    btn.hidden = true;
    btn.setAttribute('aria-label', 'ثبّت التطبيق');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3v11"></path><path d="M7 11l5 5 5-5"></path><path d="M4 21h16"></path></svg>' +
      '<span>ثبّت التطبيق</span>';
    holder.classList.add('has-pwa');
    holder.insertBefore(btn, holder.firstChild);
    return btn;
  }

  function toast(message) {
    var old = byId('pwaToast');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (toastTimer) clearTimeout(toastTimer);

    var box = document.createElement('div');
    box.id = 'pwaToast';
    box.setAttribute('role', 'status');
    box.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:22px', 'transform:translateX(-50%)',
      'z-index:2147483000', 'width:330px', 'max-width:calc(100vw - 28px)',
      'background:#fff', 'color:#2E115E', 'border:1px solid #E4DBF7',
      'border-radius:14px', 'box-shadow:0 18px 46px rgba(76,29,149,.22)',
      'padding:14px 16px', 'font-family:Arial,sans-serif', 'font-size:14px',
      'line-height:1.7', 'text-align:right', 'direction:rtl'
    ].join(';');

    var head = document.createElement('b');
    head.textContent = 'ثبّت REPAIR على شاشتك';
    head.style.cssText = 'display:block;margin-bottom:6px;color:#3F1676;font-size:15px';

    var body = document.createElement('span');
    body.textContent = message;

    box.appendChild(head);
    box.appendChild(body);
    document.body.appendChild(box);

    toastTimer = setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 11000);
  }

  function iosHint() {
    if (!isIOSSafari()) {
      toast('التثبيت شغال من سفاري بس على الآيفون. افتح الموقع في سفاري وجرّب تاني.');
      return;
    }
    toast('دوس على زرار المشاركة (المربع اللي فيه سهم لفوق) في سفاري، وبعدين اختار «إضافة إلى الشاشة الرئيسية».');
  }

  function onButtonClick() {
    if (deferredPrompt) {
      var prompt = deferredPrompt;
      deferredPrompt = null;
      hide();
      prompt.prompt();
      var choice = prompt.userChoice;
      if (choice && choice.then) {
        choice.then(function (res) {
          if (res && res.outcome === 'accepted') {
            flagInstalled();
            hide();
          } else {
            show();
          }
        }).catch(function () {});
      }
      return;
    }

    if (isIOS()) { iosHint(); return; }

    toast('المتصفح ده مش بيسمح بالتثبيت من هنا. جرّب كروم أو إيدج، أو من قائمة المتصفح اختار «تثبيت التطبيق».');
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    try {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
    } catch (e) {}
  }

  /* ===== التشغيل ===== */
  registerSW();

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    /* المتصفح بيقول إن التثبيت متاح — بس بنتحقق الأول إنه مش متثبت */
    if (isInstalled()) { hide(); return; }
    show();
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    flagInstalled();
    hide();
  });

  function boot() {
    ensureStyle();
    ensureButton();
    if (!btn) return;

    btn.addEventListener('click', onButtonClick);

    /* اتفتح من التطبيق المتثبت؟ يبقى متثبت للأبد — العلم يتخزن ويختفي في المتصفح كمان */
    if (isStandalone()) {
      flagInstalled();
      hide();
      return;
    }

    /* كروم: لو التطبيق متثبت على الجهاز، getInstalledRelatedApps بتقولنا */
    try {
      if (navigator.getInstalledRelatedApps) {
        navigator.getInstalledRelatedApps().then(function (apps) {
          if (apps && apps.length) { flagInstalled(); hide(); }
          else if (deferredPrompt) show();
        }, function () { if (deferredPrompt) show(); });
      } else if (deferredPrompt) {
        show();
      }
    } catch (e) {
      if (deferredPrompt) show();
    }

    /* على الآيفون مفيش كشف — الزرار بيظهر بس لو مش متثبت */
    if (isIOS() && !isInstalled()) {
      btn.hidden = false;
      btn.setAttribute('data-ready', '1');
    }
  }


/* ============================================================
   آخر ظهور (last_seen)
   بيسجّل إن المستخدم فتح الموقع وهو مسجل دخول — حتى لو ماعملش أي
   حاجة. الحذف بعد ٩٠ يوم خمول بيعتمد على السجل ده مش على تاريخ
   آخر تسجيل دخول. بنسجّل مرة كل ٦ ساعات في المتصفح عشان مفيش
   كتابة على الداتابيز مع كل صفحة.
   ============================================================ */
  var SEEN_KEY_PREFIX = 'repair_seen_';
  var SEEN_TTL = 6 * 60 * 60 * 1000;

  function touchSeen() {
    var sb = window.supabaseClient;
    if (!sb || !sb.auth || typeof sb.rpc !== 'function') return;
    if (document.visibilityState === 'hidden') return;
    Promise.resolve(sb.auth.getSession()).then(function (r) {
      var s = r && r.data ? r.data.session : null;
      if (!s || !s.user || !s.user.id) return;
      var key = SEEN_KEY_PREFIX + s.user.id;
      var last = 0;
      try { last = parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) {}
      if (Date.now() - last < SEEN_TTL) return;
      Promise.resolve(sb.rpc('touch_last_seen')).then(function (res) {
        if (res && !res.error) { try { localStorage.setItem(key, String(Date.now())); } catch (e) {} }
      }).catch(function () {});
    }).catch(function () {});
  }

  setTimeout(touchSeen, 1200);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') touchSeen();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

/* ============================================================
   تحميل branding.js في كل الصفحات اللي فيها pwa.js
   (لو الصفحة محمّلة branding.js خلاص، مش بنكرره)
   ============================================================ */
(function () {
  try {
    if (document.querySelector('script[src="branding.js"]')) return;
    var s = document.createElement('script');
    s.src = 'branding.js';
    s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();
})();
