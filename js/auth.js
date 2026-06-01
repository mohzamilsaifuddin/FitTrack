/* ============================================================
   FitTrack — Auth.js
   Login, Register, Logout, Guards
   ============================================================ */

const Auth = {
  // Check if user is logged in, redirect if not
  requireAuth() {
    const user = DB.getCurrentUser();
    if (!user) {
      window.location.href = 'index.html';
      return null;
    }
    return user;
  },

  // Redirect if already logged in
  requireGuest() {
    const user = DB.getCurrentUser();
    if (user) {
      window.location.href = 'app.html';
    }
  },

  logout() {
    DB.clearCurrentUser();
    window.location.href = 'index.html';
  },
};

// ── Login / Register Page Logic ──
function initAuthPage() {
  Auth.requireGuest();

  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const showRegister = document.getElementById('show-register');
  const showLogin    = document.getElementById('show-login');
  const loginCard    = document.getElementById('login-card');
  const registerCard = document.getElementById('register-card');

  // Toggle between forms
  showRegister?.addEventListener('click', () => {
    loginCard.style.display    = 'none';
    registerCard.style.display = 'block';
    registerCard.classList.add('animate-scale-in');
  });

  showLogin?.addEventListener('click', () => {
    registerCard.style.display = 'none';
    loginCard.style.display    = 'block';
    loginCard.classList.add('animate-scale-in');
  });

  // Login form submit
  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn      = loginForm.querySelector('button[type="submit"]');

    setButtonLoading(btn, true);

    setTimeout(() => {
      const result = DB.loginUser(email, password);
      if (result.success) {
        showToast('Selamat datang kembali, ' + result.user.name + '! 👋', 'success');
        setTimeout(() => { window.location.href = 'app.html'; }, 800);
      } else {
        showToast(result.message, 'error');
        setButtonLoading(btn, false);
        shakeElement(loginForm);
      }
    }, 600);
  });

  // Register form submit
  registerForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name     = document.getElementById('reg-name').value.trim();
    const email    = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm  = document.getElementById('reg-confirm').value;
    const btn      = registerForm.querySelector('button[type="submit"]');

    if (password !== confirm) {
      showToast('Password tidak cocok!', 'error');
      shakeElement(registerForm);
      return;
    }
    if (password.length < 6) {
      showToast('Password minimal 6 karakter.', 'error');
      return;
    }

    setButtonLoading(btn, true);

    setTimeout(() => {
      const result = DB.registerUser({ name, email, password });
      if (result.success) {
        DB.setCurrentUser(result.user);
        seedDemoData(result.user.id);
        showToast('Akun berhasil dibuat! Selamat datang 🎉', 'success');
        setTimeout(() => { window.location.href = 'app.html'; }, 800);
      } else {
        showToast(result.message, 'error');
        setButtonLoading(btn, false);
        shakeElement(registerForm);
      }
    }, 600);
  });

  // Demo login button
  document.getElementById('demo-login')?.addEventListener('click', () => {
    // Create or use demo account
    let result = DB.loginUser('demo@fittrack.id', 'demo123');
    if (!result.success) {
      result = DB.registerUser({
        name: 'Demo User',
        email: 'demo@fittrack.id',
        password: 'demo123',
        age: 25,
        gender: 'Pria',
        height: 175,
        startWeight: 65,
        goal: 'bulking',
      });
      if (result.success) {
        DB.setCurrentUser(result.user);
        seedDemoData(result.user.id);
      }
    }
    if (result.success || DB.getCurrentUser()) {
      showToast('Masuk sebagai Demo User 🚀', 'success');
      setTimeout(() => { window.location.href = 'app.html'; }, 800);
    }
  });
}

// ── Utility functions used across auth + app ──
function setButtonLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner spinner-sm"></span> Memproses...';
    btn.disabled = true;
  } else {
    btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
    btn.disabled = false;
  }
}

function shakeElement(el) {
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'shake 0.4s ease';
}

// ── Toast ──
let toastContainer;
function getToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

function showToast(message, type = 'success', duration = 3000) {
  const container = getToastContainer();
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span style="font-size:1.1rem">${icons[type] || 'ℹ️'}</span>
    <span style="flex:1;font-size:0.875rem;font-weight:500;color:var(--text-primary)">${message}</span>
    <button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:1rem;padding:0;line-height:1">×</button>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── Format helpers ──
function formatDate(dateStr) {
  if (!dateStr) return '–';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateShort(dateStr) {
  if (!dateStr) return '–';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function daysAgo(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Kemarin';
  return `${diff} hari lalu`;
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function getWeekStart() {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay() + 1);
  return d.toISOString().split('T')[0];
}

function getMonthStart() {
  const d = new Date();
  d.setDate(1);
  return d.toISOString().split('T')[0];
}

// Shake keyframe (injected once)
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
@keyframes shake {
  0%,100%{transform:translateX(0)}
  20%{transform:translateX(-6px)}
  40%{transform:translateX(6px)}
  60%{transform:translateX(-4px)}
  80%{transform:translateX(4px)}
}
@keyframes fadeOut {
  to{opacity:0;transform:translateX(20px)}
}`;
document.head.appendChild(shakeStyle);
