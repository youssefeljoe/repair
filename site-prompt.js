/* ============================================================
   REPAIR — سؤال «واجهتك أي مشكلة في التطبيق؟»
   بيظهر للمستخدم المسجّل من وقت للتاني، وبيسجّل اللي يكتبه
   في جدول site_issues (عبر دالة site_issue_report).
   محتاج: site-prompt-sql.txt يكون اتشغّل في سوبابيز.
   ============================================================ */
(function () {
  'use strict';

  /* مش بيظهر في لوحة التحكم ولا في صفحات الدخول والتسجيل */
  var SKIP = /(^|\/)(admin\.html|login\.html|signup\.html|reset\.html|center-login\.html|center-signup\.html|card-verify\.html|tech-preview\.html)/i;
  if (SKIP.test(location.pathname)) return;
  if (window.__spStarted) return;
  window.__spStarted = 1;

  var CSS_ID = 'spCss';
  var BOX_ID = 'spBox';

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

  function css() {
    if (el(CSS_ID)) return;
    var s = document.createElement('style');
    s.id = CSS_ID;
    s.textContent = [
      '#spBox{position:fixed;inset:0;background:rgba(46,17,94,.45);display:flex;align-items:flex-end;justify-content:center;z-index:2147482000;direction:rtl;}',
      '#spBox .sp-card{position:relative;width:100%;max-width:460px;background:#fff;border-radius:20px 20px 0 0;padding:20px 20px 22px;box-shadow:0 -10px 40px rgba(46,17,94,.18);font-family:inherit;}',
      '#spBox .sp-x{position:absolute;top:12px;left:14px;right:auto;border:0;background:#F4F1FA;color:#4C1D95;width:30px;height:30px;border-radius:50%;font-size:17px;line-height:1;cursor:pointer;font-family:inherit;}',
      '#spBox .sp-ico{width:44px;height:44px;border-radius:13px;background:#F4F1FA;display:flex;align-items:center;justify-content:center;margin-bottom:12px;}',
      '#spBox .sp-ico svg{width:22px;height:22px;stroke:#3F1676;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
      '#spBox h3{margin:0 0 12px;font-size:16.5px;color:#2E115E;line-height:1.6;font-weight:800;}',
      '#spBox textarea{width:100%;box-sizing:border-box;min-height:86px;resize:vertical;border:1px solid #E4DBF7;border-radius:12px;padding:11px 13px;font-family:inherit;font-size:13.5px;color:#2B1B4D;background:#FCFBFF;line-height:1.8;}',
      '#spBox textarea::placeholder{color:#A79FBC;}',
      '#spBox .sp-btns{display:flex;gap:10px;margin-top:14px;}',
      '#spBox .sp-send{flex:1;border:0;background:#3F1676;color:#fff;border-radius:11px;padding:12px;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer;}',
      '#spBox .sp-send[disabled]{opacity:.6;cursor:default;}',
      '#spBox .sp-later{flex:0 0 auto;border:1px solid #E4DBF7;background:#fff;color:#6B6480;border-radius:11px;padding:12px 18px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer;}',
      '#spBox .sp-msg{margin-top:10px;font-size:12.5px;color:#B42318;min-height:16px;}',
      '#spBox .sp-thanks{text-align:center;padding:8px 0 4px;}',
      '#spBox .sp-thanks b{display:block;color:#2E115E;font-size:15.5px;margin-bottom:6px;}',
      '#spBox .sp-thanks span{color:#6B6480;font-size:13px;}',
      '@media (min-width:760px){#spBox{align-items:center;padding:24px;}#spBox .sp-card{border-radius:18px;max-width:430px;padding:24px;}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function close() {
    var b = el(BOX_ID);
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  function thanks() {
    var card = document.querySelector('#' + BOX_ID + ' .sp-card');
    if (!card) return;
    card.innerHTML = '<div class="sp-thanks"><b>وصلت، شكرًا 🙏</b><span>هنبص عليها ونصلحها.</span></div>';
    setTimeout(close, 2200);
  }

  function submit(box) {
    var c = sb();
    var ta = box.querySelector('textarea');
    var msg = box.querySelector('.sp-msg');
    var btn = box.querySelector('.sp-send');
    var text = (ta && ta.value ? ta.value : '').trim();

    if (!c) return;
    if (text.length < 4) {
      if (msg) msg.textContent = 'اكتب المشكلة الأول.';
      if (ta) ta.focus();
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'بيبعت…'; }
    if (msg) msg.textContent = '';

    c.rpc('site_issue_report', { p_message: text, p_page: location.pathname.replace(/^\//, '') })
      .then(function (r) {
        if (r && r.error) {
          if (btn) { btn.disabled = false; btn.textContent = 'ابعت'; }
          if (msg) msg.textContent = 'مش اتبعت: ' + r.error.message;
          return;
        }
        thanks();
      })
      .catch(function () {
        if (btn) { btn.disabled = false; btn.textContent = 'ابعت'; }
        if (msg) msg.textContent = 'مش اتبعت — جرّب تاني.';
      });
  }

  function render(text) {
    css();
    var box = document.createElement('div');
    box.id = BOX_ID;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML =
      '<div class="sp-card">' +
        '<button type="button" class="sp-x" aria-label="إغلاق">×</button>' +
        '<div class="sp-ico"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-3.4-.6L3 21l1.7-4.4A8.4 8.4 0 0 1 3.6 11.5a8.4 8.4 0 0 1 8.7-8.4 8.4 8.4 0 0 1 8.7 8.4z"></path></svg></div>' +
        '<h3>' + esc(text || 'واجهتك أي مشكلة في التطبيق؟') + '</h3>' +
        '<textarea placeholder="اكتب المشكلة هنا…" maxlength="500"></textarea>' +
        '<div class="sp-btns">' +
          '<button type="button" class="sp-send">ابعت</button>' +
          '<button type="button" class="sp-later">مش دلوقتي</button>' +
        '</div>' +
        '<div class="sp-msg"></div>' +
      '</div>';

    document.body.appendChild(box);

    box.querySelector('.sp-x').addEventListener('click', close);
    box.querySelector('.sp-later').addEventListener('click', close);
    box.querySelector('.sp-send').addEventListener('click', function () { submit(box); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
  }

  function boot(tries) {
    var c = sb();
    if (!c) {
      if (tries > 0) setTimeout(function () { boot(tries - 1); }, 500);
      return;
    }
    if (!c.auth || !c.auth.getSession) return;

    c.auth.getSession().then(function (r) {
      var s = r && r.data ? r.data.session : null;
      if (!s) return;                       /* الزوار بس — المسجّل بس هو اللي بيتسأل */
      c.rpc('site_prompt_take').then(function (res) {
        if (!res || res.error) return;
        var d = res.data || {};
        if (!d.show) return;
        setTimeout(function () { render(d.text); }, 1400);
      }).catch(function () {});
    }).catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(12); });
  } else {
    boot(12);
  }
})();
