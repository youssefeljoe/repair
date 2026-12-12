const authForm = document.getElementById('authForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const authMessage = document.getElementById('authMessage');

var ADMIN_EMAILS = ['yh1608171@gmail.com'];

// نوع الحساب بقى بيتحدد وقت الإنشاء بس، مش وقت الدخول.
// هنا بنعرف نوع الحساب من الحساب نفسه.
async function detectRole(user) {
  var meta = (user && user.user_metadata) || {};
  var role = (meta.role || '').toLowerCase();
  if (role === 'technician' || role === 'customer') return role;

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
  if (typeof supabaseClient === 'undefined') {
    authMessage.textContent = 'مكتبة سوبابيز مش محمّلة — اضغط Ctrl+F5 وجرّب تاني';
    authMessage.style.color = 'red';
    return;
  }
  try {
  authMessage.textContent = 'جاري تسجيل الدخول...';
  authMessage.style.color = 'black';

  var res = await supabaseClient.auth.signInWithPassword({
    email: emailInput.value.trim(),
    password: passwordInput.value
  });

  if (res.error) {
    authMessage.textContent = 'خطأ في الدخول: ' + res.error.message;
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
      var admRes = await supabaseClient.rpc('is_admin');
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
      authMessage.textContent = (acc.data.status === 'rejected')
        ? 'الحساب ده مش متاح دلوقتي. كلمنا ونساعدك.'
        : 'حسابك لسه بيتفعّل — استنى دقيقتين وجرّب تاني، غالبًا في خلال ١٠ دقايق.';
      authMessage.style.color = 'red';
      return;
    }
  } catch (err) {}

  var role = await detectRole(user);
  window.location.href = (role === 'technician') ? 'technician.html' : 'index.html';
  } catch (err) {
    authMessage.textContent = 'خطأ: ' + ((err && (err.message || err.error_description)) || String(err));
    authMessage.style.color = 'red';
  }
});

// إنشاء حساب جديد: صفحة واحدة فيها نوع الحساب في الأول
var signupBtn = document.getElementById('signupBtn');
if (signupBtn) signupBtn.addEventListener('click', function () { window.location.href = 'signup.html'; });
