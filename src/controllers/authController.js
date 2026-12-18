/**
 * Authentication Controller
 * Handles user registration, login verification, logout, and profile queries.
 * All user accounts are persisted in MongoDB.
 */

const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');
const { signAuthToken } = require('../middleware/authMiddleware');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  return {
    id: (user._id || user.id).toString(),
    fullname: user.fullname,
    email: user.email,
    phone: user.phone || '',
    created_at: user.createdAt || user.created_at
  };
}

const AuthController = {
  /**
   * POST /api/register
   */
  register: async (req, res) => {
    try {
      const { fullname, email, password, confirmPassword, phone } = req.body;

      if (!fullname || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Full Name, Email, and Password are required.'
        });
      }

      if (fullname.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full Name must be at least 2 characters long.'
        });
      }

      const cleanEmail = email.toLowerCase().trim();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid email address.'
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long.'
        });
      }

      if (confirmPassword !== undefined && password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: 'Passwords do not match.'
        });
      }

      const existingUser = await UserModel.findByEmail(cleanEmail);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists. Please sign in.'
        });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const newUser = await UserModel.create({
        fullname,
        email: cleanEmail,
        passwordHash,
        phone
      });

      const { token, expiresIn } = signAuthToken(newUser, true);

      return res.status(201).json({
        success: true,
        message: 'Account created successfully!',
        token,
        expiresIn,
        user: sanitizeUser(newUser)
      });
    } catch (error) {
      console.error('Registration Error:', error);
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists. Please sign in.'
        });
      }
      return res.status(500).json({
        success: false,
        message: 'Failed to create account. Please try again.'
      });
    }
  },

  /**
   * POST /api/login
   */
  login: async (req, res) => {
    try {
      const { email, password, rememberMe = true } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Both Email and Password are required.'
        });
      }

      const cleanEmail = email.toLowerCase().trim();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid email address.'
        });
      }

      const user = await UserModel.findByEmail(cleanEmail);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      await UserModel.updateLastLogin(user._id);
      const { token, expiresIn } = signAuthToken(user, Boolean(rememberMe));

      return res.status(200).json({
        success: true,
        message: 'Welcome back! Login successful.',
        token,
        expiresIn,
        user: sanitizeUser(user)
      });
    } catch (error) {
      console.error('Login Error:', error);
      return res.status(500).json({
        success: false,
        message: 'Login failed due to a server error. Please try again.'
      });
    }
  },

  /**
   * POST /api/logout
   */
  logout: async (req, res) => {
    return res.status(200).json({
      success: true,
      message: 'Signed out successfully.'
    });
  },

  /**
   * GET /api/me
   */
  getProfile: async (req, res) => {
    try {
      let user = await UserModel.findById(req.user.id);
      if (!user && req.user.email) {
        user = await UserModel.findByEmail(req.user.email);
      }

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User account not found. Please sign in again.'
        });
      }

      return res.status(200).json({
        success: true,
        user: sanitizeUser(user)
      });
    } catch (error) {
      console.error('Profile Fetch Error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to verify session.'
      });
    }
  },

  /**
   * PUT /api/me
   */
  updateProfile: async (req, res) => {
    try {
      const userId = req.user && req.user.id ? req.user.id.toString() : null;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }

      const { fullname, phone } = req.body;
      if (!fullname || fullname.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full Name must be at least 2 characters long.'
        });
      }

      const updated = await UserModel.updateProfile(userId, { fullname, phone });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully!',
        user: sanitizeUser(updated)
      });
    } catch (error) {
      console.error('Profile Update Error:', error);
      return res.status(500).json({ success: false, message: 'Failed to update profile.' });
    }
  },

  /**
   * GET /api/addresses
   */
  getAddresses: async (req, res) => {
    try {
      const userId = req.user && req.user.id ? req.user.id.toString() : null;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.', addresses: [] });
      }
      const addresses = await UserModel.getAddresses(userId);
      return res.status(200).json({ success: true, addresses });
    } catch (error) {
      console.error('Get Addresses Error:', error);
      return res.status(500).json({ success: false, message: 'Failed to load saved addresses.', addresses: [] });
    }
  },

  /**
   * POST /api/addresses
   */
  saveAddress: async (req, res) => {
    try {
      const userId = req.user && req.user.id ? req.user.id.toString() : null;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }

      const { label, street, city, pincode, landmark } = req.body;
      if (!street || !street.trim() || !city || !city.trim() || !pincode || !pincode.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Street address, City, and Pincode are required.'
        });
      }

      const addresses = await UserModel.addAddress(userId, { label, street, city, pincode, landmark });
      if (!addresses) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      return res.status(201).json({
        success: true,
        message: 'Address saved to your account!',
        addresses
      });
    } catch (error) {
      console.error('Save Address Error:', error);
      return res.status(500).json({ success: false, message: 'Failed to save address.' });
    }
  },

  /**
   * DELETE /api/addresses/:id
   */
  deleteAddress: async (req, res) => {
    try {
      const userId = req.user && req.user.id ? req.user.id.toString() : null;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }
      const addresses = await UserModel.deleteAddress(userId, req.params.id);
      return res.status(200).json({ success: true, addresses });
    } catch (error) {
      console.error('Delete Address Error:', error);
      return res.status(500).json({ success: false, message: 'Failed to delete address.' });
    }
  }
};

module.exports = AuthController;
