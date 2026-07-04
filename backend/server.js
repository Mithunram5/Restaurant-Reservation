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
app.use(cors());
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
        { tableNumber: '1', capacity: 2, isActive: true, zone: 'Main Dining', x: 120, y: 120, shape: 'circle', status: 'Available' },
        { tableNumber: '2', capacity: 2, isActive: true, zone: 'Main Dining', x: 120, y: 260, shape: 'circle', status: 'Reserved' },
        { tableNumber: '3', capacity: 4, isActive: true, zone: 'Main Dining', x: 280, y: 120, shape: 'square', status: 'Available' },
        { tableNumber: '4', capacity: 4, isActive: true, zone: 'Patio', x: 280, y: 260, shape: 'square', status: 'Available' },
        { tableNumber: '5', capacity: 6, isActive: true, zone: 'Private Room', x: 480, y: 190, shape: 'circle', status: 'Available' },
        { tableNumber: '6', capacity: 8, isActive: true, zone: 'Private Room', x: 620, y: 180, shape: 'square', status: 'Reserved' }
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

// Routes
const authRoutes = require('./routes/authRoutes');
const tableRoutes = require('./routes/tableRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const waitlistRoutes = require('./routes/waitlistRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/waitlist', waitlistRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('Restaurant Reservation API');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Something went wrong!' });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
