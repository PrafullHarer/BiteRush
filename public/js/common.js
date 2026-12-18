/**
 * common.js — Shared helpers for BiteRush authenticated pages
 * (dashboard.html, orders.html, cart.html)
 */

const CART_STORAGE_KEY = 'biterush_cart';

function formatRupees(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateBottomCartBadge();
}

function clearCartStorage() {
  localStorage.removeItem(CART_STORAGE_KEY);
  updateBottomCartBadge();
}

function updateBottomCartBadge() {
  const badge = document.getElementById('cartCount');
  if (!badge) return;
  const totalCount = getCart().reduce((sum, item) => sum + (item.quantity || 1), 0);
  badge.textContent = totalCount;
}

async function checkAuthSession() {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    window.location.href = 'login.html';
    return false;
  }

  const cachedUserStr = localStorage.getItem('auth_user');
  if (cachedUserStr) {
    try {
      const cached = JSON.parse(cachedUserStr);
      const pillName = document.getElementById('userPillName');
      if (pillName && cached && cached.fullname) {
        pillName.textContent = cached.fullname.split(' ')[0];
      }
    } catch (e) {}
  }

  try {
    const response = await fetch('/api/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      const data = await response.json();
      const user = data.user;
      const pillName = document.getElementById('userPillName');
      if (pillName && user) {
        pillName.textContent = user.fullname.split(' ')[0];
      }
      localStorage.setItem('auth_user', JSON.stringify(user));
      return true;
    } else if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      window.location.href = 'login.html';
      return false;
    }
  } catch (err) {
    console.warn('[Session] Verification network error:', err.message);
  }
  return true;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

async function handleLogout() {
  const token = localStorage.getItem('auth_token');
  if (token) {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {}
  }
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
  clearCartStorage();
  window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
  updateBottomCartBadge();
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }
});
