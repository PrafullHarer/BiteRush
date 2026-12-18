/**
 * dashboard.js — Controller for dashboard.html (Restaurants & Restaurant Menu Page)
 * Uses shared helpers from common.js.
 */

let restaurants = [];
let dishes = [];
let selectedRestaurantId = null;
let activeFilter = 'all';
let searchQuery = '';
let vegOnlyInMenu = false;
let pendingCartItem = null;

document.addEventListener('DOMContentLoaded', async () => {
  await checkAuthSession();
  loadRestaurantsAndMenu();
  updateBottomCartBadge();

  document.getElementById('backToRestaurantsBtn').addEventListener('click', backToRestaurants);
  document.getElementById('conflictCancelBtn').addEventListener('click', closeConflictModal);
  document.getElementById('conflictConfirmBtn').addEventListener('click', confirmReplaceCart);

  const searchInput = document.getElementById('menuSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderRestaurants();
    });
  }

  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.dataset.filter || 'all';
      renderRestaurants();
    });
  });
});

async function loadRestaurantsAndMenu() {
  try {
    const [restRes, dishRes] = await Promise.all([
      fetch('/api/restaurants'),
      fetch('/api/dishes')
    ]);
    const restData = await restRes.json();
    const dishData = await dishRes.json();

    if (restData.success && Array.isArray(restData.restaurants)) {
      restaurants = restData.restaurants;
    }

    if (dishData.success && Array.isArray(dishData.dishes)) {
      dishes = dishData.dishes;
    }

    renderRestaurants();
  } catch (err) {
    console.error('[Menu] Error loading restaurants & dishes:', err.message);
  }
}

function getFilteredRestaurants() {
  return restaurants.filter((r) => {
    if (activeFilter === 'veg' && !r.isPureVeg) return false;
    if (activeFilter === 'top-rated' && (r.rating || 0) < 4.5) return false;
    if (activeFilter === 'fast' && !String(r.deliveryTime || '').includes('20-25')) return false;

    if (searchQuery) {
      const matchesRest =
        r.name.toLowerCase().includes(searchQuery) ||
        (r.cuisine || '').toLowerCase().includes(searchQuery) ||
        (r.location || '').toLowerCase().includes(searchQuery);

      const matchesDish = dishes.some(
        (d) =>
          String(d.restaurantId) === String(r._id) &&
          (d.name.toLowerCase().includes(searchQuery) || (d.category || '').toLowerCase().includes(searchQuery))
      );

      return matchesRest || matchesDish;
    }

    return true;
  });
}

function renderRestaurants() {
  const grid = document.getElementById('restaurantsGrid');
  const countEl = document.getElementById('restaurantCount');
  if (!grid) return;

  const filtered = getFilteredRestaurants();
  if (countEl) {
    countEl.textContent = `${filtered.length} restaurant${filtered.length === 1 ? '' : 's'}`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="no-orders">No restaurants match "${searchQuery || activeFilter}".</div>`;
    return;
  }

  grid.innerHTML = filtered.map((r) => {
    const isSelected = String(r._id) === String(selectedRestaurantId);
    const bannerImg = r.image
      ? `<img src="${r.image}" alt="${r.name}" class="restaurant-photo" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`
      : '';
    return `
      <div class="restaurant-card ${isSelected ? 'active' : ''}" onclick="selectRestaurant('${r._id}')" role="button" tabindex="0">
        <div class="restaurant-banner">
          ${bannerImg}
          <span class="restaurant-emoji" style="${r.image ? 'display:none;' : ''}">${r.emoji || '🍽️'}</span>
          <div class="banner-scrim"></div>
          ${r.offer ? `<span class="restaurant-offer">${r.offer}</span>` : ''}
          ${r.isPureVeg ? `<span class="pure-veg-tag">PURE VEG</span>` : ''}
        </div>
        <div class="restaurant-body">
          <div class="restaurant-title-row">
            <h3 class="restaurant-name">${r.name}</h3>
            <span class="rating-badge">★ ${Number(r.rating || 4.5).toFixed(1)}</span>
          </div>
          <div class="restaurant-meta-row">
            <span>🕒 ${r.deliveryTime || '25-30 mins'}</span>
            <span>•</span>
            <span>${formatRupees(r.priceForTwo || 400)} for two</span>
          </div>
          <p class="restaurant-cuisine">${r.cuisine}</p>
          <p class="restaurant-location">📍 ${r.location || 'City Center'}</p>
        </div>
      </div>
    `;
  }).join('');
}

function selectRestaurant(restaurantId) {
  selectedRestaurantId = restaurantId;
  vegOnlyInMenu = false;

  document.getElementById('discoveryBar').classList.add('hidden');
  document.getElementById('restaurantsSection').classList.add('hidden');
  document.getElementById('menuSection').classList.remove('hidden');

  renderMenu();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToRestaurants() {
  selectedRestaurantId = null;
  document.getElementById('menuSection').classList.add('hidden');
  document.getElementById('discoveryBar').classList.remove('hidden');
  document.getElementById('restaurantsSection').classList.remove('hidden');
  renderRestaurants();
}

function toggleVegInMenu() {
  vegOnlyInMenu = !vegOnlyInMenu;
  renderMenu();
}

function renderMenu() {
  const banner = document.getElementById('activeRestaurantBanner');
  const container = document.getElementById('dishesList');
  if (!container || !banner) return;

  const restaurant = restaurants.find((r) => String(r._id) === String(selectedRestaurantId));
  if (!restaurant) return;

  let menuDishes = dishes.filter((d) => String(d.restaurantId) === String(restaurant._id));
  if (menuDishes.length === 0) {
    menuDishes = dishes.filter((d) => d.restaurantName === restaurant.name);
  }

  if (vegOnlyInMenu || activeFilter === 'veg') {
    menuDishes = menuDishes.filter((d) => d.isVeg !== false);
  }

  const restImg = restaurant.image
    ? `<img src="${restaurant.image}" alt="${restaurant.name}" class="menu-rest-photo" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-block';">`
    : '';

  banner.innerHTML = `
    <div class="menu-rest-main">
      <div class="menu-rest-title-group">
        ${restImg}
        <span class="menu-rest-emoji" style="${restaurant.image ? 'display:none;' : ''}">${restaurant.emoji || '🍽️'}</span>
        <div>
          <h2 class="menu-rest-name">${restaurant.name}</h2>
          <p class="menu-rest-cuisine">${restaurant.cuisine} · ${restaurant.location || 'City Center'}</p>
        </div>
      </div>
      <div class="menu-rest-stats">
        <span class="rating-badge">★ ${Number(restaurant.rating || 4.5).toFixed(1)}</span>
        <span class="menu-stat-pill">🕒 ${restaurant.deliveryTime || '25-30 mins'}</span>
        <span class="menu-stat-pill">${formatRupees(restaurant.priceForTwo || 400)} for two</span>
      </div>
    </div>
    <div class="menu-controls-row">
      <span class="menu-dish-count">${menuDishes.length} Dish${menuDishes.length === 1 ? '' : 'es'} Available</span>
      <button type="button" class="veg-toggle-btn ${vegOnlyInMenu ? 'active' : ''}" onclick="toggleVegInMenu()">
        <span class="veg-dot veg"></span> Veg Only
      </button>
    </div>
  `;

  if (menuDishes.length === 0) {
    container.innerHTML = `<div class="no-orders">No dishes match your current filter in ${restaurant.name}.</div>`;
    return;
  }

  container.innerHTML = menuDishes.map((dish) => {
    const vegClass = dish.isVeg === false ? 'non-veg' : 'veg';
    const dishImg = dish.image
      ? `<img src="${dish.image}" alt="${dish.name}" class="dish-photo" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`
      : '';

    return `
      <div class="dish-card" data-dish-id="${dish._id}">
        <div class="dish-top-row">
          <div class="dish-left">
            <div class="dish-thumb">
              ${dishImg}
              <span class="dish-emoji" style="${dish.image ? 'display:none;' : ''}">${dish.emoji || '🍛'}</span>
            </div>
            <div class="dish-info">
              <div class="dish-name-row">
                <span class="veg-indicator ${vegClass}" title="${dish.isVeg === false ? 'Non-Veg' : 'Veg'}"></span>
                <span class="dish-name">${dish.name}</span>
              </div>
              <span class="dish-category">${dish.category || 'Recommended'}</span>
              ${dish.description ? `<p class="dish-desc">${dish.description}</p>` : ''}
            </div>
          </div>
          <div class="dish-right">
            <span class="dish-price">${formatRupees(dish.price)}</span>
            <button class="add-btn" type="button" onclick="addToCart('${dish._id}')">ADD +</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function addToCart(dishId) {
  const dish = dishes.find((d) => String(d._id) === String(dishId));
  if (!dish) return;

  const restaurant = restaurants.find((r) => String(r._id) === String(dish.restaurantId));
  const restaurantId = String(dish.restaurantId || (restaurant && restaurant._id) || '');
  const restaurantName = dish.restaurantName || (restaurant && restaurant.name) || 'BiteRush';

  const cart = getCart();
  if (cart.length > 0) {
    const currentRestId = String(cart[0].restaurantId || '');
    const currentRestName = cart[0].restaurantName || 'another restaurant';
    const isDifferentRestaurant =
      (currentRestId && restaurantId && currentRestId !== restaurantId) ||
      currentRestName !== restaurantName;

    if (isDifferentRestaurant) {
      pendingCartItem = {
        dishId: dish._id,
        restaurantId,
        restaurantName,
        name: dish.name,
        price: dish.price,
        quantity: 1
      };
      showConflictModal(currentRestName, restaurantName);
      return;
    }
  }

  commitAddToCart({
    dishId: dish._id,
    restaurantId,
    restaurantName,
    name: dish.name,
    price: dish.price,
    quantity: 1
  });
}

function commitAddToCart(newItem) {
  const cart = getCart();
  const existing = cart.find(
    (item) => String(item.dishId) === String(newItem.dishId)
  );
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push(newItem);
  }

  saveCart(cart);
  showToast(`Added ${newItem.name} from ${newItem.restaurantName}`);
}

function showConflictModal(currentRestName, newRestName) {
  const modal = document.getElementById('cartConflictModal');
  const msg = document.getElementById('conflictModalMessage');
  if (msg) {
    msg.textContent = `Your cart contains items from ${currentRestName}. Would you like to reset your cart for adding items from ${newRestName}?`;
  }
  if (modal) modal.classList.remove('hidden');
}

function closeConflictModal() {
  pendingCartItem = null;
  const modal = document.getElementById('cartConflictModal');
  if (modal) modal.classList.add('hidden');
}

function confirmReplaceCart() {
  if (!pendingCartItem) {
    closeConflictModal();
    return;
  }
  const itemToAdd = pendingCartItem;
  saveCart([]);
  closeConflictModal();
  commitAddToCart(itemToAdd);
}
