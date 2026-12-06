const authForm = document.getElementById('authForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const signupBtn = document.getElementById('signupBtn');
const authMessage = document.getElementById('authMessage');

// تسجيل الدخول
authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authMessage.textContent = 'جاري تسجيل الدخول...';
  authMessage.style.color = 'black';

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: emailInput.value.trim(),
    password: passwordInput.value
  });

  if (error) {
    authMessage.textContent = 'خطأ في الدخول: ' + error.message;
    authMessage.style.color = 'red';
  } else {
    authMessage.textContent = 'تم تسجيل الدخول بنجاح!';
    authMessage.style.color = 'green';
    window.location.href = 'index.html';
  }
});

// إنشاء حساب جديد: يوديه على صفحة التسجيل المناسبة حسب نوع الحساب
signupBtn.addEventListener('click', function (e) {
  e.preventDefault();
  var roleEl = document.getElementById('userRole');
  var role = roleEl ? roleEl.value : 'customer';
  window.location.href = (role === 'technician') ? 'tech-account.html' : 'signup.html';
});