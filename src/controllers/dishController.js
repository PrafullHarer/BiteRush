const { Restaurant, Dish, Order, RESTAURANTS_SEED } = require('../models/dishModel');
const UserModel = require('../models/userModel');
const connectDB = require('../config/database');

const DEFAULT_RESTAURANTS = RESTAURANTS_SEED.map((r, idx) => ({
  _id: `rest_${idx + 1}`,
  name: r.name,
  cuisine: r.cuisine,
  rating: r.rating,
  deliveryTime: r.deliveryTime,
  priceForTwo: r.priceForTwo,
  location: r.location,
  emoji: r.emoji,
  offer: r.offer,
  isPureVeg: r.isPureVeg
}));

const DEFAULT_DISHES = RESTAURANTS_SEED.flatMap((r, rIdx) =>
  r.dishes.map((d, dIdx) => ({
    _id: `dish_${rIdx + 1}_${dIdx + 1}`,
    restaurantId: `rest_${rIdx + 1}`,
    restaurantName: r.name,
    ...d
  }))
);

const DishController = {
  // GET /api/restaurants
  getRestaurants: async (req, res) => {
    try {
      await connectDB();
      const restaurants = await Restaurant.find().sort({ rating: -1 });
      if (restaurants && restaurants.length > 0) {
        return res.json({ success: true, restaurants });
      }
    } catch (err) {
      console.error('Error querying MongoDB restaurants:', err.message);
    }
    return res.json({ success: true, restaurants: DEFAULT_RESTAURANTS });
  },

  // GET /api/dishes
  getDishes: async (req, res) => {
    try {
      await connectDB();
      const filter = {};
      if (req.query.restaurantId) {
        filter.restaurantId = req.query.restaurantId;
      }
      const dishes = await Dish.find(filter);
      if (dishes && dishes.length > 0) {
        return res.json({ success: true, dishes });
      }
    } catch (err) {
      console.error('Error querying MongoDB dishes:', err.message);
    }

    const fallback = req.query.restaurantId
      ? DEFAULT_DISHES.filter((d) => String(d.restaurantId) === String(req.query.restaurantId))
      : DEFAULT_DISHES;
    return res.json({ success: true, dishes: fallback });
  },

  // POST /api/orders
  createOrder: async (req, res) => {
    try {
      await connectDB();
      const { items = [], totalAmount, deliveryAddress, saveAddress, orderNote } = req.body;

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Your order must contain at least one item.'
        });
      }

      if (
        !deliveryAddress ||
        !String(deliveryAddress.street || '').trim() ||
        !String(deliveryAddress.city || '').trim() ||
        !String(deliveryAddress.pincode || '').trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a complete delivery address (Street, City, and Pincode).'
        });
      }

      const restaurantKeys = [...new Set(
        items.map((i) => String(i.restaurantId || i.restaurantName || '').trim()).filter(Boolean)
      )];

      if (restaurantKeys.length > 1) {
        return res.status(400).json({
          success: false,
          message: 'All items in an order must be from a single restaurant.'
        });
      }

      const rawUserId = req.user ? (req.user.id || req.user._id) : null;
      const userId = rawUserId ? rawUserId.toString().trim() : null;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required to place an order.'
        });
      }

      const userEmail = req.user && req.user.email ? req.user.email.toLowerCase().trim() : '';
      const restaurantNames = [...new Set(items.map((i) => i.restaurantName).filter(Boolean))];
      const restaurantName = restaurantNames[0] || 'BiteRush';

      const cleanAddress = {
        label: String(deliveryAddress.label || 'Home').trim(),
        street: String(deliveryAddress.street).trim(),
        city: String(deliveryAddress.city).trim(),
        pincode: String(deliveryAddress.pincode).trim(),
        landmark: String(deliveryAddress.landmark || '').trim()
      };

      if (saveAddress) {
        await UserModel.addAddress(userId, cleanAddress);
      }

      const cleanOrderNote = String(orderNote || '').trim().slice(0, 300);

      const order = new Order({
        userId,
        userEmail,
        restaurantName,
        items,
        totalAmount,
        deliveryAddress: cleanAddress,
        orderNote: cleanOrderNote,
        status: 'Placed'
      });
      await order.save();
      console.log(`[+] Order saved in MongoDB: ${order._id} for user ${userId} (${restaurantName})`);
      return res.status(201).json({ success: true, message: 'Order placed successfully!', order });
    } catch (err) {
      console.error('MongoDB Order Create Error:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to place order in database: ' + err.message });
    }
  },

  // GET /api/orders
  getOrders: async (req, res) => {
    try {
      await connectDB();
      const rawUserId = req.user ? (req.user.id || req.user._id) : null;
      const userId = rawUserId ? rawUserId.toString().trim() : null;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required to view your orders.',
          orders: []
        });
      }

      const orders = await Order.find({ userId }).sort({ createdAt: -1 });
      return res.json({ success: true, orders });
    } catch (err) {
      console.error('MongoDB Order Fetch Error:', err.message);
      return res.status(500).json({ success: false, message: 'Failed to retrieve orders: ' + err.message, orders: [] });
    }
  }
};

module.exports = DishController;
