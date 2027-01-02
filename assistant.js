/* ==========================================================================
   REPAIR — مساعد REPAIR (النسخة 2)
   • فقاعة عايمة في كل صفحات الموقع (بتحمّلها topbar.js).
   • محادثة كاملة في صفحة «الرسائل» (messages.html) — نفس المحادثة.
   • صور: زرار كاميرا + تصغير في المتصفح قبل الإرسال.
   • ذاكرة 24 ساعة في المتصفح، وبتتبعت للفنكشن كسياق.
   • تجهيز طلب فني (ملخص + تأكيد العميل) على نفس مسار order.html.
   مفيش أي مفتاح هنا: المفتاح في Supabase Secrets.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__aiBubbleInit) return;
  window.__aiBubbleInit = 1;

  var FN = (typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : '') + '/functions/v1/compare';
  var ANON = (typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : '');
  var DEMO = !!window.ASSISTANT_DEMO;

  var token = null;
  var me = null;            // معرّف المستخدم المسجّل — الزائر ممنوع يستخدم المساعد
  var busy = false;
  var greeted = false;
  var offFlag = false;
  var lastProblem = '';
  var brandMode = false;

  /* ذاكرة المحادثة: 24 ساعة بس */
  var STORE_KEY = 'repair_ai_chat_v1';
  var KEEP_MS = 24 * 60 * 60 * 1000;
  var MAX_STORE = 40;

  var pendingImage = null;   // {mime, data, preview, name}
  var camShot = null;        // input بكاميرا مباشرة
  var galPick = null;        // input من المعرض

  /* ------------------------------------------------------------------ */
  /*  CSS                                                               */
  /* ------------------------------------------------------------------ */
  var CSS = [
    '#aiFab{position:fixed;inset-inline-end:14px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:9350;',
    'width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;padding:0;color:#fff;',
    'background:linear-gradient(140deg,#3F1676,#5B21B6 60%,#6D28D9);display:flex;align-items:center;justify-content:center;',
    'box-shadow:0 12px 28px rgba(63,22,118,.36),0 2px 6px rgba(63,22,118,.24);transition:transform .18s ease,opacity .18s ease}',
    '#aiFab:hover{transform:translateY(-2px) scale(1.03)}',
    '#aiFab svg{width:26px;height:26px}',
    '#aiFab:before{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid rgba(244,155,54,.5);animation:aipulse 2.6s ease-out infinite}',
    '@keyframes aipulse{0%{transform:scale(.86);opacity:.85}70%{transform:scale(1.22);opacity:0}100%{opacity:0}}',
    '#aiFab .ai-dot{position:absolute;top:2px;inset-inline-end:2px;width:12px;height:12px;border-radius:50%;background:#f49b36;border:2px solid #fff}',
    'html.ai-open #aiFab{opacity:0;pointer-events:none}',
    'html.ai-full-open #aiFab{display:none}',
    '@media (min-width:861px){#aiFab{bottom:26px;inset-inline-end:24px}}',

    '#aiPanel{position:fixed;inset-inline:10px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9360;',
    'max-width:430px;margin-inline:auto;height:min(72vh,560px);display:none;flex-direction:column;overflow:hidden;',
    'background:#fff;border:1px solid #E9E1FB;border-radius:20px;box-shadow:0 24px 60px rgba(40,16,90,.28);font-family:inherit}',
    '#aiPanel.on{display:flex}',
    '@media (min-width:861px){#aiPanel{inset-inline:auto;inset-inline-end:24px;margin-inline:0;width:392px;bottom:96px}}',

    /* محادثة كاملة في صفحة الرسائل */
    '#aiFull{position:fixed;inset:0;z-index:9400;background:#FBF9FF;display:flex;flex-direction:column;font-family:inherit}',
    '#aiFull .ai-head{border-radius:0}',
    '#aiFull .ai-body{padding:14px 12px 18px}',
    '#aiFull .ai-msg{max-width:min(86%,560px)}',
    '@media (min-width:861px){#aiFull .ai-inrow,#aiFull .ai-chips,#aiFull .ai-body{max-width:820px;margin-inline:auto;width:100%}}',

    '.ai-head{display:flex;align-items:center;gap:9px;padding:12px 13px;background:linear-gradient(140deg,#3F1676,#4B1C8C 60%,#6D28D9);color:#fff;flex:0 0 auto}',
    '.ai-head .ai-av{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;flex:0 0 auto}',
    '.ai-head .ai-av svg{width:19px;height:19px}',
    '.ai-head b{display:block;font-size:14px;font-weight:800;line-height:1.4}',
    '.ai-head small{display:block;font-size:10.5px;color:rgba(255,255,255,.78);font-weight:600}',
    '.ai-x{margin-inline-start:auto;width:32px;height:32px;border-radius:50%;border:none;background:rgba(255,255,255,.16);color:#fff;font-size:18px;line-height:1;cursor:pointer;font-family:inherit;flex:0 0 auto}',

    '.ai-body{flex:1 1 auto;overflow-y:auto;padding:12px;background:#FBF9FF;display:flex;flex-direction:column;gap:9px}',
    '.ai-row{display:flex;gap:7px;align-items:flex-end}',
    '.ai-row.me{justify-content:flex-start;flex-direction:row-reverse}',
    '.ai-msg{max-width:88%;border-radius:14px;padding:9px 12px;font-size:13px;line-height:1.8;color:#2B1B4D;background:#fff;border:1px solid #EFEAF9;white-space:pre-wrap;word-break:break-word}',
    '.ai-row.me .ai-msg{background:#3F1676;color:#fff;border-color:#3F1676}',
    '.ai-msg b{font-weight:900}',
    '.ai-msg img{display:block;max-width:100%;border-radius:10px;margin-top:6px}',
    '.ai-dx{font-size:10.5px;font-weight:800;color:#8A83A3;margin-bottom:3px}',
    '.ai-steps{margin:7px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px}',
    '.ai-steps li{position:relative;padding-inline-start:16px;font-size:12.5px;line-height:1.7;color:#3B2B5C}',
    '.ai-steps li:before{content:"•";position:absolute;inset-inline-start:2px;color:#7C5BFB;font-weight:900}',
    '.ai-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}',
    '.ai-tag{font-size:10.5px;font-weight:800;border-radius:999px;padding:2px 9px;background:#F3EDFF;color:#4A2A86;border:1px solid #E4D8FB}',
    '.ai-tag.warn{background:#FFF3E2;color:#8A4B00;border-color:#F7DFB8}',
    '.ai-cta{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}',
    '.ai-cta a,.ai-cta button{background:#3F1676;color:#fff;text-decoration:none;border:none;cursor:pointer;border-radius:10px;padding:8px 13px;font-size:12px;font-weight:800;font-family:inherit}',
    '.ai-cta a.ghost,.ai-cta button.ghost{background:#F3EDFF;color:#3F1676;border:1px solid #E4D8FB}',
    '.ai-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px;background:#FBF9FF;flex:0 0 auto}',
    '.ai-chip{border:1px solid #E4D8FB;background:#fff;color:#4A2A86;border-radius:999px;padding:6px 11px;font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer}',
    '.ai-chip:hover{background:#F3EDFF}',
    '.ai-foot{flex:0 0 auto;border-top:1px solid #F1EBFC;background:#fff;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}',
    '.ai-inrow{display:flex;gap:7px;align-items:center}',
    '.ai-inrow .ai-pill{display:flex;align-items:center;gap:6px;flex:1;min-width:0;border:1.5px solid #E4DBF7;background:#FBF9FF;border-radius:24px;padding:4px 6px}',
    '.ai-inrow .ai-pill .ai-in{border:0;background:transparent;padding:9px 6px;flex:1;min-width:0;width:100%;max-height:88px}',
    '.ai-inrow .ai-pill .ai-in:focus{outline:none;border:0;background:transparent}',
    '.ai-inrow .ai-mic{width:34px;height:34px;border-radius:50%;border:0;background:transparent;color:#3F1676;display:flex;align-items:center;justify-content:center;padding:0;flex:0 0 auto}',
    '.ai-inrow .ai-mic.on{background:#3F1676;color:#fff;animation:ai-pulse 1.1s ease-in-out infinite}',
    '@keyframes ai-pulse{0%,100%{box-shadow:0 0 0 0 rgba(63,22,118,.40)}50%{box-shadow:0 0 0 8px rgba(63,22,118,0)}}',
    '.ai-in{flex:1;min-width:0;border:1.5px solid #E4DBF7;border-radius:12px;padding:10px 12px;font-family:inherit;font-size:13px;color:#241D36;background:#FBF9FF;resize:none;max-height:88px;line-height:1.6}',
    '.ai-in:focus{outline:none;border-color:#3F1676;background:#fff}',
    '.ai-inrow .ai-send{flex:0 0 auto;width:34px;height:34px;border-radius:50%;border:none;background:#3F1676;color:#fff;cursor:pointer;display:none;align-items:center;justify-content:center}',
    '.ai-inrow .ai-send.on{display:flex}',
    '.ai-send:disabled{opacity:.5;cursor:default}',
    '.ai-send svg{width:18px;height:18px}',
    '.ai-inrow .ai-pill .ai-cam{width:34px;height:34px;border-radius:50%;border:0;background:transparent;color:#3F1676;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.ai-cam svg{width:19px;height:19px}',
    '.ai-thumb{display:none;align-items:center;gap:8px;margin-bottom:7px;background:#F7F3FF;border:1px solid #E4D8FB;border-radius:12px;padding:6px 8px}',
    '.ai-thumb.on{display:flex}',
    '.ai-thumb img{width:44px;height:44px;object-fit:cover;border-radius:8px;flex:0 0 auto;display:none}',
    '.ai-thumb img[src]{display:block}',
    '.ai-thumb span{font-size:11px;font-weight:800;color:#4A2A86;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ai-thumb button{border:none;background:#fff;border:1px solid #E4D8FB;color:#7A1E1E;width:26px;height:26px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:14px;line-height:1}',
    '.ai-note{font-size:10px;color:#9A93AE;margin-top:4px;text-align:center;line-height:1.6}',
    '.ai-quota{font-size:10.5px;font-weight:800;color:#4A2A86;text-align:center;margin-top:6px;min-height:14px}',
    '.ai-typing{display:flex;gap:4px;align-items:center;padding:11px 13px}',
    '.ai-typing i{width:6px;height:6px;border-radius:50%;background:#B7A6DE;display:block;animation:aiblink 1.1s infinite}',
    '.ai-typing i:nth-child(2){animation-delay:.15s}.ai-typing i:nth-child(3){animation-delay:.3s}',
    '.ai-typing .ai-sec{font-size:10.5px;color:#8A83A3;font-weight:700;margin-inline-start:6px}',
    '@keyframes aiblink{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}',

    /* كارت تجهيز الطلب */
    '.ai-ord{margin-top:10px;border:1px solid #E4D8FB;border-radius:12px;overflow:hidden;background:#FBF9FF}',
    '.ai-ord-h{background:#F3EDFF;color:#3F1676;font-size:11.5px;font-weight:900;padding:7px 10px}',
    '.ai-ord-b{padding:9px 10px;display:flex;flex-direction:column;gap:5px}',
    '.ai-ord-r{display:flex;gap:6px;font-size:12px;line-height:1.7;color:#2B1B4D}',
    '.ai-ord-r b{color:#6B5B8F;font-weight:800;flex:0 0 auto}',
    '.ai-ord-r span{flex:1;min-width:0}',
    '.ai-ord-q{font-size:11.5px;font-weight:800;color:#8A4B00;background:#FFF7EC;border-top:1px solid #F7DFB8;padding:7px 10px}',
    '.ai-ord .ai-cta{padding:0 10px 10px;margin-top:0}',
    '.ai-ord-loc{display:flex;align-items:center;gap:7px;padding:0 10px 10px}',
    '.ai-ord-loc button{border:1px solid #E4D8FB;background:#fff;color:#3F1676;border-radius:10px;padding:7px 11px;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:5px}',
    '.ai-ord-loc span{font-size:11px;font-weight:700;color:#6B5B8F}',

    /* شيت اختيار: صوّر دلوقتي / من المعرض */
    '.ai-sh{position:fixed;inset:0;z-index:9450;background:rgba(20,10,40,.52);display:flex;align-items:flex-end;justify-content:center}',
    '.ai-sh .ai-sh-b{width:100%;max-width:440px;background:#fff;border-radius:18px 18px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px;box-shadow:0 -12px 40px rgba(20,10,40,.28)}',
    '.ai-sh .ai-sh-t{font-size:12.5px;font-weight:800;color:#6B5B8F;text-align:center;margin-bottom:2px}',
    '.ai-sh button{width:100%;min-height:52px;height:52px;border:1px solid #E4D8FB;background:#fff;border-radius:12px;padding:0 14px;font-family:inherit;font-size:14.5px;font-weight:800;color:#3F1676;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;line-height:1}',
    '.ai-sh button svg{width:20px;height:20px;flex:0 0 20px;display:block}',
    '.ai-sh button span{line-height:1;white-space:nowrap}',
    '.ai-sh button.pri{background:#3F1676;color:#fff;border-color:#3F1676}',
    '.ai-sh button.ai-sh-x{background:#F7F3FF;color:#6B5B8F;border-color:#EFEAF9;font-size:13.5px}'
  ].join('');

  function css() {
    if (document.getElementById('aiCss')) return;
    var s = document.createElement('style');
    s.id = 'aiCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ------------------------------------------------------------------ */
  /*  DOM                                                               */
  /* ------------------------------------------------------------------ */
  var fab, panel, fullEl;
  var fileInput;
  /* «العرض الحالي» — الفقاعة أو المحادثة الكاملة */
  var V = { body: null, chips: null, input: null, send: null, quota: null, thumb: null, cam: null };

  var SPARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 4.6L18 9l-4.4 1.4L12 15l-1.6-4.6L6 9l4.4-1.4z"></path><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"></path></svg>';
  var CAM = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h1.7l1-1.6A1.5 1.5 0 0 1 9.5 4.7h5a1.5 1.5 0 0 1 1.3.7l1 1.6h1.7A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"></path><circle cx="12" cy="13" r="3.2"></circle></svg>';
  var SENDICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>';
  var PINICON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"></path><circle cx="12" cy="10" r="2.4"></circle></svg>';
  var MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5.5 11a6.5 6.5 0 0 0 13 0"></path><path d="M12 17.5V21"></path></svg>';
  var GALICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.5"></rect><circle cx="8.5" cy="10" r="1.6"></circle><path d="M4 17l4.5-4.5 3 3L15 11l5 5"></path></svg>';

  function markup(closeLabel) {
    return '<div class="ai-head">' +
        '<div class="ai-av">' + SPARK + '</div>' +
        '<div><b>مساعد REPAIR</b><small>اسألني عن أي مشكلة في البيت</small></div>' +
        '<button type="button" class="ai-x" aria-label="' + closeLabel + '">×</button>' +
      '</div>' +
      '<div class="ai-body"></div>' +
      '<div class="ai-chips"></div>' +
      '<div class="ai-foot">' +
        '<div class="ai-thumb"><img alt=""><span></span><button type="button" aria-label="شيل الصورة">×</button></div>' +
        '<div class="ai-inrow">' +
          '<div class="ai-pill">' +
            '<textarea class="ai-in" rows="1" placeholder="اكتب مشكلتك…" maxlength="300"></textarea>' +
            '<button type="button" class="ai-mic" aria-label="اتكلم" style="display:none">' + MIC + '</button>' +
            '<button type="button" class="ai-cam" aria-label="ابعت صورة">' + CAM + '</button>' +
            '<button type="button" class="ai-send" aria-label="إرسال">' + SENDICON + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="ai-quota"></div>' +
        '<div class="ai-note">المساعد بيرد على مشاكل البيت والصيانة بس · بيفضل فاكر المحادثة 24 ساعة</div>' +
      '</div>';
  }

  function wire(root, onClose) {
    var v = {
      body: root.querySelector('.ai-body'),
      chips: root.querySelector('.ai-chips'),
      input: root.querySelector('.ai-in'),
      mic: root.querySelector('.ai-mic'),
      send: root.querySelector('.ai-send'),
      quota: root.querySelector('.ai-quota'),
      thumb: root.querySelector('.ai-thumb'),
      cam: root.querySelector('.ai-cam')
    };
    root.querySelector('.ai-x').addEventListener('click', onClose);
    v.send.addEventListener('click', send);
    v.input.addEventListener('input', function () { try { v.send.classList.toggle('on', !!String(v.input.value || '').trim()); } catch (e) {} });
    try { V = v; initVoice(); } catch (e) {}
    v.cam.addEventListener('click', pickImage);
    v.thumb.querySelector('button').addEventListener('click', clearImage);
    v.input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    v.input.addEventListener('input', function () {
      v.input.style.height = 'auto';
      v.input.style.height = Math.min(v.input.scrollHeight, 88) + 'px';
    });
    return v;
  }

  function build() {
    css();

    fab = document.createElement('button');
    fab.id = 'aiFab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'مساعد REPAIR');
    fab.innerHTML = SPARK + '<span class="ai-dot"></span>';
    fab.addEventListener('click', open);
    document.body.appendChild(fab);

    panel = document.createElement('div');
    panel.id = 'aiPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'مساعد REPAIR');
    panel.innerHTML = markup('إغلاق');
    document.body.appendChild(panel);
    V = wire(panel, close);

    /* صوّر دلوقتي: بيفتح كاميرا الموبايل مباشرة */
    camShot = document.createElement('input');
    camShot.type = 'file';
    camShot.accept = 'image/*';
    camShot.setAttribute('capture', 'environment');
    camShot.style.display = 'none';
    camShot.addEventListener('change', function () {
      var f = camShot.files && camShot.files[0];
      camShot.value = '';
      if (f) handleFile(f);
    });
    document.body.appendChild(camShot);

    /* من المعرض */
    galPick = document.createElement('input');
    galPick.type = 'file';
    galPick.accept = 'image/*';
    galPick.style.display = 'none';
    galPick.addEventListener('change', function () {
      var f = galPick.files && galPick.files[0];
      galPick.value = '';
      if (f) handleFile(f);
    });
    document.body.appendChild(galPick);
  }

  /* الجلسة: هل فيه مستخدم مسجّل؟ (الزائر ممنوع يسأل المساعد) */
  function ensureSession() {
    return new Promise(function (res) {
      try {
        if (typeof supabaseClient === 'undefined' || !supabaseClient || !supabaseClient.auth) { res(null); return; }
        supabaseClient.auth.getSession().then(function (r) {
          var sess = r && r.data ? r.data.session : null;
          me = sess && sess.user ? sess.user.id : null;
          if (sess && sess.access_token) token = sess.access_token;
          res(me);
        }, function () { res(null); });
      } catch (e) { res(null); }
    });
  }

  function signupUrl() {
    var next = '';
    try {
      next = location.pathname.split('/').pop() + location.search + location.hash;
    } catch (e) { next = ''; }
    if (!next) next = 'index.html';
    return 'signup.html?next=' + encodeURIComponent(next);
  }

  /* رسالة الزائر: لازم حساب الأول */
  function showSignupPrompt() {
    try { localStorage.setItem('repair_ai_pending', (V.input && V.input.value || '').trim()); } catch (e) {}
    var box = el('div', 'ai-msg');
    box.appendChild(el('div', null, 'لازم تعمل حساب الأول عشان تقدر تسأل المساعد.'));
    var cta = el('div', 'ai-cta');
    var a = el('a', null, 'سجل الآن');
    a.href = signupUrl();
    cta.appendChild(a);
    box.appendChild(cta);
    addBot(box);
    pushMsg('assistant', 'لازم تعمل حساب الأول عشان تقدر تسأل المساعد.');
    setTimeout(scroll, 120);
  }

  function restorePending() {
    try {
      var pend = localStorage.getItem('repair_ai_pending');
      if (pend) {
        localStorage.removeItem('repair_ai_pending');
        if (V.input && !V.input.value) V.input.value = pend;
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /*  الصور                                                             */
  /* ------------------------------------------------------------------ */
  var MAX_SIDE = 1024;
  var MAX_BYTES = 900 * 1024;      // أقل من 1 ميجا

  function pickImage() {
    if (busy) return;
    if (!camShot && !galPick) return;
    if (!me) {
      ensureSession().then(function (u) { if (u) { try { openCamSheet(); } catch (e) {} } else showSignupPrompt(); },
        function () { showSignupPrompt(); });
      return;
    }
    try { openCamSheet(); } catch (e) {}
  }

  /* اختيار واضح على الموبايل: تصوير مباشر ولا من المعرض */
  function openCamSheet() {
    var ov = document.createElement('div');
    ov.className = 'ai-sh';
    var box = document.createElement('div');
    box.className = 'ai-sh-b';
    box.appendChild(el('div', 'ai-sh-t', 'تبعت صورة إزاي؟'));

    var b1 = document.createElement('button');
    b1.className = 'pri';
    b1.type = 'button';
    b1.innerHTML = CAM + '<span>صوّر دلوقتي</span>';
    var b2 = document.createElement('button');
    b2.type = 'button';
    b2.innerHTML = GALICON + '<span>من المعرض</span>';
    var b3 = el('button', 'ai-sh-x', 'إلغاء');
    b3.type = 'button';

    function shut() { try { if (ov.parentNode) ov.parentNode.removeChild(ov); } catch (e) {} }
    b1.addEventListener('click', function () { shut(); try { camShot.click(); } catch (e) {} });
    b2.addEventListener('click', function () { shut(); try { galPick.click(); } catch (e) {} });
    b3.addEventListener('click', shut);
    ov.addEventListener('click', function (e) { if (e.target === ov) shut(); });

    box.appendChild(b1); box.appendChild(b2); box.appendChild(b3);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function clearImage() {
    pendingImage = null;
    if (V.thumb) {
      V.thumb.classList.remove('on');
      var img = V.thumb.querySelector('img');
      if (img) img.removeAttribute('src');
    }
  }

  function handleFile(file) {
    if (!/^image\//i.test(file.type || '')) {
      addText('الملف ده مش صورة. ابعت صورة JPG أو PNG.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      addText('الصورة كبيرة أوي (أكتر من ١٢ ميجا). صوّرها تاني بجودة أقل وجرّب.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var src = String(reader.result || '');
      var im = new Image();
      im.onload = function () {
        var out = shrink(im, MAX_SIDE, 0.82);
        if (out.bytes > MAX_BYTES) out = shrink(im, 820, 0.7);
        if (out.bytes > MAX_BYTES) out = shrink(im, 640, 0.6);
        if (out.bytes > MAX_BYTES) {
          addText('الصورة لسه كبيرة بعد التصغير. قرّب من الجهاز وصوّر جزء أوضح، أو ابعت وصف بالكلام.');
          return;
        }
        pendingImage = { mime: 'image/jpeg', data: out.data.split(',')[1], preview: out.data, name: file.name || 'صورة' };
        showThumb();
      };
      im.onerror = function () { addText('مش قادر أقرا الصورة دي. جرّب صورة تانية.'); };
      im.src = src;
    };
    reader.onerror = function () { addText('مش قادر أقرا الملف. جرّب تاني.'); };
    reader.readAsDataURL(file);
  }

  function shrink(im, maxSide, q) {
    var w = im.naturalWidth || im.width;
    var h = im.naturalHeight || im.height;
    var scale = Math.min(1, maxSide / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * scale));
    var ch = Math.max(1, Math.round(h * scale));
    var c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(im, 0, 0, cw, ch);
    var data = c.toDataURL('image/jpeg', q);
    var b64 = data.split(',')[1] || '';
    return { data: data, bytes: Math.round(b64.length * 0.75) };
  }

  function showThumb() {
    if (!V.thumb || !pendingImage) return;
    V.thumb.classList.add('on');
    var img = V.thumb.querySelector('img');
    if (img) img.src = pendingImage.preview;
    var sp = V.thumb.querySelector('span');
    if (sp) sp.textContent = 'صورة جاهزة للإرسال';
  }

  /* ------------------------------------------------------------------ */
  /*  ذاكرة المحادثة (24 ساعة)                                          */
  /* ------------------------------------------------------------------ */
  function currentUid() {
    try { if (typeof me !== 'undefined' && me && me.id) return me.id; } catch (e) {}
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('sb-') === 0 && k.indexOf('-auth-token') !== -1) {
          var v = JSON.parse(localStorage.getItem(k));
          var uid = (v && v.user && v.user.id) || (v && v.currentSession && v.currentSession.user && v.currentSession.user.id);
          if (uid) return uid;
        }
      }
    } catch (e) {}
    return 'guest';
  }

  function storeKey() { return STORE_KEY + ':' + currentUid(); }

  function guardAccountSwitch() {
    try {
      var uid = currentUid();
      var last = localStorage.getItem('repair_ai_last_uid') || '';
      if (last && last !== uid) {
        localStorage.removeItem(STORE_KEY + ':' + last);
        if (V && V.body) V.body.innerHTML = '';
      }
      localStorage.setItem('repair_ai_last_uid', uid);
      localStorage.removeItem(STORE_KEY);
    } catch (e) {}
  }

  function loadStore() {
    guardAccountSwitch();
    var arr = [];
    try {
      var raw = localStorage.getItem(storeKey());
      if (raw) arr = JSON.parse(raw);
    } catch (e) { arr = []; }
    if (!Array.isArray(arr)) arr = [];
    var cut = Date.now() - KEEP_MS;
    arr = arr.filter(function (m) { return m && m.ts && Number(m.ts) >= cut && typeof m.text === 'string'; });
    if (arr.length > MAX_STORE) arr = arr.slice(-MAX_STORE);
    return arr;
  }

  function saveStore(arr) {
    try {
      var cut = Date.now() - KEEP_MS;
      var keep = (arr || []).filter(function (m) { return m && m.ts && Number(m.ts) >= cut; }).slice(-MAX_STORE);
      localStorage.setItem(storeKey(), JSON.stringify(keep));
    } catch (e) {}
  }

  function pushMsg(role, text, extra) {
    var arr = loadStore();
    var m = { role: role, text: String(text || '').slice(0, 1200), ts: Date.now() };
    if (extra) for (var k in extra) if (extra.hasOwnProperty(k)) m[k] = extra[k];
    arr.push(m);
    saveStore(arr);
    return m;
  }

  /* آخر جهاز/خدمة اتكلمنا عنها — بنستخدمها في رسايل المتابعة */
  function lastCtx() {
    var arr = loadStore();
    for (var i = arr.length - 1; i >= 0; i--) {
      var m = arr[i];
      if (m && m.role === 'assistant' && (m.service || m.device)) {
        var parts = [];
        if (m.device) parts.push('الجهاز: ' + m.device);
        if (m.service) parts.push('الخدمة: ' + m.service);
        if (m.model) parts.push('الموديل: ' + m.model);
        return parts.join(' · ');
      }
    }
    return '';
  }

  /* آخر سعر تقديري قاله المساعد في المحادثة */
  function lastPrice() {
    var arr = loadStore();
    for (var i = arr.length - 1; i >= 0; i--) {
      var m = arr[i];
      if (m && m.role === 'assistant' && m.price) return String(m.price);
    }
    return '';
  }

  function isPriceQuestion(t) {
    return /(السعر|بكام|كام\s*تقريب|التكلفة|تكلفة|هيكلف|هتتكلف|سعر)/.test(String(t || ''));
  }

  function historyFor() {
    return loadStore().filter(function (m) { return m.role === 'user' || m.role === 'assistant'; })
      .map(function (m) { return { role: m.role, text: m.text }; });
  }

  /* ------------------------------------------------------------------ */
  /*  الرسائل                                                           */
  /* ------------------------------------------------------------------ */
  function setQuota(n, unlimited) {
    if (!V.quota) return;
    if (unlimited) { V.quota.textContent = 'مرحلة تجريبية — الأسئلة مفتوحة'; return; }
    if (typeof n !== 'number' || n < 0) { V.quota.textContent = ''; return; }
    V.quota.textContent = n === 1 ? 'فاضل لك سؤال واحد النهاردة' : 'فاضل لك ' + n + ' سؤال النهاردة';
  }

  function refreshQuota() {
    if (DEMO) { setQuota(12); return; }
    if (!FN) return;
    fetch(FN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': ANON, 'Authorization': 'Bearer ' + (token || ANON) },
      body: JSON.stringify({ mode: 'quota' })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) setQuota(d.remaining, !!d.unlimited);
    }).catch(function () {});
  }

  
/* نص فيه كلمات تتدوس: [طلباتي](customer.html) → لينك، وممنوع لينك خام يظهر */
function rich(text) {
  var d = document.createElement('div');
  var t = String(text == null ? '' : text);
  var re = /\[([^\]]{1,40})\]\(([^)\s]{1,120})\)/g;
  var last = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > last) d.appendChild(document.createTextNode(t.slice(last, m.index)));
    var label = m[1], href = m[2];
    var ok = /^[a-z0-9_\-]+\.html(\?[^#]*)?$/i.test(href) || /^https:\/\/([a-z0-9\-]+\.)*youssefeljoe\.github\.io\//i.test(href) || /^https:\/\/wa\.me\//i.test(href);
    if (ok) {
      var a = document.createElement('a');
      a.textContent = label;
      a.href = href;
      a.style.cssText = 'color:#6B2FB3;font-weight:900;text-decoration:underline';
      if (/^https:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
      d.appendChild(a);
    } else {
      d.appendChild(document.createTextNode(label));
    }
    last = m.index + m[0].length;
  }
  if (last < t.length) d.appendChild(document.createTextNode(t.slice(last)));
  return d;
}

function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function scroll() {
    try { if (V.body) V.body.scrollTop = V.body.scrollHeight; } catch (e) {}
  }

  function addMe(text, preview) {
    var row = el('div', 'ai-row me');
    var b = el('div', 'ai-msg', text);
    if (preview) {
      var img = document.createElement('img');
      img.src = preview;
      img.alt = 'صورة العميل';
      b.appendChild(img);
    }
    row.appendChild(b);
    V.body.appendChild(row);
    scroll();
  }

  function addBot(node) {
    var row = el('div', 'ai-row');
    row.appendChild(node);
    V.body.appendChild(row);
    scroll();
    return node;
  }

  function addText(text) {
    return addBot(el('div', 'ai-msg', text));
  }

  function typing() {
    var box = el('div', 'ai-msg ai-typing');
    box.innerHTML = '<i></i><i></i><i></i><span class="ai-sec"></span>';
    var sec = box.querySelector('.ai-sec');
    var t0 = Date.now();
    box.__t = setInterval(function () {
      var n = Math.round((Date.now() - t0) / 1000);
      if (n >= 1) sec.textContent = 'بيفكر… ' + n + ' ثانية';
    }, 400);
    return addBot(box);
  }

  function setChips(items, isBrand) {
    if (!V.chips) return;
    V.chips.innerHTML = '';
    brandMode = !!isBrand;
    if (!items || !items.length) { V.chips.style.display = 'none'; return; }
    V.chips.style.display = 'flex';
    items.forEach(function (t) {
      var b = el('button', 'ai-chip', t);
      b.type = 'button';
      b.addEventListener('click', function () {
        V.input.value = brandMode && lastProblem ? (lastProblem + ' — الماركة: ' + t) : t;
        send();
      });
      V.chips.appendChild(b);
    });
  }

  /* ------------------------------------------------------------------ */
  /*  عرض رد المساعد                                                    */
  /* ------------------------------------------------------------------ */
  function renderAnswer(ans, opts) {
    opts = opts || {};
    if (!ans || ans.refused) {
      var msg = (ans && ans.message) || 'أنا مساعد REPAIR — بساعد في مشاكل البيت والصيانة، فمش هقدر أساعدك في ده.';
      addText(msg);
      pushMsg('assistant', msg);
      setChips([]);
      return;
    }

    /* سؤال ماركة: سؤال واحد + شيبس أشهر الماركات */
    if (ans.ask_brand && Array.isArray(ans.brands) && ans.brands.length) {
      var q = ans.message || 'الماركة إيه؟ عشان أقدر أساعدك بشكل أدق.';
      addText(q);
      pushMsg('assistant', q);
      setChips(ans.brands.slice(0, 4), true);
      requestAnimationFrame(scroll);
      return;
    }

    var box = el('div', 'ai-msg');
    var spoken = [];

    /* الرد المباشر على آخر رسالة — بيتعرض الأول */
    if (ans.reply) {
      box.appendChild(rich(ans.reply));
      spoken.push(ans.reply);
    }

    if (ans.diagnosis) {
      box.appendChild(rich(ans.diagnosis));
      spoken.push(ans.diagnosis);
    }

    var steps = Array.isArray(ans.steps) ? ans.steps.filter(Boolean).slice(0, 4) : [];
    if (steps.length) {
      var ul = el('ul', 'ai-steps');
      steps.forEach(function (s) { ul.appendChild(el('li', null, s)); });
      box.appendChild(ul);
    }

    var tags = el('div', 'ai-tags');
    if (ans.service) tags.appendChild(el('span', 'ai-tag', 'الخدمة: ' + ans.service));
    if (ans.urgency === 'مستعجل') tags.appendChild(el('span', 'ai-tag warn', 'مستعجل'));
    if (ans.price_hint) tags.appendChild(el('span', 'ai-tag', ans.price_hint));
    if (tags.childNodes.length) box.appendChild(tags);


    addBot(box);
    pushMsg('assistant', spoken.join(' — ') || (ans.service ? 'الخدمة: ' + ans.service : 'تم'),
      { service: ans.service || '', device: ans.device_type || '', model: ans.model || '', price: ans.price_hint || '' });

    /* كارت تجهيز الطلب — ومن بعده مفيش اقتراحات عشان الشكل يبقى نضيف */
    var hasCard = false;
    if (ans.ready_order && (ans.device_type || ans.service)) {
      addOrderCard(ans, opts.image || null);
      hasCard = true;
    }

    setChips(hasCard ? [] : chipsFrom(ans));
    requestAnimationFrame(scroll);
    setTimeout(scroll, 140);
  }

  /* ------------------------------------------------------------------ */
  /*  تجهيز الطلب — ملخص + تأكيد العميل                                  */
  /* ------------------------------------------------------------------ */
  /* وصف الطلب: من الموديل لو كتبه، وإلا بنبنيه من اللي عارفينه */
  function buildProblem(ans) {
    var txt = String(ans.problem || '').trim();
    if (txt.length >= 25) return txt;
    var bits = [];
    var dev = String(ans.device_type || ans.service || '').trim();
    if (dev) bits.push(dev + (ans.brand ? ' ' + ans.brand : '') + (ans.model ? ' موديل ' + ans.model : ''));
    if (ans.diagnosis) bits.push(ans.diagnosis);
    if (Array.isArray(ans.steps) && ans.steps.length) bits.push('الخطوة المبدئية: ' + ans.steps[0]);
    var built = bits.filter(Boolean).join(' — ');
    return (txt ? txt + ' — ' : '') + built;
  }

  function addOrderCard(ans, image) {
    var card = el('div', 'ai-msg');
    var wrap = el('div', 'ai-ord');
    wrap.appendChild(el('div', 'ai-ord-h', 'ملخص الطلب'));

    var b = el('div', 'ai-ord-b');
    function row(k, v) {
      if (!v) return;
      var r = el('div', 'ai-ord-r');
      r.appendChild(el('b', null, k + ':'));
      r.appendChild(el('span', null, v));
      b.appendChild(r);
    }
    row('الخدمة', ans.service || ans.device_type);
    row('الجهاز', ans.device_type || ans.service);
    row('الماركة', ans.brand);
    row('الموديل', ans.model);
    row('الوصف', buildProblem(ans));
    wrap.appendChild(b);
    wrap.appendChild(el('div', 'ai-ord-q', 'أبعت الطلب؟ مش هيتبعت غير لما تأكّد.'));

    var cta = el('div', 'ai-cta');
    var go = el('button', null, 'أبعت الطلب');
    go.type = 'button';
    go.addEventListener('click', function () { prepareOrder(ans, image, go, wrap.__loc || null); });
    var no = el('button', 'ghost', 'لأ، مش دلوقتي');
    no.type = 'button';
    no.addEventListener('click', function () {
      cta.innerHTML = '';
      cta.appendChild(el('span', 'ai-tag', 'تمام، الطلب ما اتبعتش.'));
    });
    cta.appendChild(go);
    cta.appendChild(no);
    wrap.appendChild(cta);

    /* الموقع: زرار واحد واضح — لو وافق بيتحط في الطلب على طول */
    var locRow = el('div', 'ai-ord-loc');
    var locBtn = document.createElement('button');
    locBtn.type = 'button';
    locBtn.innerHTML = PINICON + '<span>ابعت موقعي</span>';
    var locTxt = el('span', null, '');
    locBtn.addEventListener('click', function () {
      locBtn.disabled = true;
      locTxt.textContent = 'بجيب موقعك…';
      askLocation(function (loc) {
        locBtn.disabled = false;
        if (loc) {
          wrap.__loc = loc;
          locBtn.style.display = 'none';
          locTxt.textContent = 'الموقع اتحدد ✓ هيتحط في الطلب';
        } else {
          locTxt.textContent = 'يا ريت تضيف موقعك عشان الفني يوصلك أسهل';
        }
      });
    });
    locRow.appendChild(locBtn);
    locRow.appendChild(locTxt);
    wrap.appendChild(locRow);

    card.appendChild(wrap);
    addBot(card);
    requestAnimationFrame(scroll);
  }

  function meta() {
    try {
      if (typeof supabaseClient === 'undefined' || !supabaseClient || !supabaseClient.auth) return null;
      return supabaseClient.auth.getSession().then(function (s) {
        return s && s.data ? s.data.session : null;
      }, function () { return null; });
    } catch (e) { return null; }
  }

  /* موقع العميل بإذنه — بضغطة واحدة */
  function askLocation(cb) {
    try {
      if (!navigator.geolocation) { cb(null); return; }
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var la = pos && pos.coords ? pos.coords.latitude : null;
          var ln = pos && pos.coords ? pos.coords.longitude : null;
          if (typeof la === 'number' && typeof ln === 'number') cb({ lat: la, lng: ln });
          else cb(null);
        },
        function () { cb(null); },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
      );
    } catch (e) { cb(null); }
  }

  function prepareOrder(ans, image, btn, loc) {
    if (btn) { btn.disabled = true; btn.textContent = 'بجهّز الطلب…'; }

    var problem = buildProblem(ans);
    if (ans.model && problem.indexOf(ans.model) === -1) {
      problem = problem + ' — الموديل: ' + ans.model;
    }
    if (ans.brand && problem.indexOf(ans.brand) === -1) {
      problem = problem + ' — الماركة: ' + ans.brand;
    }

    var draft = {
      service: String(ans.service || ans.device_type || ''),
      device: String(ans.device_type || ''),
      brand: String(ans.brand || ''),
      model: String(ans.model || ''),
      problem: problem,
      src: 'ai',
      ts: Date.now()
    };
    if (image && image.data) draft.image = image.data;   // dataURL — order.html بيرفعها
    if (loc && typeof loc.lat === 'number' && typeof loc.lng === 'number') {
      draft.lat = loc.lat;
      draft.lng = loc.lng;
    }

    meta().then(function (sess) {
      if (!sess || !sess.user) {
        try { localStorage.setItem('repair_draft_order', JSON.stringify(draft)); } catch (e) {}
        var m = 'محتاج تسجّل دخول الأول عشان نبعت الطلب. هحفظ اللي كتبته وترجعله بعد التسجيل.';
        addText(m);
        pushMsg('assistant', m);
        setTimeout(function () {
          location.href = 'signup.html?next=' + encodeURIComponent('order.html?service=' + encodeURIComponent(draft.service));
        }, 1400);
        return;
      }

      var u = sess.user;
      var md = u.user_metadata || {};
      draft.uid = u.id;
      if (md.full_name) draft.name = String(md.full_name).slice(0, 80);
      if (md.phone) draft.phone = String(md.phone).replace(/\D/g, '').slice(-11);
      if (md.governorate) draft.gov = String(md.governorate);
      if (md.city) draft.city = String(md.city);
      if (md.address) draft.addr = String(md.address);

      try { localStorage.setItem('repair_draft_order', JSON.stringify(draft)); } catch (e) {
        /* لو الصورة كبيرة على التخزين، نشيلها ونكمل */
        try { delete draft.image; localStorage.setItem('repair_draft_order', JSON.stringify(draft)); } catch (e2) {}
      }

      var m2 = 'جهّزت الطلب. هفتحلك صفحة الطلب بكل اللي عرفته — راجع التفاصيل وابعت.';
      addText(m2);
      pushMsg('assistant', m2);
      setTimeout(function () {
        location.href = 'order.html?service=' + encodeURIComponent(draft.service);
      }, 900);
    });
  }

  /* ------------------------------------------------------------------ */
  /*  الإرسال                                                           */
  /* ------------------------------------------------------------------ */
  function demoReply(text) {
    if (/pdf|واجب|كود|ترجم|برمجة|تدخين/i.test(text)) {
      return { refused: true, message: 'أنا مساعد REPAIR — بساعد في مشاكل البيت والصيانة، فمش هقدر أساعدك في ده.' };
    }
    return {
      refused: false,
      diagnosis: 'خرطوم الصرف أو فلتر الطلمبة مسدود، وده أشهر سبب.',
      service: 'غسالة',
      steps: ['افصل الكهربا والميه، وفك فلتر الطلمبة اللي تحت قدام ونضّفه.', 'بص على خرطوم الصرف لو مطبّق أو مسدود.'],
      urgency: 'عادي',
      price_hint: 'بيتحدد بعد الفحص (تقديري)',
      device_type: 'غسالة',
      model: '',
      problem: 'الغسالة مش بتصرف الميه بعد الغسيل، والميه بتفضل واقفة في الحلة.',
      ready_order: true,
      next: 'اطلب فني من الموقع.'
    };
  }

  /* الصوت: استماع عربي مصري + قراءة الرد — من المتصفح نفسه، مفيش سيرفر ولا تكلفة */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  function initVoice() {
    if (!SR || !V.mic) return;
    V.mic.style.display = '';
    var rec = null, listening = false, said = '';
    V.mic.addEventListener('click', function () {
      if (listening) { try { rec.stop(); } catch (e) {} return; }
      try {
        rec = new SR();
        rec.lang = 'ar-EG';
        rec.interimResults = true;
        rec.continuous = false;
        said = '';
        listening = true;
        V.mic.classList.add('on');
        V.mic.style.color = '#C2410C';
        rec.onresult = function (ev) {
          var t = '';
          for (var i = ev.resultIndex; i < ev.results.length; i++) t += ev.results[i][0].transcript;
          said = t;
        };
        rec.onerror = function () { listening = false; V.mic.classList.remove('on'); V.mic.style.color = ''; };
        rec.onend = function () {
          listening = false;
          V.mic.classList.remove('on');
          V.mic.style.color = '';
          var t = String(said || '').replace(/\s+/g, ' ').trim();
          if (!t || busy) return;
          V.input.value = t;
          send();
        };
        rec.start();
      } catch (e) {
        listening = false;
        V.mic.style.display = 'none';
      }
    });
  }

  /* اقتراحات من الكلام نفسه — ٠ لـ٣، ولو مفيش حاجة تستاهل مفيش أزرار */
  function chipsFrom(ans) {
    var out = [];
    var dx = String((ans && ans.diagnosis) || '');
    var rep = String((ans && ans.reply) || '');
    var steps = Array.isArray(ans && ans.steps) ? ans.steps.filter(Boolean) : [];
    if (!dx && !rep && !steps.length) return [];
    if (ans && ans.ready_order) return [];
    if (dx || steps.length) {
      out.push('أجيب فني؟');
      if (ans.service) out.push('السعر كام؟');
      out.push('أجرّب إيه الأول؟');
    } else if (/فين|مكان|ازاي|إزاي/.test(rep)) {
      out.push('وريني صورة توضيحية');
      out.push('أجيب فني؟');
    }
    return out.slice(0, 3);
  }

  function firstName() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('sb-') === 0 && k.indexOf('-auth-token') !== -1) {
          var v = JSON.parse(localStorage.getItem(k));
          var u = (v && v.user) || (v && v.currentSession && v.currentSession.user) || {};
          var md = u.user_metadata || {};
          var n = String(md.full_name || md.name || md.display_name || '').trim();
          if (n) return n.split(/\s+/)[0].slice(0, 24);
        }
      }
    } catch (e) {}
    return '';
  }

  (function keepSessionAlive() {
    function soon() {
      try {
        var c = window.sb;
        if (!c || !c.auth || !c.auth.getSession) return;
        c.auth.getSession().then(function (r) {
          var sess = r && r.data && r.data.session;
          if (!sess) return;
          var left = (sess.expires_at ? sess.expires_at * 1000 : 0) - Date.now();
          if (left < 10 * 60 * 1000 && c.auth.refreshSession) c.auth.refreshSession().catch(function () {});
        }).catch(function () {});
      } catch (e) {}
    }
    soon();
    setInterval(soon, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(); });
    window.addEventListener('online', soon);
  })();

  var authLock = false;

  function freshToken() {
    return new Promise(function (resolve) {
      try {
        var c = window.sb;
        if (!c || !c.auth || !c.auth.getSession) { resolve(token || null); return; }
        c.auth.getSession().then(function (r) {
          var sess = r && r.data && r.data.session;
          if (!sess) { resolve(token || null); return; }
          var left = (sess.expires_at ? sess.expires_at * 1000 : 0) - Date.now();
          if (left > 60000) { token = sess.access_token; resolve(token); return; }
          c.auth.refreshSession().then(function (rr) {
            var s2 = rr && rr.data && rr.data.session;
            if (s2 && s2.access_token) { token = s2.access_token; authLock = false; resolve(token); }
            else resolve(token || null);
          }).catch(function () { resolve(token || null); });
        }).catch(function () { resolve(token || null); });
      } catch (e) { resolve(token || null); }
    });
  }

  function send() {
    if (busy) return;
    var text = (V.input.value || '').trim();
    if (!text && !pendingImage) { V.input.focus(); return; }

    /* الزائر: مفيش إرسال — رسالة + زرار تسجيل، والسؤال بيفضل محفوظ */
    if (!me) {
      ensureSession().then(function (u) {
        if (u) doSend(text);
        else showSignupPrompt();
      }, function () { showSignupPrompt(); });
      return;
    }
    doSend(text);
  }

  var gotAnswerThisTurn = false;

  function doSend(text) {
    gotAnswerThisTurn = false;
    var img = pendingImage;
    var shown = text || 'شوف الصورة دي';

    /* الهيستوري قبل إضافة الرسالة الجديدة — عشان ما تتبعتش مرتين */
    var hist = historyFor().filter(function (h) {
      return !(h.role === 'user' && h.text === shown);
    });

    V.input.value = '';
    V.input.style.height = '';
    addMe(shown, img ? img.preview : null);
    pushMsg('user', (img ? '[صورة] ' : '') + shown);
    lastProblem = text;
    setChips([]);
    clearImage();

    /* سؤال السعر: بنجاوب من آخر سعر قاله المساعد — فوري ومن غير موديل */
    if (!img && hist.length && isPriceQuestion(text)) {
      var pr = lastPrice();
      if (pr) {
        var line = 'التكلفة التقديرية: ' + pr + '.\nالسعر النهائي بيتحدد بعد الفحص، على حسب العطل وقطع الغيار.';
        addText(line);
        pushMsg('assistant', line, { price: pr });
        setChips(['أبعت الطلب؟']);
        setTimeout(scroll, 150);
        return;
      }
    }

    busy = true;
    V.send.disabled = true;
    var t = typing();
    var t0 = Date.now();

    function done(ans) {
      if (t && t.__t) clearInterval(t.__t);
      if (t && t.parentNode) t.parentNode.removeChild(t);
      busy = false;
      V.send.disabled = false;
      renderAnswer(ans, { image: img, ms: Date.now() - t0 });
      setTimeout(scroll, 200);
    }

    if (DEMO) {
      setTimeout(function () { done(demoReply(text)); }, 500);
      return;
    }

    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var guard = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (e) {} }, 45000);

    var ask = text || 'شوف الصورة دي وقوللي المشكلة';
    /* لو دي رسالة متابعة، بنذكّر الفنكشن بالجهاز/الخدمة اللي اتكلمنا عنها */
    if (hist.length) {
      var ctx = lastCtx();
      if (ctx) ask = ask + ' — (السياق: ' + ctx + ')';
    }
    var payload = { mode: 'assistant', a: ask, history: hist };
    if (img) payload.image = { mime: img.mime, data: img.data };

    fetch(FN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON,
        'Authorization': 'Bearer ' + (token || ANON)
      },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) { return { ok: r.ok, status: r.status, d: d }; });
    }).then(function (r) {
      clearTimeout(guard);
      if (!r.ok || !r.d || r.d.ok === false) {
        var code = (r.d && r.d.code) || '';
        if (code === 'auth_required' || r.status === 401) {
          busy = false; V.send.disabled = false;
          if (t && t.parentNode) t.parentNode.removeChild(t);
          if (!me) { showSignupPrompt(); return; }
          if (authLock) { return; }              /* مرة واحدة بس، مش كل رسالة */
          authLock = true;
          var c2 = window.sb;
          if (c2 && c2.auth && c2.auth.refreshSession) {
            c2.auth.refreshSession().then(function (rr) {
              var s2 = rr && rr.data && rr.data.session;
              if (s2 && s2.access_token) {
                token = s2.access_token;
                authLock = false;
                doSend(text);                     /* نفس الرسالة تتبعت تاني */
                return;
              }
              done({ refused: true, message: 'خلصت جلستك. سجّل دخول تاني من [تسجيل الدخول](login.html) وأنا هكمّل معاك على طول.' });
            }).catch(function () {
              done({ refused: true, message: 'خلصت جلستك. سجّل دخول تاني من [تسجيل الدخول](login.html) وأنا هكمّل معاك على طول.' });
            });
            return;
          }
          done({ refused: true, message: 'خلصت جلستك. سجّل دخول تاني من [تسجيل الدخول](login.html) وأنا هكمّل معاك على طول.' });
          return;
        }
        if (code === 'bad_image') {
          done({ refused: true, message: (r.d && r.d.message) || 'الصورة كبيرة أوي. صغّرها وجرّب تاني.' });
        } else if (code === 'limit' || r.status === 429) {
          done({ refused: true, message: 'وصلت لحد الأسئلة النهاردة. بيرجع يتصفّر بعد نص الليل، وتقدر تطلب فني عادي من الموقع.' });
        } else if (code === 'off' || r.status === 403) {
          done({ refused: true, message: 'المساعد متوقف مؤقتًا. تقدر تتصفح الخدمات وتطلب فني عادي من الموقع.' });
        } else {
          done({ refused: true, message: 'المساعد مش قادر يرد دلوقتي. جرّب تاني بعد شوية.' });
        }
        return;
      }
      if (typeof r.d.remaining === 'number' || r.d.unlimited) setQuota(r.d.remaining, !!r.d.unlimited);
      gotAnswerThisTurn = true;
      authLock = false;
      done(r.d.answer || {});
    }).catch(function (err) {
      clearTimeout(guard);
      if (err && (err.name === 'AbortError' || /abort/i.test(String(err)))) {
        done({ refused: true, message: 'المساعد خد وقت أطول من المعتاد (أكتر من 45 ثانية). جرّب تبعت تاني أو اطلب فني من الموقع.' });
        return;
      }
      if (gotAnswerThisTurn) { busy = false; if (V.send) V.send.disabled = false; return; }
      done({ refused: true, message: 'مفيش اتصال. اتأكد من النت وجرّب تاني.' });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  الفتح والإغلاق                                                    */
  /* ------------------------------------------------------------------ */
  function restoreHistory() {
    if (!V.body) return;
    V.body.innerHTML = '';
    var arr = loadStore();
    if (!arr.length) {
      addText((firstName() ? 'أهلاً يا ' + firstName() + '، ' : 'أهلاً بيك، ') + 'قوللي المشكلة اللي في البيت وأنا أقولك الخدمة المناسبة وأجهّزلك طلب فني لو حبيت.');
      setChips([]);
      greeted = true;
      return;
    }
    arr.forEach(function (m) {
      if (m.role === 'user') addMe(String(m.text || '').replace(/^\[صورة\]\s*/, 'صورة: '));
      else addText(m.text || '');
    });
    greeted = true;
    requestAnimationFrame(scroll);
  }

  function open() {
    if (fullEl) return;
    restoreHistory();
    restorePending();
    panel.classList.add('on');
    document.documentElement.classList.add('ai-open');
    refreshQuota();
    setTimeout(function () { try { V.input.focus(); } catch (e) {} }, 60);
  }

  function close() {
    panel.classList.remove('on');
    document.documentElement.classList.remove('ai-open');
  }

  /* محادثة كاملة (صفحة الرسائل) */
  function openChat() {
    if (fullEl) return;
    if (!me) {
      ensureSession().then(function (u) {
        if (u) openChat();
        else location.href = 'signup.html?next=' + encodeURIComponent('messages.html');
      }, function () { location.href = 'signup.html?next=' + encodeURIComponent('messages.html'); });
      return;
    }
    css();
    close();
    fullEl = document.createElement('div');
    fullEl.id = 'aiFull';
    fullEl.innerHTML = markup('رجوع');
    document.body.appendChild(fullEl);
    document.documentElement.classList.add('ai-full-open');
    var bubbleV = V;
    V = wire(fullEl, closeChat);
    restoreHistory();
    restorePending();
    refreshQuota();
    setTimeout(function () { try { V.input.focus(); } catch (e) {} }, 60);
    fullEl.__bubble = bubbleV;
  }

  function closeChat() {
    if (!fullEl) return;
    var bubbleV = fullEl.__bubble;
    fullEl.parentNode.removeChild(fullEl);
    fullEl = null;
    document.documentElement.classList.remove('ai-full-open');
    V = bubbleV || V;
  }

  window.repairAsk = function (text) {
    try {
      open();
      if (text) { V.input.value = text; }
      setTimeout(function () { try { V.input.focus(); } catch (e) {} }, 80);
    } catch (e) {}
  };

  window.RepairAssistant = {
    open: open,
    close: close,
    openChat: openChat,
    closeChat: closeChat,
    ask: window.repairAsk,
    clear: function () { try { localStorage.removeItem(storeKey()); } catch (e) {} restoreHistory(); }
  };

  /* ------------------------------------------------------------------ */
  /*  التشغيل                                                           */
  /* ------------------------------------------------------------------ */
  function boot() {
    try {
      build();
      loadStore();          // بتنضّف الأقدم من 24 ساعة
      if (typeof supabaseClient !== 'undefined' && supabaseClient && supabaseClient.auth) {
        ensureSession();
        supabaseClient.from('site_content').select('value').eq('key', 'ai_compare_on').limit(1).then(function (r) {
          if (!r.error && r.data && r.data.length && String(r.data[0].value) === '0') {
            offFlag = true;
            fab.title = 'المساعد متوقف مؤقتًا';
          }
        }, function () {});
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
