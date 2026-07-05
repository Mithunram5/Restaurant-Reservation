const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { protect } = require('../middlewares/authMiddleware');
const fallbackStore = require('../utils/fallbackStore');
const { isWithinOperatingHours, getAvailableSlotsForDate } = require('../utils/operatingHours');
const { isSlotPast } = require('../utils/timeSlots');

const BLOCKING_STATUSES = ['Confirmed', 'Pending'];

const findAvailableTable = async (date, timeSlot, guests) => {
  if (fallbackStore.isFallbackMode()) {
    const state = fallbackStore.getState();
    const matchingTables = state.tables.filter((table) => table.isActive && table.capacity >= guests);
    const reservedIds = state.reservations
      .filter((reservation) => reservation.date === date && reservation.timeSlot === timeSlot && BLOCKING_STATUSES.includes(reservation.status))
      .map((reservation) => reservation.tableId);
    return matchingTables.find((table) => !reservedIds.includes(table._id)) || null;
  }

  const allTables = await Table.find({ isActive: true, capacity: { $gte: guests } }).sort({ capacity: 1 });
  const existingReservations = await Reservation.find({ date, timeSlot, status: { $in: BLOCKING_STATUSES } });
  const reservedTableIds = new Set(existingReservations.map((reservation) => reservation.tableId.toString()));
  return allTables.find((table) => !reservedTableIds.has(table._id.toString())) || null;
};

router.get('/time-slots', protect, async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: 'date is required' });
    }

    const result = await getAvailableSlotsForDate(date);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { date, timeSlot: bodyTimeSlot, time: bodyTime, guests, notes } = req.body;
    const timeSlot = bodyTimeSlot || bodyTime;

    if (!date || !timeSlot || typeof guests !== 'number' || guests < 1) {
      return res.status(400).json({ message: 'Missing required fields: date, timeSlot (or time), guests' });
    }

    if (isSlotPast(date, timeSlot)) {
      return res.status(400).json({ message: 'This time slot has already passed and cannot be booked.' });
    }

    const isOpen = await isWithinOperatingHours(date, timeSlot);
    if (!isOpen) {
      return res.status(400).json({ message: 'Restaurant is closed or slot is outside operating hours.' });
    }

    if (fallbackStore.isFallbackMode()) {
      const result = fallbackStore.reserveTable({ userId: req.user._id, date, timeSlot, guests, notes });
      if (!result.ok) {
        return res.status(400).json({ message: result.error });
      }
      return res.status(201).json(result.reservation);
    }

    const availableTable = await findAvailableTable(date, timeSlot, guests);
    if (!availableTable) {
      return res.status(400).json({ message: 'No tables available for this time. Please choose another slot.' });
    }

    const reservation = new Reservation({
      userId: req.user._id,
      tableId: availableTable._id,
      date,
      timeSlot,
      guests,
      notes: notes || '',
      status: 'Confirmed',
    });

    await reservation.save();
    const populated = await Reservation.findById(reservation._id).populate('tableId');
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get('/my-reservations', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.listReservations({ userId: req.user._id }));
    }

    const reservations = await Reservation.find({ userId: req.user._id }).populate('tableId').sort({ date: -1, timeSlot: -1 });
    return res.json(reservations);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get('/availability', protect, async (req, res) => {
  try {
    const { date, timeSlot, guests: guestsParam } = req.query;
    const guests = Number(guestsParam);

    if (!date || !timeSlot || Number.isNaN(guests) || guests < 1) {
      return res.status(400).json({ message: 'date, timeSlot, and guests are required' });
    }

    if (isSlotPast(date, timeSlot)) {
      return res.json({ available: false, message: 'This time slot has already passed.' });
    }

    const isOpen = await isWithinOperatingHours(date, timeSlot);
    if (!isOpen) {
      return res.json({ available: false, message: 'Restaurant is closed or this slot is outside operating hours.' });
    }

    const availableTable = await findAvailableTable(date, timeSlot, guests);
    if (!availableTable) {
      return res.json({ available: false, message: 'No tables available for this time. Try another slot.' });
    }

    return res.json({
      available: true,
      bestFit: {
        tableNumber: availableTable.tableNumber,
        capacity: availableTable.capacity,
        zone: availableTable.zone,
      },
      message: 'Table available',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const cancelled = fallbackStore.cancelReservation(req.params.id, req.user._id);
      if (!cancelled) return res.status(404).json({ message: 'Reservation not found' });
      return res.json({ message: 'Reservation cancelled' });
    }

    const reservation = await Reservation.findOne({ _id: req.params.id, userId: req.user._id });
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

    if (reservation.status === 'Completed') {
      return res.status(400).json({ message: 'Completed reservations cannot be cancelled.' });
    }

    reservation.status = 'Cancelled';
    await reservation.save();
    return res.json({ message: 'Reservation cancelled' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
