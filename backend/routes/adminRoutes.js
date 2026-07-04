const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const OperatingHours = require('../models/OperatingHours');
const { protect, admin } = require('../middlewares/authMiddleware');
const fallbackStore = require('../utils/fallbackStore');

// Get all reservations (Admin)
router.get('/reservations', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const reservations = fallbackStore.listReservations({ date: req.query.date || null });
      const filtered = req.query.name
        ? reservations.filter((reservation) => reservation.userId?.name?.toLowerCase().includes(req.query.name.toLowerCase()))
        : reservations;
      return res.json(filtered);
    }

    const filters = {};
    if (req.query.date) filters.date = req.query.date;

    let reservations = await Reservation.find(filters).populate('userId', 'name email history').populate('tableId');

    if (req.query.name) {
      reservations = reservations.filter((reservation) => reservation.userId.name.toLowerCase().includes(req.query.name.toLowerCase()));
    }

    return res.json(reservations);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get a single reservation (Admin)
router.get('/reservations/:id', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const reservation = fallbackStore.getReservationById(req.params.id);
      if (!reservation) return res.status(404).json({ message: 'Not found' });
      return res.json(reservation);
    }

    const reservation = await Reservation.findById(req.params.id).populate('userId', 'name email history').populate('tableId');
    if (!reservation) return res.status(404).json({ message: 'Not found' });
    return res.json(reservation);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Update reservation status (Admin)
router.put('/reservations/:id', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const updatedReservation = fallbackStore.updateReservationStatus(req.params.id, req.body.status);
      if (!updatedReservation) return res.status(404).json({ message: 'Not found' });
      return res.json(updatedReservation);
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Not found' });

    reservation.status = req.body.status;
    await reservation.save();

    const updatedRes = await Reservation.findById(req.params.id).populate('userId', 'name email history').populate('tableId');
    return res.json(updatedRes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get KPI statistics
router.get('/kpis', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.getDashboardStats());
    }

    const totalReservations = await Reservation.countDocuments();
    const today = new Date().toISOString().split('T')[0];
    const todaysBookings = await Reservation.countDocuments({ date: today, status: 'Confirmed' });
    const cancelled = await Reservation.countDocuments({ status: 'Cancelled' });

    const activeTables = await (require('../models/Table')).find({ isActive: true });
    const totalCapacity = activeTables.reduce((sum, table) => sum + table.capacity, 0);

    const todaysConfirmed = await Reservation.find({ date: today, status: 'Confirmed' }).populate('tableId');
    const reservedCapacity = todaysConfirmed.reduce((sum, reservation) => sum + (reservation.tableId?.capacity || 0), 0);

    const occupancyPercentage = totalCapacity > 0
      ? Math.round(Math.min(100, (reservedCapacity / totalCapacity) * 100))
      : 0;

    return res.json({
      totalReservations,
      todaysBookings,
      cancelled,
      occupancyPercentage
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Manage users (Admin)
router.get('/users', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.listUsers());
    }

    const users = await (require('../models/User')).find().select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.patch('/users/:id', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const updatedUser = fallbackStore.updateUser(req.params.id, req.body);
      if (!updatedUser) return res.status(404).json({ message: 'User not found' });
      return res.json(updatedUser);
    }

    const User = require('../models/User');
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!updatedUser) return res.status(404).json({ message: 'User not found' });
    return res.json(updatedUser);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Set Operating Hours
router.post('/operating-hours', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const hours = fallbackStore.upsertOperatingHours(req.body);
      return res.json(hours);
    }

    const { date, openTime, closeTime, isClosed } = req.body;
    let hours = await OperatingHours.findOne({ date });
    if (hours) {
      hours.openTime = openTime;
      hours.closeTime = closeTime;
      hours.isClosed = isClosed;
      await hours.save();
    } else {
      hours = new OperatingHours(req.body);
      await hours.save();
    }
    return res.json(hours);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get Operating Hours
router.get('/operating-hours', async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.listOperatingHours());
    }

    const hours = await OperatingHours.find();
    return res.json(hours);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
