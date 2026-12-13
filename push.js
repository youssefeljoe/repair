/* ============================================================
   REPAIR — إشعارات البوش (اللي بتوصل في شريط التليفون)
   1) بيطلب من المستخدم يفعّل الإشعارات مرة واحدة
   2) بيحفظ اشتراكه في سوبابيز (جدول push_subscriptions)
   3) بيبعت للفنكشن push-send لما يحصل حدث (طلب جديد / رد / تغيير حالة)

   الاستخدام من أي صفحة:
     repairPush.notify(requestId, 'update')   أو  'chat'  أو  'new_order'
   ============================================================ */
(function () {
  'use strict';

  /* المفتاح العام من صفحة vapid-gen.html — ده مش سر، عادي يبقى في الكود */
  var VAPID_PUBLIC_KEY = 'BIzNHqRE5mveCYvmTo7-zAOXrnAetD2oJFAxScsW7PZI9kU1gzRU5b8_7i2Ap2H2W-DSHGRDApxU3p6w6uLZtsk';
  var FUNCTION_NAME = 'push-send-';
  var ENDPOINT_KEY = 'repair_push_endpoint';
  var BTN_ID = 'pushEnable';

  var sb = null;
  var readyCallbacks = [];
  var booted = false;

  /* ---------- أدوات ---------- */
  function byId(id) { return document.getElementById(id); }

  function urlBase64ToUint8Array(base64String) {
    var padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = window.atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function supported() {
    return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);
  }

  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) {}
    return window.navigator.standalone === true;
  }

  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function toast(title, message) {
    var old = byId('pushToast');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var box = document.createElement('div');
    box.id = 'pushToast';
    box.setAttribute('role', 'status');
    box.style.cssText = [
      'position:fixed', 'left:50%', 'bottom:22px', 'transform:translateX(-50%)',
      'z-index:2147483000', 'width:330px', 'max-width:calc(100vw - 28px)',
      'background:#fff', 'color:#3B1578', 'border:1px solid #E4DBF7',
      'border-radius:14px', 'box-shadow:0 18px 46px rgba(76,29,149,.22)',
      'padding:14px 16px', 'font-family:Arial,sans-serif', 'font-size:14px',
      'line-height:1.7', 'text-align:right', 'direction:rtl'
    ].join(';');

    var head = document.createElement('b');
    head.textContent = title;
    head.style.cssText = 'display:block;margin-bottom:6px;color:#4C1D95;font-size:15px';

    var body = document.createElement('span');
    body.textContent = message;

    box.appendChild(head);
    box.appendChild(body);
    document.body.appendChild(box);

    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 11000);
  }

  /* ---------- عميل سوبابيز ---------- */
  function pickClient() {
    try { if (typeof supabaseClient !== 'undefined' && supabaseClient) return supabaseClient; } catch (e) {}
    return window.supabaseClient || null;
  }

  function whenClient(cb) {
    var c0 = pickClient();
    if (c0) { sb = c0; cb(sb); return; }
    readyCallbacks.push(cb);
    if (booted) return;
    booted = true;

    var tries = 0;
    (function loop() {
      var c = pickClient();
      if (c) {
        sb = c;
        var list = readyCallbacks.slice();
        readyCallbacks.length = 0;
        list.forEach(function (fn) { try { fn(sb); } catch (e) {} });
        return;
      }
      if (++tries > 60) return;
      setTimeout(loop, 100);
    })();
  }

  function getSession(cb) {
    whenClient(function (client) {
      client.auth.getSession().then(function (res) {
        var s = res && res.data && res.data.session;
        cb(s || null);
      }).catch(function () { cb(null); });
    });
  }

  /* ---------- الاشتراك ---------- */
  function saveSubscription(sub, uid) {
    whenClient(function (client) {
      var json = sub.toJSON ? sub.toJSON() : sub;
      var keys = json.keys || {};
      if (!json.endpoint || !keys.p256dh || !keys.auth) return;

      client.from('push_subscriptions').upsert({
        user_id: uid,
        endpoint: json.endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        user_agent: (navigator.userAgent || '').slice(0, 180),
        updated_at: new Date().toISOString()
      }, { onConflict: 'endpoint' }).then(function (res) {
        if (res && res.error) {
          console.warn('[push] ماقدرتش أحفظ الاشتراك:', res.error.message);
        } else {
          try { localStorage.setItem(ENDPOINT_KEY, json.endpoint); } catch (e) {}
        }
      }).catch(function () {});
    });
  }

  function subscribe(uid, cb) {
    navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (existing) {
        if (existing) return existing;
        return reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
      });
    }).then(function (sub) {
      saveSubscription(sub, uid);
      if (cb) cb(null, sub);
    }).catch(function (err) {
      if (cb) cb(err);
    });
  }

  /* ---------- زرار «فعّل الإشعارات» ---------- */
  function hideButton() {
    var b = byId(BTN_ID);
    if (b) b.style.display = 'none';
  }

  function showButton() {
    if (byId(BTN_ID)) { byId(BTN_ID).style.display = 'inline-flex'; return; }
    var holder = document.querySelector('.header-actions');
    if (!holder) return;

    var b = document.createElement('button');
    b.type = 'button';
    b.id = BTN_ID;
    b.setAttribute('aria-label', 'فعّل الإشعارات');
    b.style.cssText = [
      'display:inline-flex', 'align-items:center', 'gap:6px',
      'background:#FFF8EF', 'color:#B26A16', 'border:2px solid #FBD5A8',
      'border-radius:10px', 'height:42px', 'padding:0 12px',
      'font-family:inherit', 'font-size:13px', 'font-weight:700',
      'cursor:pointer', 'white-space:nowrap', 'line-height:1'
    ].join(';');
    b.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path>' +
      '<path d="M13.7 21a2 2 0 0 1-3.4 0"></path></svg>' +
      '<span>فعّل الإشعارات</span>';

    b.addEventListener('click', onEnableClick);

    var bell = byId('bellBtn');
    if (bell && bell.parentNode === holder) holder.insertBefore(b, bell.nextSibling);
    else holder.appendChild(b);
  }

  function onEnableClick() {
    var b = byId(BTN_ID);
    if (b) b.disabled = true;

    if (isIOS() && !isStandalone()) {
      if (b) b.disabled = false;
      toast('على الآيفون الأول ثبّت التطبيق', 'دوس على زرار المشاركة في سفاري، اختار «إضافة إلى الشاشة الرئيسية»، وبعدين افتح REPAIR من الأيقونة وفعّل الإشعارات من جواه.');
      return;
    }

    if (!supported()) {
      if (b) b.disabled = false;
      toast('المتصفح ده مش بيدعم الإشعارات', 'جرّب كروم على أندرويد أو سفاري على الآيفون (iOS 16.4 وأحدث).');
      return;
    }

    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') {
        if (b) b.disabled = false;
        hideButton();
        toast('الإشعارات مقفولة', 'لو غيّرت رأيك: من إعدادات المتصفح اختار «الإشعارات» واسمح لموقع REPAIR.');
        return;
      }
      getSession(function (session) {
        if (!session) {
          if (b) b.disabled = false;
          toast('محتاج تسجل دخول الأول', 'سجّل دخول وبعدين فعّل الإشعارات عشان تعرف أول ما حد يرد عليك.');
          return;
        }
        subscribe(session.user.id, function (err) {
          if (b) b.disabled = false;
          if (err) {
            console.warn('[push] subscribe failed', err);
            toast('ماعرفتش أفعّل الإشعارات', 'جرّب تاني بعد شوية. لو المشكلة مستمرة، اتأكد إن الموقع مفتوح على https.');
            return;
          }
          hideButton();
          toast('تمام، الإشعارات اتفعّلت', 'هيوصلك إشعار على التليفون أول ما يحصل جديد على طلباتك.');
        });
      });
    }).catch(function () {
      if (b) b.disabled = false;
    });
  }

  /* ---------- إرسال حدث للسيرفر ---------- */
  function notify(requestId, kind, info) {
    whenClient(function (client) {
      try {
        client.functions.invoke(FUNCTION_NAME, {
          body: {
            request_id: requestId ? String(requestId) : null,
            kind: kind || 'update',
            device: (info && info.device) ? String(info.device) : ''
          }
        }).catch(function () {});
      } catch (e) {}
    });
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    if (!supported()) return;

    /* نسجّل الـservice worker (لو pwa.js سجّله قبل كده مش مشكلة) */
    try {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
    } catch (e) {}

    /* لو الـservice worker جدّد الاشتراك، نحفظه */
    try {
      navigator.serviceWorker.addEventListener('message', function (ev) {
        var d = ev && ev.data;
        if (!d || d.type !== 'repair-push-resubscribed' || !d.subscription) return;
        getSession(function (session) {
          if (session) saveSubscription(d.subscription, session.user.id);
        });
      });
    } catch (e) {}

    getSession(function (session) {
      if (!session) return;               /* الزائر اللي مش مسجل مالوش اشتراك */
      if (Notification.permission === 'granted') {
        subscribe(session.user.id, function () { hideButton(); });
        return;
      }
      if (Notification.permission === 'default') showButton();
      /* denied: مفيش حاجة نعملها */
    });
  }

  window.repairPush = {
    notify: notify,
    enable: onEnableClick,
    isSupported: supported
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
