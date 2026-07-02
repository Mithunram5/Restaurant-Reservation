const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const OperatingHours = require('../models/OperatingHours');
const { protect, admin } = require('../middlewares/authMiddleware');

// Get all reservations (Admin)
router.get('/reservations', protect, admin, async (req, res) => {
  try {
    const filters = {};
    if (req.query.date) filters.date = req.query.date;
    
    let reservations = await Reservation.find(filters).populate('userId', 'name email history').populate('tableId');
    
    if (req.query.name) {
      reservations = reservations.filter(r => r.userId.name.toLowerCase().includes(req.query.name.toLowerCase()));
    }

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update reservation status (Admin)
router.put('/reservations/:id', protect, admin, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Not found' });
    
    const oldStatus = reservation.status;
    const newStatus = req.body.status;
    reservation.status = newStatus;
    await reservation.save();

    // Update User History if transitioning to Completed or No-Show
    if (oldStatus !== newStatus) {
      const User = require('../models/User');
      const user = await User.findById(reservation.userId);
      if (user) {
        if (newStatus === 'Completed') {
          user.history.completedReservations += 1;
          user.history.totalVisits += 1;
        } else if (newStatus === 'No-Show') {
          user.history.noShows += 1;
        }
        await user.save();
      }
    }

    const updatedRes = await Reservation.findById(req.params.id).populate('userId', 'name email history').populate('tableId');
    res.json(updatedRes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get KPI statistics
router.get('/kpis', protect, admin, async (req, res) => {
  try {
    const totalReservations = await Reservation.countDocuments();
    const today = new Date().toISOString().split('T')[0];
    const todaysBookings = await Reservation.countDocuments({ date: today, status: 'Confirmed' });
    const cancelled = await Reservation.countDocuments({ status: 'Cancelled' });
    
    // Simple occupancy approx:
    // (Assumes 1 table per booking, max slots per day ~10, this is just a quick KPI)
    res.json({
      totalReservations,
      todaysBookings,
      cancelled,
      occupancyPercentage: todaysBookings > 0 ? Math.min(100, todaysBookings * 5) : 0 // Fake metric for now
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Set Operating Hours
router.post('/operating-hours', protect, admin, async (req, res) => {
  try {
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
    res.json(hours);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Operating Hours
router.get('/operating-hours', async (req, res) => {
  try {
    const hours = await OperatingHours.find();
    res.json(hours);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
