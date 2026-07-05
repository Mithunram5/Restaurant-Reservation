const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const fallbackStore = require('./utils/fallbackStore');
const User = require('./models/User');
const Table = require('./models/Table');
const OperatingHours = require('./models/OperatingHours');

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(null, true);
  },
  credentials: true,
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;

const connectDatabase = async () => {
  if (!process.env.MONGO_URI) {
    fallbackStore.ensureSeeded();
    console.log('No MONGO_URI configured, using fallback store');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.log('MongoDB unavailable, using fallback store:', error.message);
    fallbackStore.ensureSeeded();
  }
};

const seedDefaultData = async () => {
  if (!process.env.MONGO_URI || mongoose.connection.readyState !== 1) {
    return;
  }

  try {
    const existingAdmin = await User.findOne({ email: 'admin@restaurant.com' });
    const existingCustomer = await User.findOne({ email: 'customer@restaurant.com' });
    const passwordHash = await bcrypt.hash('password123', 10);

    if (!existingAdmin) {
      await User.create({ name: 'Ava Manager', email: 'admin@restaurant.com', password: passwordHash, role: 'admin', isActive: true });
    }

    if (!existingCustomer) {
      await User.create({ name: 'Jordan Lee', email: 'customer@restaurant.com', password: passwordHash, role: 'customer', isActive: true });
    }

    const tableCount = await Table.countDocuments();
    if (tableCount === 0) {
      await Table.create([
        { tableNumber: 'T1', capacity: 2, isActive: true, zone: 'Window', status: 'Active' },
        { tableNumber: 'T2', capacity: 2, isActive: true, zone: 'Window', status: 'Active' },
        { tableNumber: 'T3', capacity: 4, isActive: true, zone: 'Main Hall', status: 'Active' },
        { tableNumber: 'T4', capacity: 4, isActive: true, zone: 'Main Hall', status: 'Active' },
        { tableNumber: 'T5', capacity: 6, isActive: true, zone: 'Private', status: 'Active' },
        { tableNumber: 'T10', capacity: 10, isActive: true, zone: 'Private', status: 'Active' },
      ]);
    }

    const operatingHoursCount = await OperatingHours.countDocuments();
    if (operatingHoursCount === 0) {
      await OperatingHours.create({ date: 'default', openTime: '11:00', closeTime: '22:00', isClosed: false });
    }

    console.log('Seeded default users, tables, and hours');
  } catch (error) {
    console.error('Seed initialization failed:', error.message);
  }
};

connectDatabase().then(() => {
  if (mongoose.connection.readyState === 1) {
    seedDefaultData();
  }
});

const authRoutes = require('./routes/authRoutes');
const tableRoutes = require('./routes/tableRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Tavola Restaurant Reservation API', status: 'ok' });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'fallback',
    timestamp: new Date().toISOString(),
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Something went wrong!' });
});

app.listen(PORT, () => console.log(`Tavola API running on port ${PORT}`));
