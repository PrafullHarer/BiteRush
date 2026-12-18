/**
 * User Model
 * Manages user schema and database operations with MongoDB Atlas.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/database');

const addressSchema = new mongoose.Schema({
  label: { type: String, trim: true, default: 'Home' },
  street: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
  landmark: { type: String, trim: true, default: '' }
}, { _id: true });

const userSchema = new mongoose.Schema({
  fullname: { type: String, required: true, trim: true, minlength: 2 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, trim: true, default: '' },
  savedAddresses: { type: [addressSchema], default: [] },
  lastLoginAt: { type: Date, default: null }
}, { timestamps: true, bufferCommands: false });

const User = mongoose.models.User || mongoose.model('User', userSchema);

const UserModel = {
  findByEmail: async (email) => {
    if (!email) return null;
    await connectDB();
    const cleanEmail = email.toLowerCase().trim();
    return await User.findOne({ email: cleanEmail });
  },

  findById: async (id) => {
    if (!id) return null;
    await connectDB();
    if (mongoose.Types.ObjectId.isValid(id)) {
      return await User.findById(id).select('-password');
    }
    return null;
  },

  create: async ({ fullname, email, passwordHash, phone = '' }) => {
    await connectDB();
    const cleanEmail = email.toLowerCase().trim();
    const user = new User({
      fullname: fullname.trim(),
      email: cleanEmail,
      password: passwordHash,
      phone: phone ? phone.trim() : '',
      lastLoginAt: new Date()
    });
    const saved = await user.save();
    console.log(`[+] User saved in MongoDB: ${saved.email} (${saved._id})`);
    return saved;
  },

  updateLastLogin: async (id) => {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return;
    await connectDB();
    await User.findByIdAndUpdate(id, { lastLoginAt: new Date() });
  },

  updateProfile: async (id, { fullname, phone }) => {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
    await connectDB();
    const updates = {
      fullname: fullname.trim(),
      phone: phone !== undefined ? String(phone).trim() : ''
    };
    return await User.findByIdAndUpdate(id, { $set: updates }, { returnDocument: 'after' }).select('-password');
  },

  getAddresses: async (userId) => {
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) return [];
    await connectDB();
    const user = await User.findById(userId).select('savedAddresses');
    return user && Array.isArray(user.savedAddresses) ? user.savedAddresses : [];
  },

  addAddress: async (userId, addr) => {
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) return null;
    await connectDB();
    const user = await User.findById(userId);
    if (!user) return null;

    const cleanAddr = {
      label: (addr.label || 'Home').trim(),
      street: addr.street.trim(),
      city: addr.city.trim(),
      pincode: addr.pincode.trim(),
      landmark: (addr.landmark || '').trim()
    };

    const exists = user.savedAddresses.some(
      (a) =>
        a.street.toLowerCase() === cleanAddr.street.toLowerCase() &&
        a.pincode === cleanAddr.pincode
    );

    if (!exists) {
      user.savedAddresses.push(cleanAddr);
      await user.save();
    }
    return user.savedAddresses;
  },

  deleteAddress: async (userId, addressId) => {
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) return [];
    await connectDB();
    const user = await User.findById(userId);
    if (!user) return [];
    user.savedAddresses = user.savedAddresses.filter(
      (a) => String(a._id) !== String(addressId)
    );
    await user.save();
    return user.savedAddresses;
  },

  seedDemoUser: async () => {
    try {
      await connectDB();
      const demoEmail = 'demo@example.com';
      const existing = await User.findOne({ email: demoEmail });
      if (!existing) {
        const passwordHash = bcrypt.hashSync('password123', 10);
        await User.create({ fullname: 'Demo User', email: demoEmail, password: passwordHash });
        console.log('[+] Demo Account Ready in MongoDB -> demo@example.com | password123');
      }
    } catch (err) {
      console.warn('Demo user seed check:', err.message);
    }
  }
};

module.exports = UserModel;
