/**
 * cart.js — Controller for cart.html (Dedicated Full-Page Cart, Address & Checkout)
 */

let savedAddresses = [];
let selectedAddressId = null; // null or 'new' means use new address form
let showNewAddressForm = false;
let currentOrderNote = '';

document.addEventListener('DOMContentLoaded', async () => {
  const ok = await checkAuthSession();
  if (ok) {
    await fetchSavedAddresses();
  }
  renderCartPage();

  const clearBtn = document.getElementById('clearCartBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearCartStorage();
      renderCartPage();
      showToast('Cart cleared.');
    });
  }
});

async function fetchSavedAddresses() {
  const token = localStorage.getItem('auth_token');
  if (!token) return;

  try {
    const res = await fetch('/api/addresses', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success && Array.isArray(data.addresses)) {
      savedAddresses = data.addresses;
      if (savedAddresses.length > 0 && !selectedAddressId) {
        selectedAddressId = savedAddresses[0]._id;
        showNewAddressForm = false;
      } else if (savedAddresses.length === 0) {
        selectedAddressId = 'new';
        showNewAddressForm = true;
      }
    }
  } catch (err) {
    console.warn('[Address] Could not load saved addresses:', err.message);
  }
}

function selectSavedAddress(addressId) {
  selectedAddressId = addressId;
  showNewAddressForm = addressId === 'new';
  renderCartPage();
}

async function deleteSavedAddress(addressId, event) {
  event.stopPropagation();
  const token = localStorage.getItem('auth_token');
  if (!token) return;

  try {
    const res = await fetch(`/api/addresses/${addressId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      savedAddresses = data.addresses || [];
      if (String(selectedAddressId) === String(addressId)) {
        selectedAddressId = savedAddresses.length > 0 ? savedAddresses[0]._id : 'new';
        showNewAddressForm = savedAddresses.length === 0;
      }
      renderCartPage();
      showToast('Saved address removed.');
    }
  } catch (err) {
    showToast('Failed to remove address.');
  }
}

async function saveAddressNow() {
  const addr = readNewAddressForm();
  if (!addr) return;

  const token = localStorage.getItem('auth_token');
  if (!token) return;

  try {
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(addr)
    });
    const data = await res.json();
    if (res.ok && data.success) {
      savedAddresses = data.addresses || [];
      if (savedAddresses.length > 0) {
        selectedAddressId = savedAddresses[savedAddresses.length - 1]._id;
        showNewAddressForm = false;
      }
      renderCartPage();
      showToast('Address saved to your account!');
    } else {
      showToast(data.message || 'Could not save address.');
    }
  } catch (err) {
    showToast('Failed to save address.');
  }
}

function readNewAddressForm() {
  const label = (document.getElementById('addrLabel')?.value || 'Home').trim();
  const street = (document.getElementById('addrStreet')?.value || '').trim();
  const city = (document.getElementById('addrCity')?.value || '').trim();
  const pincode = (document.getElementById('addrPincode')?.value || '').trim();
  const landmark = (document.getElementById('addrLandmark')?.value || '').trim();

  if (!street || !city || !pincode) {
    showToast('Please enter Street Address, City, and Pincode.');
    return null;
  }

  return { label, street, city, pincode, landmark };
}

function updateItemQuantity(index, delta) {
  const cart = getCart();
  const item = cart[index];
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart.splice(index, 1);
  }
  saveCart(cart);
  renderCartPage();
}

function renderAddressSection() {
  const savedCardsHtml = savedAddresses.map((addr) => {
    const isSelected = !showNewAddressForm && String(selectedAddressId) === String(addr._id);
    return `
      <div class="saved-address-item ${isSelected ? 'active' : ''}" onclick="selectSavedAddress('${addr._id}')" role="button" tabindex="0">
        <div class="saved-address-top">
          <span class="address-label-badge">${addr.label || 'Home'}</span>
          <button type="button" class="delete-addr-btn" onclick="deleteSavedAddress('${addr._id}', event)" title="Delete address">&times;</button>
        </div>
        <p class="saved-address-line">${addr.street}</p>
        <p class="saved-address-meta">${addr.city} - ${addr.pincode}${addr.landmark ? ` · Near ${addr.landmark}` : ''}</p>
      </div>
    `;
  }).join('');

  const newFormHtml = showNewAddressForm
    ? `
      <div class="address-form-grid">
        <div class="addr-field">
          <label for="addrLabel">Address Type</label>
          <select id="addrLabel">
            <option value="Home">Home</option>
            <option value="Work">Work</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div class="addr-field addr-span-2">
          <label for="addrStreet">Flat / House No., Street &amp; Area *</label>
          <input type="text" id="addrStreet" placeholder="e.g. 42, 2nd Cross, Indiranagar" required>
        </div>
        <div class="addr-field">
          <label for="addrCity">City *</label>
          <input type="text" id="addrCity" placeholder="e.g. Bengaluru" required>
        </div>
        <div class="addr-field">
          <label for="addrPincode">Pincode *</label>
          <input type="text" id="addrPincode" placeholder="e.g. 560038" maxlength="10" required>
        </div>
        <div class="addr-field addr-span-2">
          <label for="addrLandmark">Landmark (Optional)</label>
          <input type="text" id="addrLandmark" placeholder="e.g. Near Metro Station">
        </div>
        <div class="save-address-row addr-span-2">
          <label class="save-addr-check">
            <input type="checkbox" id="saveAddressCheck" checked>
            <span>Save this address to my account</span>
          </label>
          <button type="button" class="save-addr-now-btn" onclick="saveAddressNow()">Save Address</button>
        </div>
      </div>
    `
    : '';

  return `
    <div class="address-card">
      <div class="address-card-header">
        <h3>📍 Delivery Address</h3>
        ${savedAddresses.length > 0 ? `
          <button type="button" class="add-new-addr-btn" onclick="selectSavedAddress('${showNewAddressForm ? savedAddresses[0]._id : 'new'}')">
            ${showNewAddressForm ? 'Use Saved Address' : '+ Add New Address'}
          </button>
        ` : ''}
      </div>
      ${savedAddresses.length > 0 && !showNewAddressForm ? `<div class="saved-addresses-grid">${savedCardsHtml}</div>` : ''}
      ${newFormHtml}
    </div>
  `;
}

function renderCartPage() {
  const container = document.getElementById('cartPageContent');
  const restLabel = document.getElementById('cartRestaurantLabel');
  const clearBtn = document.getElementById('clearCartBtn');
  if (!container) return;

  const cart = getCart();
  updateBottomCartBadge();

  if (cart.length === 0) {
    if (restLabel) {
      restLabel.textContent = '';
      restLabel.classList.add('hidden');
    }
    if (clearBtn) clearBtn.classList.add('hidden');

    container.innerHTML = `
      <div class="empty-state-card">
        <div class="empty-emoji">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Good food is always cooking! Go ahead and pick a restaurant.</p>
        <a href="dashboard.html" class="add-btn empty-cta">See Restaurants Near You</a>
      </div>
    `;
    return;
  }

  const restaurantName = cart[0].restaurantName || 'BiteRush';
  if (restLabel) {
    restLabel.textContent = `Ordering from ${restaurantName}`;
    restLabel.classList.remove('hidden');
  }
  if (clearBtn) clearBtn.classList.remove('hidden');

  const itemTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  container.innerHTML = `
    <div class="cart-page-grid">
      <div class="cart-left-column">
        <div class="cart-items-card">
          ${cart.map((item, idx) => `
            <div class="cart-page-row">
              <div class="cart-item-info">
                <span class="cart-item-name">${item.name}</span>
                <span class="cart-item-spice">${formatRupees(item.price)} each</span>
              </div>
              <div class="cart-item-actions">
                <div class="qty-stepper">
                  <button type="button" onclick="updateItemQuantity(${idx}, -1)" aria-label="Decrease quantity">-</button>
                  <span>${item.quantity}</span>
                  <button type="button" onclick="updateItemQuantity(${idx}, 1)" aria-label="Increase quantity">+</button>
                </div>
                <span class="cart-item-price">${formatRupees(item.price * item.quantity)}</span>
              </div>
            </div>
          `).join('')}
        </div>

        ${renderAddressSection()}

        <div class="order-note-card">
          <div class="order-note-header">
            <label for="orderNoteInput">📝 Order Note (Optional)</label>
            <span class="note-char-hint">Max 300 chars</span>
          </div>
          <textarea
            id="orderNoteInput"
            class="order-note-textarea"
            rows="2"
            maxlength="300"
            placeholder="Add cooking or delivery instructions (e.g. less spicy, extra napkins, ring doorbell)..."
            oninput="currentOrderNote = this.value"
          >${currentOrderNote}</textarea>
        </div>
      </div>

      <div class="bill-summary-card">
        <h3>Bill Details</h3>
        <div class="bill-row">
          <span>Item Total</span>
          <span>${formatRupees(itemTotal)}</span>
        </div>
        <div class="bill-row">
          <span>Delivery Fee</span>
          <span class="free-delivery">FREE</span>
        </div>
        <div class="bill-divider"></div>
        <div class="bill-row bill-total">
          <span>To Pay</span>
          <span>${formatRupees(itemTotal)}</span>
        </div>
        <button type="button" class="order-now-btn" id="placeOrderBtn" onclick="placeOrder()">
          Place Order · ${formatRupees(itemTotal)}
        </button>
      </div>
    </div>
  `;
}

async function placeOrder() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast('Your cart is empty!');
    return;
  }

  let deliveryAddress = null;
  let saveAddress = false;

  if (!showNewAddressForm && selectedAddressId && selectedAddressId !== 'new') {
    const found = savedAddresses.find((a) => String(a._id) === String(selectedAddressId));
    if (found) {
      deliveryAddress = {
        label: found.label,
        street: found.street,
        city: found.city,
        pincode: found.pincode,
        landmark: found.landmark || ''
      };
    }
  }

  if (!deliveryAddress) {
    deliveryAddress = readNewAddressForm();
    if (!deliveryAddress) return;
    saveAddress = Boolean(document.getElementById('saveAddressCheck')?.checked);
  }

  const token = localStorage.getItem('auth_token');
  if (!token) {
    showToast('Please log in to place an order.');
    setTimeout(() => { window.location.href = 'login.html'; }, 1000);
    return;
  }

  const btn = document.getElementById('placeOrderBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Placing Order...';
  }

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderNote = (document.getElementById('orderNoteInput')?.value || currentOrderNote || '').trim();

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        items: cart,
        totalAmount: totalPrice,
        deliveryAddress,
        saveAddress,
        orderNote
      })
    });

    if (res.status === 401 || res.status === 403) {
      showToast('Session expired. Please log in again.');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      setTimeout(() => { window.location.href = 'login.html'; }, 1200);
      return;
    }

    const data = await res.json();
    if (data.success) {
      currentOrderNote = '';
      clearCartStorage();
      showToast('🎉 Order placed! Redirecting to Order History...');
      setTimeout(() => {
        window.location.href = 'orders.html';
      }, 900);
    } else {
      showToast('Error: ' + data.message);
      if (btn) {
        btn.disabled = false;
        btn.textContent = `Place Order · ${formatRupees(totalPrice)}`;
      }
    }
  } catch (err) {
    showToast('Failed to connect to server.');
    if (btn) {
      btn.disabled = false;
      btn.textContent = `Place Order · ${formatRupees(totalPrice)}`;
    }
  }
}
