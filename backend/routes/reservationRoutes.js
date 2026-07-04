const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const OperatingHours = require('../models/OperatingHours');
const { protect } = require('../middlewares/authMiddleware');
const fallbackStore = require('../utils/fallbackStore');

// Helper to check operating hours
const checkOperatingHours = async (date, timeSlot) => {
  if (fallbackStore.isFallbackMode()) {
    return fallbackStore.isOperatingHoursOpen(date, timeSlot);
  }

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
    const { date, timeSlot: bodyTimeSlot, time: bodyTime, guests, notes } = req.body;
    const timeSlot = bodyTimeSlot || bodyTime;

    if (!date || !timeSlot || typeof guests !== 'number' || guests < 1) {
      return res.status(400).json({ message: 'Missing required fields: date, timeSlot (or time), guests' });
    }

    const isOpen = await checkOperatingHours(date, timeSlot);
    if (!isOpen) {
      return res.status(400).json({ message: 'Restaurant is closed or slot is outside operating hours' });
    }

    if (fallbackStore.isFallbackMode()) {
      const result = fallbackStore.reserveTable({ userId: req.user._id, date, timeSlot, guests, notes });
      if (!result.ok) {
        return res.status(400).json({ message: result.error });
      }
      return res.status(201).json(result.reservation);
    }

    const allTables = await Table.find({ isActive: true, capacity: { $gte: guests } }).sort({ capacity: 1 });
    if (allTables.length === 0) {
      return res.status(400).json({ message: 'No table large enough for this party size' });
    }

    const existingReservations = await Reservation.find({ date, timeSlot, status: 'Confirmed' });
    const reservedTableIds = new Set(existingReservations.map((reservation) => reservation.tableId.toString()));

    const availableTable = allTables.find((table) => !reservedTableIds.has(table._id.toString()));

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
    return res.status(201).json(reservation);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get user's own reservations
router.get('/my-reservations', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.listReservations({ userId: req.user._id }));
    }

    const reservations = await Reservation.find({ userId: req.user._id }).populate('tableId');
    return res.json(reservations);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Live availability lookup for customer booking
router.get('/availability', protect, async (req, res) => {
  try {
    const { date, timeSlot, guests: guestsParam } = req.query;
    const guests = Number(guestsParam);

    if (!date || !timeSlot || Number.isNaN(guests) || guests < 1) {
      return res.status(400).json({ message: 'date, timeSlot, and guests are required' });
    }

    const isOpen = await checkOperatingHours(date, timeSlot);
    if (!isOpen) {
      return res.json({ available: false, message: 'This slot is outside operating hours or the restaurant is closed.' });
    }

    if (fallbackStore.isFallbackMode()) {
      const state = fallbackStore.getState();
      const matchingTables = state.tables.filter((table) => table.isActive && table.capacity >= guests);
      const reservedIds = state.reservations
        .filter((reservation) => reservation.date === date && reservation.timeSlot === timeSlot && reservation.status === 'Confirmed')
        .map((reservation) => reservation.tableId);
      const availableTable = matchingTables.find((table) => !reservedIds.includes(table._id));
      if (!availableTable) {
        return res.json({ available: false, message: 'No available tables. Guests may join the waitlist.' });
      }
      return res.json({ available: true, bestFit: { tableNumber: availableTable.tableNumber, capacity: availableTable.capacity }, message: 'Table available for the selected slot.' });
    }

    const allTables = await Table.find({ isActive: true, capacity: { $gte: guests } }).sort({ capacity: 1 });
    const reserved = await Reservation.find({ date, timeSlot, status: 'Confirmed' }).select('tableId');
    const reservedTableIds = new Set(reserved.map((reservation) => reservation.tableId.toString()));
    const availableTable = allTables.find((table) => !reservedTableIds.has(table._id.toString()));

    if (!availableTable) {
      return res.json({ available: false, message: 'No available tables. Guests may join the waitlist.' });
    }

    return res.json({ available: true, bestFit: { tableNumber: availableTable.tableNumber, capacity: availableTable.capacity }, message: 'Table available for the selected slot.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Cancel reservation (User can cancel their own)
router.delete('/:id', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const cancelled = fallbackStore.cancelReservation(req.params.id, req.user._id);
      if (!cancelled) return res.status(404).json({ message: 'Reservation not found' });
      return res.json({ message: 'Reservation cancelled' });
    }

    const reservation = await Reservation.findOne({ _id: req.params.id, userId: req.user._id });
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

    reservation.status = 'Cancelled';
    await reservation.save();
    return res.json({ message: 'Reservation cancelled' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
