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

// Reports with real reservation data
router.get('/reports', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.getReportsData());
    }

    const now = new Date();
    const dailyBookings = [];

    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(now);
      day.setDate(now.getDate() - i);
      const key = day.toISOString().split('T')[0];
      const count = await Reservation.countDocuments({ date: key, status: { $ne: 'Cancelled' } });
      dailyBookings.push({
        date: key,
        label: day.toLocaleDateString('en-US', { weekday: 'short' }),
        count,
      });
    }

    const reservations = await Reservation.find({ status: { $ne: 'Cancelled' } }).select('timeSlot tableId');
    const peakHoursMap = {};
    reservations.forEach((reservation) => {
      peakHoursMap[reservation.timeSlot] = (peakHoursMap[reservation.timeSlot] || 0) + 1;
    });

    const peakHours = Object.entries(peakHoursMap)
      .map(([timeSlot, count]) => ({ timeSlot, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const tableUsage = await Reservation.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: '$tableId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const Table = require('../models/Table');
    const topTables = await Promise.all(
      tableUsage.map(async (entry) => {
        const table = await Table.findById(entry._id);
        return {
          tableNumber: table?.tableNumber || 'Unknown',
          zone: table?.zone || '',
          count: entry.count,
        };
      })
    );

    return res.json({ dailyBookings, peakHours, topTables });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Live table occupancy for admin floor view
router.get('/tables/occupancy', protect, admin, async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];

    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.getOccupiedTables(date));
    }

    const Table = require('../models/Table');
    const User = require('../models/User');
    const tables = await Table.find({ isActive: true });
    const reservations = await Reservation.find({
      date,
      status: { $in: ['Confirmed', 'Pending'] },
    }).populate('userId', 'name email');

    const occupied = tables.map((table) => {
      const reservation = reservations.find((candidate) => candidate.tableId.toString() === table._id.toString());
      return {
        ...table.toObject(),
        liveStatus: reservation ? 'Occupied' : table.status,
        reservation: reservation
          ? {
              _id: reservation._id,
              timeSlot: reservation.timeSlot,
              guests: reservation.guests,
              status: reservation.status,
              customerName: reservation.userId?.name || 'Guest',
              customerEmail: reservation.userId?.email || '',
            }
          : null,
      };
    });

    return res.json(occupied);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Customer list with reservation summary
router.get('/customers', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const users = fallbackStore.listUsers().filter((user) => user.role === 'customer');
      const reservations = fallbackStore.listReservations();
      return res.json(
        users.map((user) => {
          const userReservations = reservations.filter((reservation) => reservation.userId?._id === user._id || reservation.userId === user._id);
          const upcoming = userReservations.filter((reservation) => ['Confirmed', 'Pending'].includes(reservation.status));
          return {
            ...user,
            totalBookings: userReservations.length,
            upcomingCount: upcoming.length,
            latestReservation: userReservations[0] || null,
          };
        })
      );
    }

    const User = require('../models/User');
    const users = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
    const enriched = await Promise.all(
      users.map(async (user) => {
        const userReservations = await Reservation.find({ userId: user._id }).populate('tableId').sort({ date: -1, timeSlot: -1 });
        const upcoming = userReservations.filter((reservation) => ['Confirmed', 'Pending'].includes(reservation.status));
        return {
          ...user.toObject(),
          totalBookings: userReservations.length,
          upcomingCount: upcoming.length,
          latestReservation: userReservations[0] || null,
        };
      })
    );

    return res.json(enriched);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
