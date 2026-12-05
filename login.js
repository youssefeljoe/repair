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

// إنشاء حساب جديد
signupBtn.addEventListener('click', async () => {
  if (!emailInput.value.trim() || !passwordInput.value) {
    authMessage.textContent = 'اكتب البريد الإلكتروني وكلمة المرور الأول.';
    authMessage.style.color = 'red';
    return;
  }

  authMessage.textContent = 'جاري إنشاء الحساب...';
  authMessage.style.color = 'black';

  const { data, error } = await supabaseClient.auth.signUp({
    email: emailInput.value.trim(),
    password: passwordInput.value
  });

  if (error) {
    authMessage.textContent = 'حصل خطأ: ' + error.message;
    authMessage.style.color = 'red';
  } else {
    authMessage.textContent = 'تم إنشاء الحساب بنجاح! لو مطلوب تأكيد الإيميل راجع بريدك.';
    authMessage.style.color = 'green';
  }
});