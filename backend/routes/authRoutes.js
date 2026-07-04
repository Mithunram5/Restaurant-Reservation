const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middlewares/authMiddleware');
const fallbackStore = require('../utils/fallbackStore');

const jwtSecret = process.env.JWT_SECRET || 'dev-secret';

// Register user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    if (fallbackStore.isFallbackMode()) {
      const existingUser = fallbackStore.findUserByEmail(email);
      if (existingUser) return res.status(400).json({ message: 'User already exists' });

      const count = fallbackStore.getState().users.length;
      const role = count === 0 ? 'admin' : 'customer';
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = fallbackStore.createUser({ name, email, password: hashedPassword, role });
      const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '30d' });
      return res.status(201).json({ ...user, token });
    }

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const count = await User.countDocuments();
    const role = count === 0 ? 'admin' : 'customer';

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashedPassword, role });
    await user.save();

    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '30d' });
    return res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role, token });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (fallbackStore.isFallbackMode()) {
      const user = fallbackStore.findUserByEmail(email);
      if (user?.isActive === false) {
        return res.status(403).json({ message: 'This account has been disabled.' });
      }
      if (user && fallbackStore.verifyPassword(password, user.password)) {
        const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '30d' });
        return res.json({ ...user, token });
      }

      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = await User.findOne({ email });

    if (user?.isActive === false) {
      return res.status(403).json({ message: 'This account has been disabled.' });
    }

    if (user && (await bcrypt.compare(password, user.password))) {
      const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '30d' });
      return res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, token });
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Get user profile
router.get('/profile', protect, async (req, res) => {
  return res.json(req.user);
});

module.exports = router;
