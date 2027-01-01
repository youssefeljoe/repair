/* ==========================================================================
   REPAIR — فقاعة مساعد REPAIR (تظهر في كل صفحات الموقع)
   بتحمّلها topbar.js أوتوماتيك. بتكلم نفس الفنكشن compare بوضع mode = assistant.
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
  var busy = false;
  var opened = false;
  var greeted = false;
  var offFlag = false;
  var lastProblem = '';
  var brandMode = false;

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
    '@media (min-width:861px){#aiFab{bottom:26px;inset-inline-end:24px}}',

    '#aiPanel{position:fixed;inset-inline:10px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9360;',
    'max-width:430px;margin-inline:auto;height:min(72vh,560px);display:none;flex-direction:column;overflow:hidden;',
    'background:#fff;border:1px solid #E9E1FB;border-radius:20px;box-shadow:0 24px 60px rgba(40,16,90,.28);font-family:inherit}',
    '#aiPanel.on{display:flex}',
    '@media (min-width:861px){#aiPanel{inset-inline:auto;inset-inline-end:24px;margin-inline:0;width:392px;bottom:96px}}',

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
    '.ai-dx{font-size:10.5px;font-weight:800;color:#8A83A3;margin-bottom:3px}',
    '.ai-steps{margin:7px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px}',
    '.ai-steps li{position:relative;padding-inline-start:16px;font-size:12.5px;line-height:1.7;color:#3B2B5C}',
    '.ai-steps li:before{content:"•";position:absolute;inset-inline-start:2px;color:#7C5BFB;font-weight:900}',
    '.ai-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}',
    '.ai-tag{font-size:10.5px;font-weight:800;border-radius:999px;padding:2px 9px;background:#F3EDFF;color:#4A2A86;border:1px solid #E4D8FB}',
    '.ai-tag.warn{background:#FFF3E2;color:#8A4B00;border-color:#F7DFB8}',
    '.ai-cta{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}',
    '.ai-cta a{background:#3F1676;color:#fff;text-decoration:none;border-radius:10px;padding:8px 13px;font-size:12px;font-weight:800}',
    '.ai-cta a.ghost{background:#F3EDFF;color:#3F1676;border:1px solid #E4D8FB}',
    '.ai-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px;background:#FBF9FF;flex:0 0 auto}',
    '.ai-chip{border:1px solid #E4D8FB;background:#fff;color:#4A2A86;border-radius:999px;padding:6px 11px;font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer}',
    '.ai-chip:hover{background:#F3EDFF}',
    '.ai-foot{flex:0 0 auto;border-top:1px solid #F1EBFC;background:#fff;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}',
    '.ai-inrow{display:flex;gap:7px;align-items:flex-end}',
    '.ai-in{flex:1;min-width:0;border:1.5px solid #E4DBF7;border-radius:12px;padding:10px 12px;font-family:inherit;font-size:13px;color:#241D36;background:#FBF9FF;resize:none;max-height:88px;line-height:1.6}',
    '.ai-in:focus{outline:none;border-color:#3F1676;background:#fff}',
    '.ai-send{flex:0 0 auto;width:40px;height:40px;border-radius:12px;border:none;background:#3F1676;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}',
    '.ai-send:disabled{opacity:.5;cursor:default}',
    '.ai-send svg{width:18px;height:18px}',
    '.ai-note{font-size:10px;color:#9A93AE;margin-top:4px;text-align:center;line-height:1.6}',
    '.ai-quota{font-size:10.5px;font-weight:800;color:#4A2A86;text-align:center;margin-top:6px;min-height:14px}',
    '.ai-typing{display:flex;gap:4px;align-items:center;padding:11px 13px}',
    '.ai-typing i{width:6px;height:6px;border-radius:50%;background:#B7A6DE;display:block;animation:aiblink 1.1s infinite}',
    '.ai-typing i:nth-child(2){animation-delay:.15s}.ai-typing i:nth-child(3){animation-delay:.3s}',
    '.ai-typing .ai-sec{font-size:10.5px;color:#8A83A3;font-weight:700;margin-inline-start:6px}',
    '@keyframes aiblink{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}'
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
  var fab, panel, bodyEl, inputEl, sendBtn, chipsEl, quotaEl;

  var SPARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 4.6L18 9l-4.4 1.4L12 15l-1.6-4.6L6 9l4.4-1.4z"></path><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"></path></svg>';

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
    panel.innerHTML =
      '<div class="ai-head">' +
        '<div class="ai-av">' + SPARK + '</div>' +
        '<div><b>مساعد REPAIR</b><small>اسألني عن أي مشكلة في البيت</small></div>' +
        '<button type="button" class="ai-x" aria-label="إغلاق">×</button>' +
      '</div>' +
      '<div class="ai-body"></div>' +
      '<div class="ai-chips"></div>' +
      '<div class="ai-foot">' +
        '<div class="ai-inrow">' +
          '<textarea class="ai-in" rows="1" placeholder="اكتب مشكلتك… مثال: عندي تسريب مياه في الحمام" maxlength="300"></textarea>' +
          '<button type="button" class="ai-send" aria-label="إرسال">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>' +
          '</button>' +
        '</div>' +
        '<div class="ai-quota" id="aiQuota"></div>' +
        '<div class="ai-note">المساعد بيرد على مشاكل البيت والصيانة بس</div>' +
      '</div>';
    document.body.appendChild(panel);

    bodyEl = panel.querySelector('.ai-body');
    chipsEl = panel.querySelector('.ai-chips');
    inputEl = panel.querySelector('.ai-in');
    sendBtn = panel.querySelector('.ai-send');
    quotaEl = panel.querySelector('#aiQuota');

    panel.querySelector('.ai-x').addEventListener('click', close);
    sendBtn.addEventListener('click', send);
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    inputEl.addEventListener('input', function () {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 88) + 'px';
    });
  }

  /* ------------------------------------------------------------------ */
  /*  الرسائل                                                           */
  /* ------------------------------------------------------------------ */
  function setQuota(n) {
    if (!quotaEl) return;
    if (typeof n !== 'number' || n < 0) { quotaEl.textContent = ''; return; }
    quotaEl.textContent = n === 1 ? 'فاضل لك سؤال واحد النهاردة' : 'فاضل لك ' + n + ' سؤال النهاردة';
  }

  function refreshQuota() {
    if (DEMO) { setQuota(12); return; }
    if (!FN) return;
    fetch(FN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': ANON, 'Authorization': 'Bearer ' + (token || ANON) },
      body: JSON.stringify({ mode: 'quota' })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) setQuota(d.remaining);
    }).catch(function () {});
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function addMe(text) {
    var row = el('div', 'ai-row me');
    row.appendChild(el('div', 'ai-msg', text));
    bodyEl.appendChild(row);
    scroll();
  }

  function addBot(node) {
    var row = el('div', 'ai-row');
    row.appendChild(node);
    bodyEl.appendChild(row);
    scroll();
    return node;
  }

  function addText(text) {
    return addBot(el('div', 'ai-msg', text));
  }

  function scroll() {
    try { bodyEl.scrollTop = bodyEl.scrollHeight; } catch (e) {}
  }

  function typing() {
    var box = el('div', 'ai-msg ai-typing');
    box.innerHTML = '<i></i><i></i><i></i><span class="ai-sec"></span>';
    var sec = box.querySelector('.ai-sec');
    var t0 = Date.now();
    box.__t = setInterval(function () {
      var n = Math.round((Date.now() - t0) / 1000);
      if (n >= 3) sec.textContent = 'بيفكر… ' + n + ' ثانية';
    }, 1000);
    return addBot(box);
  }

  function setChips(items, isBrand) {
    chipsEl.innerHTML = '';
    brandMode = !!isBrand;
    if (!items || !items.length) { chipsEl.style.display = 'none'; return; }
    chipsEl.style.display = 'flex';
    items.forEach(function (t) {
      var b = el('button', 'ai-chip', t);
      b.type = 'button';
      b.addEventListener('click', function () {
        inputEl.value = brandMode && lastProblem ? (lastProblem + ' — الماركة: ' + t) : t;
        send();
      });
      chipsEl.appendChild(b);
    });
  }

  /* ------------------------------------------------------------------ */
  /*  عرض رد المساعد                                                    */
  /* ------------------------------------------------------------------ */
  function renderAnswer(ans) {
    if (!ans || ans.refused) {
      addText((ans && ans.message) || 'أنا مساعد REPAIR — بساعد في مشاكل البيت والصيانة، فمش هقدر أساعدك في ده.');
      setChips(['عندي تسريب مياه', 'التكييف مش بيبرد', 'الغسالة بتعمل صوت']);
      return;
    }

    /* سؤال ماركة: سؤال واحد + شيبس أشهر الماركات */
    if (ans.ask_brand && Array.isArray(ans.brands) && ans.brands.length) {
      addText(ans.message || 'الماركة إيه؟ عشان أقدر أساعدك بشكل أدق.');
      setChips(ans.brands.slice(0, 4), true);
      requestAnimationFrame(scroll);
      return;
    }

    var box = el('div', 'ai-msg');

    if (ans.diagnosis) {
      box.appendChild(el('div', 'ai-dx', 'السبب الأغلب'));
      box.appendChild(el('div', null, ans.diagnosis));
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

    if (ans.service) {
      var cta = el('div', 'ai-cta');
      var a1 = el('a', null, 'اسأل REPAIR');
      a1.href = 'compare.html?q=' + encodeURIComponent('عندي مشكلة في ' + ans.service);
      cta.appendChild(a1);
      box.appendChild(cta);
    }

    addBot(box);
    setChips(ans.service ? ['فني قريب مني', 'السعر كام تقريبًا؟'] : []);
    requestAnimationFrame(scroll);
    setTimeout(scroll, 140);
  }

  /* ------------------------------------------------------------------ */
  /*  الإرسال                                                           */
  /* ------------------------------------------------------------------ */
  function demoReply(text) {
    if (/pdf|واجب|كود|ترجم|برمجة/i.test(text)) {
      return { refused: true, message: 'أنا مساعد REPAIR — بساعد في مشاكل البيت والصيانة، فمش هقدر أساعدك في ده.' };
    }
    var device = /غسالة|تلاجة|بوتاجاز|تكييف|مكيف|سخان|ديب فريزر/i.test(text);
    var brand = /توشيبا|سامسونج|إل جي|فريش|يونيفرسال|بيكو|وايت ويل|زانوسي|شارب|هيتاشي/i.test(text);
    if (device && !brand && !/تسريب|مياه|سباكة|كهربا|نور|سلك/i.test(text)) {
      return {
        refused: false,
        ask_brand: true,
        message: 'الماركة إيه؟ عشان أقدر أقولك السبب الأغلب والخدمة المناسبة.',
        brands: ['توشيبا', 'سامسونج', 'إل جي', 'فريش']
      };
    }
    if (/غسالة/i.test(text) && brand) {
      return {
        refused: false,
        diagnosis: 'صوت الغسالة غالبًا من الرومان بلي أو من حاجة في الحلة، وده بيتأكد بالسمع وهي فاضية.',
        service: 'غسالة',
        steps: ['شغّلها فاضية على دورة قصيرة واسمع الصوت جاي من فين', 'اتأكد إنها متوازية على الأرض ومش ميلة', 'لو الصوت من ورا يبقى الرومان بلي'],
        urgency: 'عادي',
        price_hint: 'من 300 لـ 700 جنيه (تقديري)'
      };
    }
    if (/تكييف|مكيف/i.test(text)) {
      return {
        refused: false,
        diagnosis: 'غالبًا الفلتر مسدود أو الشحن ناقص، وده أشهر سبب إن التكييف بيبرد أقل من الأول.',
        service: 'تكييف',
        steps: ['نضّف الفلتر بمية فاترة وسيبه ينشف', 'اسمع صوت الكباس: لو بيفصل بسرعة محتاج فحص', 'قيس الهوا الخارج: لو مش ساقع يبقى محتاج شحن'],
        urgency: 'عادي',
        price_hint: 'من 200 لـ 450 جنيه (تقديري)'
      };
    }
    return {
      refused: false,
      diagnosis: 'تسريب في الحمام غالبًا من وصلة الصرف أو الكاوتش، ونادرًا من مواسير التغذية.',
      service: 'سباكة',
      steps: ['اقفل محبس المياه الرئيسي الأول', 'نشف المكان وشوف التسريب بيظهر من فين', 'متستخدمش سيلر مؤقت على مواسير مضغوطة'],
      urgency: 'مستعجل',
      price_hint: 'من 150 لـ 400 جنيه (تقديري)'
    };
  }

  function send() {
    if (busy) return;
    var text = (inputEl.value || '').trim();
    if (!text) { inputEl.focus(); return; }

    inputEl.value = '';
    inputEl.style.height = 'auto';
    addMe(text);
    lastProblem = text;
    setChips([]);

    busy = true;
    sendBtn.disabled = true;
    var t = typing();

    function done(ans) {
      if (t && t.__t) clearInterval(t.__t);
      if (t && t.parentNode) t.parentNode.removeChild(t);
      busy = false;
      sendBtn.disabled = false;
      renderAnswer(ans);
      setTimeout(scroll, 200);
    }

    if (DEMO) {
      setTimeout(function () { done(demoReply(text)); }, 500);
      return;
    }

    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var guard = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (e) {} }, 45000);

    fetch(FN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON,
        'Authorization': 'Bearer ' + (token || ANON)
      },
      body: JSON.stringify({ mode: 'assistant', a: text }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) { return { ok: r.ok, status: r.status, d: d }; });
    }).then(function (r) {
      clearTimeout(guard);
      if (!r.ok || !r.d || r.d.ok === false) {
        var code = (r.d && r.d.code) || '';
        if (code === 'limit' || r.status === 429) {
          done({ refused: true, message: 'خدت كل رسايلك النهاردة. الحد بيرجع يتصفّر بعد نص الليل، وتقدر تطلب فني عادي من الموقع.' });
        } else if (code === 'off' || r.status === 403) {
          done({ refused: true, message: 'المساعد متوقف مؤقتًا. تقدر تتصفح الخدمات وتطلب فني عادي من الموقع.' });
        } else {
          done({ refused: true, message: 'المساعد مش قادر يرد دلوقتي. جرّب تاني بعد شوية.' });
        }
        return;
      }
      if (typeof r.d.remaining === 'number') setQuota(r.d.remaining);
      done(r.d.answer || {});
    }).catch(function (err) {
      clearTimeout(guard);
      if (err && (err.name === 'AbortError' || /abort/i.test(String(err)))) {
        done({ refused: true, message: 'المساعد خد وقت أطول من المعتاد (أكتر من 45 ثانية). جرّب تبعت تاني أو اطلب فني من الموقع.' });
        return;
      }
      done({ refused: true, message: 'مفيش اتصال. اتأكد من النت وجرّب تاني.' });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  الفتح والإغلاق                                                    */
  /* ------------------------------------------------------------------ */
  function greet() {
    if (greeted) return;
    greeted = true;
    addText('أهلاً بيك، قوللي المشكلة اللي في البيت وأنا أقولك الخدمة المناسبة وأرشّحلك فني.');
    setChips(['عندي تسريب مياه في الحمام', 'التكييف مش بيبرد', 'الغسالة بتعمل صوت']);
  }

  window.repairAsk = function (text) {
    try {
      open();
      if (text) { inputEl.value = text; }
      setTimeout(function () { try { inputEl.focus(); } catch (e) {} }, 80);
    } catch (e) {}
  };

  function open() {
    panel.classList.add('on');
    document.documentElement.classList.add('ai-open');
    opened = true;
    if (!greeted) greet();
    refreshQuota();
    setTimeout(function () { try { inputEl.focus(); } catch (e) {} }, 60);
  }

  function close() {
    panel.classList.remove('on');
    document.documentElement.classList.remove('ai-open');
    opened = false;
  }

  /* ------------------------------------------------------------------ */
  /*  التشغيل                                                           */
  /* ------------------------------------------------------------------ */
  function boot() {
    try {
      build();
      if (typeof supabaseClient !== 'undefined' && supabaseClient && supabaseClient.auth) {
        supabaseClient.auth.getSession().then(function (s) {
          token = s && s.data && s.data.session ? s.data.session.access_token : null;
        }, function () {});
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
