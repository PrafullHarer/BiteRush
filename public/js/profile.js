/**
 * profile.js — Controller for profile.html (User Profile & Saved Addresses)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const ok = await checkAuthSession();
  if (ok) {
    loadProfileData();
  }
});

async function loadProfileData() {
  const token = localStorage.getItem('auth_token');
  if (!token) return;

  try {
    const [meRes, addrRes, ordersRes] = await Promise.all([
      fetch('/api/me', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/addresses', { headers: { 'Authorization': `Bearer ${token}` } }),
      fetch('/api/orders', { headers: { 'Authorization': `Bearer ${token}` } })
    ]);

    const meData = await meRes.json();
    const addrData = await addrRes.json();
    const ordersData = await ordersRes.json();

    if (meData.success && meData.user) {
      populateUserProfile(meData.user);
    }

    const addresses = addrData.success && Array.isArray(addrData.addresses) ? addrData.addresses : [];
    renderProfileAddresses(addresses);

    const ordersCount = ordersData.success && Array.isArray(ordersData.orders) ? ordersData.orders.length : 0;
    const statOrders = document.getElementById('statOrdersCount');
    if (statOrders) statOrders.textContent = ordersCount;
  } catch (err) {
    console.error('[Profile] Failed to load profile data:', err.message);
  }
}

function populateUserProfile(user) {
  const initial = (user.fullname || 'U').trim().charAt(0).toUpperCase();
  document.getElementById('profileAvatar').textContent = initial;
  document.getElementById('profileDisplayName').textContent = user.fullname || 'BiteRush User';
  document.getElementById('profileDisplayEmail').textContent = user.email || '';

  const sinceEl = document.getElementById('profileMemberSince');
  if (sinceEl && user.created_at) {
    const dt = new Date(user.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    sinceEl.textContent = `Member since ${dt}`;
  }

  document.getElementById('profileNameInput').value = user.fullname || '';
  document.getElementById('profilePhoneInput').value = user.phone || '';
  document.getElementById('profileEmailInput').value = user.email || '';

  const pillName = document.getElementById('userPillName');
  if (pillName && user.fullname) {
    pillName.textContent = user.fullname.split(' ')[0];
  }
}

async function handleProfileSave(event) {
  event.preventDefault();
  const token = localStorage.getItem('auth_token');
  if (!token) return;

  const fullname = document.getElementById('profileNameInput').value.trim();
  const phone = document.getElementById('profilePhoneInput').value.trim();
  const btn = document.getElementById('saveProfileBtn');

  if (fullname.length < 2) {
    showToast('Full Name must be at least 2 characters.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    const res = await fetch('/api/me', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ fullname, phone })
    });
    const data = await res.json();

    if (res.ok && data.success) {
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      populateUserProfile(data.user);
      showToast('Profile updated successfully!');
    } else {
      showToast(data.message || 'Could not update profile.');
    }
  } catch (err) {
    showToast('Failed to update profile.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Changes';
  }
}

function renderProfileAddresses(addresses) {
  const list = document.getElementById('profileAddressesList');
  const countEl = document.getElementById('statAddressesCount');
  if (countEl) countEl.textContent = addresses.length;
  if (!list) return;

  if (addresses.length === 0) {
    list.innerHTML = `<p style="color: var(--text-muted); font-size: 0.88rem; grid-column: 1 / -1;">No saved addresses yet. Add one below for faster checkout.</p>`;
    return;
  }

  list.innerHTML = addresses.map((addr) => `
    <div class="saved-address-item">
      <div class="saved-address-top">
        <span class="address-label-badge">${addr.label || 'Home'}</span>
        <button type="button" class="delete-addr-btn" onclick="deleteProfileAddress('${addr._id}')" title="Delete address">&times;</button>
      </div>
      <p class="saved-address-line">${addr.street}</p>
      <p class="saved-address-meta">${addr.city} - ${addr.pincode}${addr.landmark ? ` · Near ${addr.landmark}` : ''}</p>
    </div>
  `).join('');
}

function toggleProfileAddressForm() {
  const form = document.getElementById('profileAddressForm');
  const btn = document.getElementById('toggleNewAddrBtn');
  if (!form) return;
  form.classList.toggle('hidden');
  if (btn) {
    btn.textContent = form.classList.contains('hidden') ? '+ Add New Address' : 'Cancel';
  }
}

async function handleProfileAddAddress(event) {
  event.preventDefault();
  const token = localStorage.getItem('auth_token');
  if (!token) return;

  const payload = {
    label: document.getElementById('pAddrLabel').value,
    street: document.getElementById('pAddrStreet').value.trim(),
    city: document.getElementById('pAddrCity').value.trim(),
    pincode: document.getElementById('pAddrPincode').value.trim(),
    landmark: document.getElementById('pAddrLandmark').value.trim()
  };

  try {
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok && data.success) {
      renderProfileAddresses(data.addresses || []);
      document.getElementById('profileAddressForm').reset();
      toggleProfileAddressForm();
      showToast('Address saved to your profile!');
    } else {
      showToast(data.message || 'Could not save address.');
    }
  } catch (err) {
    showToast('Failed to save address.');
  }
}

async function deleteProfileAddress(addressId) {
  const token = localStorage.getItem('auth_token');
  if (!token) return;

  try {
    const res = await fetch(`/api/addresses/${addressId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      renderProfileAddresses(data.addresses || []);
      showToast('Address removed.');
    }
  } catch (err) {
    showToast('Failed to remove address.');
  }
}
