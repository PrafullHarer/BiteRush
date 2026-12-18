/**
 * orders.js — Controller for orders.html (Dedicated Order History Page)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const ok = await checkAuthSession();
  if (ok) {
    fetchOrderHistory();
  }
});

async function fetchOrderHistory() {
  const token = localStorage.getItem('auth_token');
  if (!token) return;

  try {
    const res = await fetch('/api/orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    if (data.success && Array.isArray(data.orders)) {
      renderOrderHistory(data.orders);
    } else {
      renderOrderHistory([]);
    }
  } catch (err) {
    console.error('[Orders] Failed to fetch order history:', err.message);
    renderOrderHistory([]);
  }
}

function renderOrderHistory(orderList) {
  const container = document.getElementById('ordersContainer');
  const countEl = document.getElementById('ordersCount');
  if (!container) return;

  if (countEl) {
    countEl.textContent = `${orderList.length} order${orderList.length === 1 ? '' : 's'}`;
  }

  if (orderList.length === 0) {
    container.innerHTML = `
      <div class="empty-state-card">
        <div class="empty-emoji">🧾</div>
        <h3>No orders yet</h3>
        <p>Explore restaurants and place your first order in Rupees.</p>
        <a href="dashboard.html" class="add-btn empty-cta">Browse Restaurants</a>
      </div>
    `;
    return;
  }

  container.innerHTML = orderList.map((order) => {
    const itemsSummary = order.items
      ? order.items.map((i) => `${i.name} x${i.quantity || 1}`).join(', ')
      : 'Meal Item';
    const dateStr = order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent';
    const orderId = order._id ? `BR-${order._id.substring(order._id.length - 6).toUpperCase()}` : 'BR-ORDER';
    const restLabel = order.restaurantName ? `${order.restaurantName} · ` : '';
    const addr = order.deliveryAddress;
    const addrHtml = addr && addr.street
      ? `<div class="order-address-text">📍 ${addr.label || 'Home'}: ${addr.street}, ${addr.city} - ${addr.pincode}</div>`
      : '';
    const noteHtml = order.orderNote
      ? `<div class="order-note-text">📝 Note: ${order.orderNote}</div>`
      : '';

    return `
      <div class="order-card">
        <div class="order-card-header">
          <span class="order-id">${restLabel}${orderId} · ${dateStr}</span>
          <span class="order-status-badge">${order.status || 'Placed'}</span>
        </div>
        <div class="order-card-body">
          <span class="order-items-text">${itemsSummary}</span>
          <span class="order-total-text">${formatRupees(order.totalAmount || 0)}</span>
        </div>
        ${addrHtml}
        ${noteHtml}
      </div>
    `;
  }).join('');
}
