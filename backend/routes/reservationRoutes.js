const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const OperatingHours = require('../models/OperatingHours');
const { protect } = require('../middlewares/authMiddleware');

// Helper to check operating hours
const checkOperatingHours = async (date, timeSlot) => {
  let hours = await OperatingHours.findOne({ date });
  if (!hours) {
    hours = await OperatingHours.findOne({ date: 'default' });
  }
  if (!hours || hours.isClosed) return false;
  return timeSlot >= hours.openTime && timeSlot < hours.closeTime;
};

// Create a reservation
router.post('/', protect, async (req, res) => {
  try {
    const { date, timeSlot, guests } = req.body;
    
    // Check operating hours
    const isOpen = await checkOperatingHours(date, timeSlot);
    if (!isOpen) {
      return res.status(400).json({ message: 'Restaurant is closed or slot is outside operating hours' });
    }

    // Find available table
    const allTables = await Table.find({ isActive: true, capacity: { $gte: guests } }).sort({ capacity: 1 });
    if (allTables.length === 0) {
      return res.status(400).json({ message: 'No table large enough for this party size' });
    }

    // Check for overlapping reservations
    const existingReservations = await Reservation.find({ date, timeSlot, status: 'Confirmed' });
    const reservedTableIds = existingReservations.map(r => r.tableId.toString());

    const availableTable = allTables.find(t => !reservedTableIds.includes(t._id.toString()));

    if (!availableTable) {
      return res.status(400).json({ message: 'No available tables for this time slot. Please join the waitlist.' });
    }

    const reservation = new Reservation({
      userId: req.user._id,
      tableId: availableTable._id,
      date,
      timeSlot,
      guests,
      status: 'Confirmed'
    });

    await reservation.save();
    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's own reservations
router.get('/my-reservations', protect, async (req, res) => {
  try {
    const reservations = await Reservation.find({ userId: req.user._id }).populate('tableId');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cancel reservation (User can cancel their own)
router.delete('/:id', protect, async (req, res) => {
  try {
    const reservation = await Reservation.findOne({ _id: req.params.id, userId: req.user._id });
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });
    
    reservation.status = 'Cancelled';
    await reservation.save();

    // Promote waitlist logic
    const Waitlist = require('../models/Waitlist');
    const waitingEntry = await Waitlist.findOne({ 
      date: reservation.date, 
      timeSlot: reservation.timeSlot, 
      status: 'Waiting',
      guests: { $lte: reservation.tableId.capacity } // Can fit on the freed table
    }).sort({ createdAt: 1 }); // First come first serve

    if (waitingEntry) {
      // Create a new reservation for the waitlisted user
      const newRes = new Reservation({
        userId: waitingEntry.userId,
        tableId: reservation.tableId._id,
        date: reservation.date,
        timeSlot: reservation.timeSlot,
        guests: waitingEntry.guests,
        status: 'Confirmed'
      });
      await newRes.save();

      // Mark waitlist entry as Promoted
      waitingEntry.status = 'Promoted';
      await waitingEntry.save();
    }

    res.json({ message: 'Reservation cancelled, waitlist processed if applicable' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
