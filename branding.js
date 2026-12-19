/* =====================================================================
   REPAIR — الهوية
   بيقرا اللوجو من إعدادات الموقع (site_content) وبيحطه في كل صفحة
   بدل النص المكتوب. لو مفيش لوجو مرفوع، مبيعملش أي حاجة.
   بيتحمّل في كل صفحة زي pwa.js.
   ===================================================================== */
(function () {
  var STORAGE = 'https://oytkpvhpodgqpkcnddab.supabase.co/storage/v1/object/public/branding/';
  var LOGO_KEY = 'logo_url';
  var VER_KEY = 'logo_ver';
  var MOTION_KEY = 'logo_motion';   // once (أول ما الموقع يفتح) | loop (طول ما هو مفتوح)
  var CACHE_KEY = 'repairLogo';   // نفس المفتاح اللي السكربت الصغير في <head> بيقراه

  var state = { url: '', ver: '', motion: 'once' };

  // الكاش: لينك اللوجو + النسخة + نسبة العرض للطول.
  // النسبة بتخلّي السكربت اللي في <head> يرسم اللوجو بمقاسه الصح قبل أي تحميل.
  function readCache() {
    try {
      var r = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return (r && r.u) ? r : null;
    } catch (e) { return null; }
  }

  function writeCache(url, ver, ratio, icon) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ u: url, v: ver || '', r: ratio || 0, i: icon || '', m: state.motion || 'once' }));
    } catch (e) { /* التخزين مقفول (وضع خاص) — بنكمل عادي من غير كاش */ }
  }

  function injectCss() {
    if (document.getElementById('brandCss')) return;
    var st = document.createElement('style');
    st.id = 'brandCss';
    st.textContent =
      '.logo .site-logo{height:1.12em;max-height:46px;width:auto;display:block;}' +
      '.brand .logo .site-logo{max-height:56px;}' +
      'h1 .site-logo{height:1.1em;max-height:54px;width:auto;display:block;margin:0 auto;}';
    (document.head || document.documentElement).appendChild(st);
  }

  function setLink(rel, href, sizes) {
    if (!href) return;
    var el = document.querySelector('link[rel="' + rel + '"]');
    if (!el) {
      el = document.createElement('link');
      el.setAttribute('rel', rel);
      if (sizes) el.setAttribute('sizes', sizes);
      (document.head || document.documentElement).appendChild(el);
    }
    el.setAttribute('href', href);
  }

  function makeImg(cls) {
    var img = document.createElement('img');
    img.className = 'site-logo' + (cls ? ' ' + cls : '');
    img.alt = 'REPAIR';
    img.src = state.url;
    return img;
  }

  // بنحط الصورة مكان النص بعد ما تكون جاهزة، عشان مفيش لحظة فاضية
  function swapInto(box, cls) {
    var img = makeImg(cls || '');
    var done = function () {
      box.setAttribute('data-brand', '1');
      if (img.naturalWidth && img.naturalHeight) {
        writeCache(state.url, state.ver, +(img.naturalWidth / img.naturalHeight).toFixed(3), state.url || iconUrl());
      }
    };
    img.addEventListener('load', done);
    img.addEventListener('error', done);
    box.textContent = '';
    box.appendChild(img);
    if (img.complete && img.naturalWidth) done();
  }

  function iconUrl(size) {
    var v = state.ver ? ('?v=' + encodeURIComponent(state.ver)) : '';
    return STORAGE + 'icons/' + (size || 'icon-192.png') + v;
  }

  // حركة اللوجو: once (افتراضي) أو loop — بتتقرأ من إعدادات الموقع
  function applyMotion(m) {
    state.motion = (m === 'loop') ? 'loop' : 'once';
    try { document.documentElement.setAttribute('data-logo-motion', state.motion); } catch (e) {}
  }

  /* أيقونة التطبيق المثبتة تتبع اللوجو المرفوع: بنبدّل المانيفست في الذاكرة
     على أيقونات التخزين المولّدة من اللوجو (نفس المقاسات اللي branding-admin بيعملها). */
  function swapManifest() {
    return;   /* متعطّلة بالقصد — شوف التعليق عند النداء */
    if (!state.url) return;
    try {
      var mf = document.querySelector('link[rel="manifest"]');
      if (!mf || !window.Blob || !URL.createObjectURL) return;
      var json = {
        id: './', name: 'REPAIR - ريبير', short_name: 'ريبير', lang: 'ar', dir: 'rtl',
        start_url: './', scope: './', display: 'standalone',
        background_color: '#F7F3FF', theme_color: '#4C1D95',
        icons: [
          { src: iconUrl('icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: iconUrl('icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: iconUrl('icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      };
      var url = URL.createObjectURL(new Blob([JSON.stringify(json)], { type: 'application/manifest+json' }));
      mf.setAttribute('href', url);
    } catch (e) { /* لو المتصفح رفض، المانيفست الأصلي بيفضل شغال */ }
  }


  /* ============ شاشة الافتتاح (الدخلة) ============
     بتظهر مرة واحدة أول ما الموقع/التطبيق يفتح، بلون نفس شاشة الأندرويد (#F7F3FF)
     عشان الانتقال يبقى سلس، واللوجو المرفوع هو اللي بيتحرك — أي لوجو يشتغل. */
  var SPLASH_KEY = 'repairSplashShown';

  function splashCss() {
    if (document.getElementById('repairSplashCss')) return;
    var st = document.createElement('style');
    st.id = 'repairSplashCss';
    st.textContent =
      '#repairSplash{position:fixed;inset:0;z-index:99999;background:#F7F3FF;display:flex;align-items:center;justify-content:center;' +
      'transition:opacity .34s ease,visibility .34s ease;}' +
      '#repairSplash.rs-out{opacity:0;visibility:hidden;}' +
      '#repairSplash .rs-halo{position:absolute;width:min(78vw,320px);height:min(78vw,320px);border-radius:50%;' +
      'background:radial-gradient(circle,rgba(244,155,54,.35) 0%,rgba(244,155,54,0) 70%);animation:rsHalo 1.9s ease-out forwards;}' +
      '#repairSplash img{position:relative;width:min(62vw,270px);height:auto;display:block;' +
      'animation:rsLogo 1.9s ease-out forwards;}' +
      '@keyframes rsLogo{0%{opacity:0;transform:scale(.93)}18%{opacity:.16;transform:scale(.95)}' +
      '34%{opacity:1;transform:scale(1.02);filter:drop-shadow(0 0 16px rgba(76,29,149,.22))}' +
      '52%{opacity:1;transform:scale(1);filter:drop-shadow(0 0 8px rgba(244,155,54,.35))}' +
      '72%,100%{opacity:1;transform:scale(1);filter:drop-shadow(0 0 0 rgba(0,0,0,0))}}' +
      '@keyframes rsHalo{0%,30%{opacity:0;transform:scale(.6)}60%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}' +
      '@media (prefers-reduced-motion: reduce){#repairSplash img,#repairSplash .rs-halo{animation:none !important}}';
    (document.head || document.documentElement).appendChild(st);
  }

  function showSplash(url) {
    if (!url) return;
    try { if (sessionStorage.getItem(SPLASH_KEY) === '1') return; } catch (e) {}
    if (document.getElementById('repairSplash')) return;
    splashCss();
    var box = document.createElement('div');
    box.id = 'repairSplash';
    var halo = document.createElement('div');
    halo.className = 'rs-halo';
    var img = document.createElement('img');
    img.alt = 'REPAIR';
    img.src = url;
    box.appendChild(halo);
    box.appendChild(img);
    (document.body || document.documentElement).appendChild(box);
    try { sessionStorage.setItem(SPLASH_KEY, '1'); } catch (e) {}

    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      box.className = 'rs-out';
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 420);
    }
    box.addEventListener('click', close);
    setTimeout(close, 1750);
  }

  // بيستبدل اللوجو النصي في الهيدر (وفي عناوين الدخول) بصورة
  function apply() {
    if (!state.url) return;
    injectCss();

    var logos = document.querySelectorAll('.logo');
    for (var i = 0; i < logos.length; i++) {
      var box = logos[i];
      if (box.getAttribute('data-brand') === '1') continue;
      swapInto(box, '');
    }

    var heads = document.querySelectorAll('h1');
    for (var j = 0; j < heads.length; j++) {
      var h = heads[j];
      if (h.getAttribute('data-brand') === '1') continue;
      var txt = (h.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt !== 'REPAIR' && txt !== 'REPAIR.') continue;
      swapInto(h, '');
    }

    // الأيقونة (التاب + التطبيق) بقت من الأيقونة المربعة المولّدة من اللوجو،
    // مش من اللوجو نفسه (اللوجو ممكن يكون عريض فيطلع مشوّه في مربع صغير).
    if (state.url) {
      setLink('icon', iconUrl('icon-192.png'), '192x192');
      setLink('apple-touch-icon', iconUrl('apple-touch-icon.png'), '180x180');
      /* مهم: مبنستبدلش المانيفست بأي Blob — كروم مش بيعرف يثبّت التطبيق
         بمانيفست من نوع blob: والزرار بيختفي من غير ما يثبت حاجة.
         المانيفست بقى ملف ثابت وبيشاور على أيقونات التخزين بنفسه. */
    }
    showSplash(state.url);
  }

  function pickClient() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }

  async function load() {
    if (!pickClient()) return;
    try {
      var res = await supabaseClient.from('site_content').select('key,value').in('key', [LOGO_KEY, VER_KEY, MOTION_KEY]);
      // لو القراءة فشلت أو رجعت فاضي: سايبين اللي في الكاش شغال (لو موجود)
      if (res.error || !res.data) return;
      var map = {};
      res.data.forEach(function (r) { map[r.key] = r.value; });
      state.url = map[LOGO_KEY] || '';
      state.ver = map[VER_KEY] || '';
      applyMotion(map[MOTION_KEY]);   // الحركة تتطبق حتى لو مفيش لوجو
      if (state.url) {
        // لو اللينك من غير نسخة، نضيف النسخة عشان المتصفح ما يعلقش على صورة قديمة
        if (state.ver && state.url.indexOf('?') === -1) {
          state.url = state.url + '?v=' + encodeURIComponent(state.ver);
        }
        // لو نفس اللوجو اللي في الكاش، بنحفظ نسخته الجديدة ونكمل — الصورة معروضة بالفعل
        var c = readCache();
        if (!c || c.u !== state.url) {
          writeCache(state.url, state.ver, 0, state.url || iconUrl());
        }
        apply();
      } else {
        // اللوجو اتشال من اللوحة: لازم يتشال من الكاش ومن الصفحة كمان،
        // وإلا الكاش هيفضل يرسم اللوجو القديم للأبد.
        try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
        state.url = '';
        state.ver = '';
        try {
          Array.prototype.forEach.call(document.querySelectorAll('[data-brand]'), function (box) {
            box.removeAttribute('data-brand');
            box.classList.remove('brand-cached');
            box.textContent = 'REPAIR';
            var sp = document.createElement('span');
            sp.textContent = '.';
            box.appendChild(sp);
          });
        } catch (e) {}
        // مفيش لوجو: أيقونة الموقع الافتراضية (شكل REPAIR مش الترس)
        var fav = document.querySelector('link[rel="icon"]');
        if (fav) fav.setAttribute('href', 'icon-192.png');
        var at = document.querySelector('link[rel="apple-touch-icon"]');
        if (at) at.setAttribute('href', 'apple-touch-icon.png');
      }
    } catch (e) {}
  }

  window.repairBrand = {
    refresh: load,
    setMotion: applyMotion,
    get logoUrl() { return state.url; },
    get motion() { return state.motion; }
  };

  function boot() {
    // ١) آخر لوجو معروف من الكاش: بيرسم فورًا، حتى لو الشبكة فشلت أو مفيش جلسة.
    //    كده الصفحة اللي بره الحساب (زي login) ما تفضلش على اللوجو القديم المكتوب في الصفحة.
    var c = readCache();
    if (c && c.m) applyMotion(c.m);
    if (c && c.u) {
      state.url = c.u;
      state.ver = c.v || '';
      try { apply(); } catch (e) {}
    }
    load();
    // بعض الصفحات بتبني الهيدر بعد التحميل — نعيد المحاولة مرة تانية بهدوء
    setTimeout(load, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
