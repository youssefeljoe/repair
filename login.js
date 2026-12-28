const authForm = document.getElementById('authForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const authMessage = document.getElementById('authMessage');

/* أخطاء Supabase بتيجي بالإنجليزي («Invalid login credentials») — بنوري المستخدم عربي مفهوم */
function authErr(e) {
  var m = String((e && e.message) || '');
  var c = String((e && e.code) || '');
  if (/invalid login credentials/i.test(m) || c === 'invalid_credentials') return 'الإيميل أو الباسورد غلط.';
  if (/database error saving new user/i.test(m)) return 'مش قادرين ننشئ الحساب دلوقتي، جرّب تاني.';
  if (/email not confirmed/i.test(m)) return 'الإيميل ده لسه مش متأكد.';
  if (/rate limit|too many requests|for security purposes/i.test(m)) return 'جرّبت كتير في وقت قصير — استنى شوية وجرّب تاني.';
  return 'حصل خطأ في الدخول، جرّب تاني.';
}

var ADMIN_EMAILS = ['yh1608171@gmail.com'];

// بعد الدخول نرجع للصفحة اللي جاي منها — بس صفحات الموقع نفسها (مفيش تحويل لموقع تاني)
function nextUrl(def) {
  try {
    var n = new URLSearchParams(window.location.search).get('next');
    if (!n) return def;
    n = String(n).trim();
    if (!/^[a-z0-9][a-z0-9\-]*\.html(\?[^#]*)?(#[A-Za-z0-9_\-]*)?$/i.test(n)) return def;
    if (/^(login|signup|admin|reset)\.html/i.test(n)) return def;
    return n;
  } catch (e) { return def; }
}

// نوع الحساب بقى بيتحدد وقت الإنشاء بس، مش وقت الدخول.
// هنا بنعرف نوع الحساب من الحساب نفسه.
async function detectRole(user) {
  var meta = (user && user.user_metadata) || {};
  var role = (meta.role || '').toLowerCase();
  if (role === 'technician' || role === 'customer' || role === 'center') return role;

  // نوع الحساب من السيرفر الأول (المتصفح مبقاش بيقرا جدول المراكز/الفنيين)
  try {
    var rr = await supabaseClient.rpc('my_account_role');
    if (rr && !rr.error && (rr.data === 'center' || rr.data === 'technician' || rr.data === 'customer')) return rr.data;
  } catch (e) {}

  // حساب مركز؟ بنشوفه في جدول المراكز
  try {
    var byCenter = await supabaseClient.from('centers').select('id').eq('user_id', user.id).limit(1);
    if (!byCenter.error && byCenter.data && byCenter.data.length) return 'center';
  } catch (err) {}

  // حسابات قديمة مفيهاش نوع محفوظ: نشوفها في جدول الفنيين
  try {
    var byId = await supabaseClient.from('technicians').select('id').eq('user_id', user.id).limit(1);
    if (!byId.error && byId.data && byId.data.length) return 'technician';
  } catch (err) {}

  try {
    var mail = (user.email || '').toLowerCase();
    var byMail = await supabaseClient.from('technicians').select('id').eq('email', mail).limit(1);
    if (!byMail.error && byMail.data && byMail.data.length) return 'technician';
  } catch (err) {}

  return 'customer';
}

authForm.addEventListener('submit', async function (e) {
  e.preventDefault();
  authMessage.textContent = 'جاري تسجيل الدخول...';
  authMessage.style.color = 'black';

  var res = await supabaseClient.auth.signInWithPassword({
    email: emailInput.value.trim(),
    password: passwordInput.value
  });

  if (res.error) {
    // حساب اتمسح بعد 90 يوم خمول؟ الإيميل مش موجود خالص — رسالة واضحة
    var em = String((res.error && res.error.message) || '');
    var code = String((res.error && res.error.code) || '');
    var wrongCreds = /invalid login credentials/i.test(em) || code === 'invalid_credentials';
    var gone = false;
    if (wrongCreds) {
      try {
        var chk = await supabaseClient.rpc('account_exists', { p_email: emailInput.value.trim() });
        if (chk && !chk.error && chk.data === false) gone = true;
      } catch (err) {}
    }
    authMessage.textContent = gone ? 'الحساب ده مش موجود — اعمل حساب جديد.' : authErr(res.error);
    authMessage.style.color = 'red';
    return;
  }

  var user = res.data.user;
  var email = ((user && user.email) || '').toLowerCase();

  authMessage.textContent = 'تم تسجيل الدخول بنجاح!';
  authMessage.style.color = 'green';

  // الأدمن على لوحة التحكم — بنسأل السيرفر، مش الميتاداتا
  var isAdm = ADMIN_EMAILS.indexOf(email) !== -1;
  if (!isAdm) {
    try {
      var admRes = await supabaseClient.rpc('is_staff');
      if (admRes && !admRes.error && admRes.data === true) isAdm = true;
    } catch (err) {}
  }
  if (isAdm) {
    window.location.href = 'admin.html';
    return;
  }

  // الحساب لازم يكون موافق عليه من الإدارة
  try {
    var acc = await supabaseClient.from('accounts').select('status').eq('id', user.id).maybeSingle();
    if (acc && !acc.error && acc.data && acc.data.status && acc.data.status !== 'approved') {
      await supabaseClient.auth.signOut();
      if (acc.data.status === 'rejected') {
        authMessage.textContent = 'الحساب ده موقوف. كلم المركز اللي انت تابع له أو الإدارة.';
      } else if (acc.data.status === 'pending_center') {
        authMessage.textContent = 'حسابك مستني موافقة المركز اللي سجلت من عنده — أول ما يوافق تقدر تدخل.';
      } else {
        authMessage.textContent = 'حسابك لسه بيتفعّل — استنى دقيقتين وجرّب تاني، غالبًا في خلال ١٠ دقايق.';
      }
      authMessage.style.color = 'red';
      return;
    }
  } catch (err) {}

  var role = await detectRole(user);
  if (role === 'center') { window.location.href = 'center.html'; return; }
  // الفني بيدخل على الصفحة الرئيسية — فيها الطلبات المفتوحة اللي بتتحدّث لوحدها.
  // لوحته هو متاحة له من القائمة (لوحة الفني).
  // لو جاي من بوابة «طلباتي» بنرجّعه لنفس الطلب بعد الدخول.
  window.location.href = nextUrl('index.html');
});

// إنشاء حساب جديد: صفحة واحدة فيها نوع الحساب في الأول
var signupBtn = document.getElementById('signupBtn');
if (signupBtn) signupBtn.addEventListener('click', function () { window.location.href = 'signup.html'; });
