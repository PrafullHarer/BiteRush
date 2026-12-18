/**
 * Express Application Setup with MongoDB connection
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/database');
const UserModel = require('./models/userModel');
const { seedDishes } = require('./models/dishModel');
const AuthController = require('./controllers/authController');
const DishController = require('./controllers/dishController');
const { authenticateToken } = require('./middleware/authMiddleware');

const app = express();
const PUBLIC_DIR = path.join(__dirname, '../public');

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets FIRST for lightning fast page loads
app.use(express.static(PUBLIC_DIR));

// Ensure DB is connected before executing /api routes
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection error on API request:', err.message);
    res.status(500).json({
      success: false,
      message: 'Database connection failed: ' + err.message
    });
  }
});

// Run background seed asynchronously without blocking user requests
connectDB().then(async () => {
  try {
    await UserModel.seedDemoUser();
    await seedDishes();
  } catch (e) {
    console.warn('Background seeding notice:', e.message);
  }
}).catch(() => {});

// Request Logging
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// --------------------------------------------------------------------------
// API Routes
// --------------------------------------------------------------------------
app.post('/api/register', AuthController.register);
app.post('/api/login', AuthController.login);
app.post('/api/logout', AuthController.logout);
app.get('/api/me', authenticateToken, AuthController.getProfile);
app.put('/api/me', authenticateToken, AuthController.updateProfile);
app.get('/api/addresses', authenticateToken, AuthController.getAddresses);
app.post('/api/addresses', authenticateToken, AuthController.saveAddress);
app.delete('/api/addresses/:id', authenticateToken, AuthController.deleteAddress);

// Restaurant, Dish & Order API Routes
app.get('/api/restaurants', DishController.getRestaurants);
app.get('/api/dishes', DishController.getDishes);
app.post('/api/orders', authenticateToken, DishController.createOrder);
app.get('/api/orders', authenticateToken, DishController.getOrders);

// --------------------------------------------------------------------------
// Page Routes
// --------------------------------------------------------------------------
app.get('/login', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'register.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'dashboard.html'));
});

app.get('/orders', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'orders.html'));
});

app.get('/cart', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'cart.html'));
});

app.get('/profile', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'profile.html'));
});

// Root / Fallback route -> index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

module.exports = app;
