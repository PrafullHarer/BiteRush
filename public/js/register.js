/**
 * register.js - Controller for register.html
 * Handles new account creation, validation, password strength & match checks, and JWT storage.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    verifySession(token);
  }

  document.querySelectorAll('#registerName, #registerEmail, #registerPhone, #registerPassword, #registerConfirmPassword').forEach(input => {
    input.addEventListener('input', () => {
      input.closest('.input-wrapper')?.classList.remove('has-error');
      hideAlert();
    });
  });
});

/**
 * Handle Register Form Submit
 */
async function handleRegister(event) {
  event.preventDefault();
  hideAlert();

  const fullname = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim();
  const phone = document.getElementById('registerPhone').value.trim();
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;
  const agreeTerms = document.getElementById('agreeTerms').checked;
  const submitBtn = document.getElementById('registerSubmitBtn');

  if (fullname.length < 2) {
    showAlert('error', 'Full Name must be at least 2 characters long.');
    document.getElementById('registerName').closest('.input-wrapper').classList.add('has-error');
    return;
  }

  if (!EMAIL_REGEX.test(email)) {
    showAlert('error', 'Please enter a valid email address.');
    document.getElementById('registerEmail').closest('.input-wrapper').classList.add('has-error');
    return;
  }

  if (password.length < 6) {
    showAlert('error', 'Password must be at least 6 characters long.');
    document.getElementById('registerPassword').closest('.input-wrapper').classList.add('has-error');
    return;
  }

  if (password !== confirmPassword) {
    showAlert('error', 'Passwords do not match. Please re-enter.');
    document.getElementById('registerConfirmPassword').closest('.input-wrapper').classList.add('has-error');
    return;
  }

  if (!agreeTerms) {
    showAlert('error', 'Please agree to the Terms & Privacy Policy to proceed.');
    return;
  }

  setButtonLoading(submitBtn, true);

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullname, email, phone, password, confirmPassword })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed.');
    }

    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('auth_user', JSON.stringify(data.user));

    showAlert('success', 'Account created successfully! Redirecting to dashboard...');
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 600);
  } catch (error) {
    showAlert('error', error.message || 'Registration failed. Please check your details.');
    triggerCardShake();
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

function triggerCardShake() {
  const authCard = document.getElementById('authCard');
  if (!authCard) return;
  authCard.classList.remove('shake-anim');
  void authCard.offsetWidth;
  authCard.classList.add('shake-anim');
}

function checkPasswordStrength(password) {
  const bar = document.getElementById('strengthBar');
  const text = document.getElementById('strengthText');
  if (!bar || !text) return;

  if (!password) {
    bar.style.width = '0%';
    text.textContent = 'Password must be at least 6 characters';
    text.style.color = 'var(--text-muted)';
    return;
  }

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    bar.style.width = '25%';
    bar.style.backgroundColor = '#ef4444';
    text.textContent = 'Weak password (add numbers & uppercase)';
    text.style.color = '#f87171';
  } else if (score <= 3) {
    bar.style.width = '60%';
    bar.style.backgroundColor = '#f59e0b';
    text.textContent = 'Moderate password strength';
    text.style.color = '#fbbf24';
  } else {
    bar.style.width = '100%';
    bar.style.backgroundColor = '#22c55e';
    text.textContent = 'Strong & secure password!';
    text.style.color = '#4ade80';
  }
}

function checkPasswordMatch() {
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;
  const hint = document.getElementById('matchHint');
  if (!hint) return;

  if (!confirmPassword) {
    hint.textContent = '';
    hint.className = 'match-hint';
    return;
  }

  if (password === confirmPassword) {
    hint.textContent = 'Passwords match';
    hint.className = 'match-hint valid';
  } else {
    hint.textContent = 'Passwords do not match';
    hint.className = 'match-hint invalid';
  }
}

function togglePasswordVisibility(inputId, btnElement) {
  const input = document.getElementById(inputId);
  if (!input) return;

  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';

  btnElement.innerHTML = isPassword
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
        <line x1="1" y1="1" x2="23" y2="23"></line>
       </svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
        <circle cx="12" cy="12" r="3"></circle>
       </svg>`;
}

async function verifySession(token) {
  try {
    const response = await fetch('/api/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      window.location.href = 'dashboard.html';
    } else if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
  } catch (e) {}
}

function showAlert(type, message) {
  const alertBox = document.getElementById('alertBox');
  const alertMessage = document.getElementById('alertMessage');
  const alertIcon = document.getElementById('alertIcon');
  if (!alertBox || !alertMessage || !alertIcon) return;

  alertBox.className = `alert-box ${type}`;
  alertMessage.textContent = message;
  alertIcon.innerHTML = type === 'success'
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

  alertBox.classList.remove('hidden');
}

function hideAlert() {
  const alertBox = document.getElementById('alertBox');
  if (alertBox) alertBox.classList.add('hidden');
}

function setButtonLoading(btn, isLoading) {
  if (!btn) return;
  const textSpan = btn.querySelector('.btn-text');
  const loaderSpan = btn.querySelector('.btn-loader');

  if (isLoading) {
    btn.disabled = true;
    if (textSpan) textSpan.classList.add('hidden');
    if (loaderSpan) loaderSpan.classList.remove('hidden');
  } else {
    btn.disabled = false;
    if (textSpan) textSpan.classList.remove('hidden');
    if (loaderSpan) loaderSpan.classList.add('hidden');
  }
}
