const express = require('express');
const router = express.Router();
const Waitlist = require('../models/Waitlist');
const { protect } = require('../middlewares/authMiddleware');
const fallbackStore = require('../utils/fallbackStore');

// Join waitlist
router.post('/', protect, async (req, res) => {
  try {
    const { date, timeSlot, guests } = req.body;

    if (fallbackStore.isFallbackMode()) {
      const result = fallbackStore.createWaitlistEntry({ userId: req.user._id, date, timeSlot, guests });
      if (!result.ok) {
        return res.status(400).json({ message: result.error });
      }
      return res.status(201).json(result.entry);
    }

    const existing = await Waitlist.findOne({ userId: req.user._id, date, timeSlot, status: 'Waiting' });
    if (existing) {
      return res.status(400).json({ message: 'You are already on the waitlist for this slot' });
    }

    const waitlistEntry = new Waitlist({
      userId: req.user._id,
      date,
      timeSlot,
      guests
    });

    await waitlistEntry.save();
    return res.status(201).json(waitlistEntry);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get waitlist entries
router.get('/', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const entries = req.user.role === 'admin' ? fallbackStore.listWaitlist() : fallbackStore.listWaitlist(req.user._id);
      return res.json(entries);
    }

    const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const waitlist = await Waitlist.find(query).populate('userId', 'name email');
    return res.json(waitlist);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Leave waitlist
router.delete('/:id', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const entry = fallbackStore.cancelWaitlistEntry(req.params.id, req.user.role === 'admin' ? null : req.user._id);
      if (!entry) return res.status(404).json({ message: 'Waitlist entry not found' });
      return res.json({ message: 'Removed from waitlist' });
    }

    const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, userId: req.user._id };
    const entry = await Waitlist.findOne(query);
    if (!entry) return res.status(404).json({ message: 'Waitlist entry not found' });

    entry.status = 'Cancelled';
    await entry.save();
    return res.json({ message: 'Removed from waitlist' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Leave waitlist
router.delete('/:id', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const entry = fallbackStore.cancelWaitlistEntry(req.params.id, req.user._id);
      if (!entry) return res.status(404).json({ message: 'Waitlist entry not found' });
      return res.json({ message: 'Removed from waitlist' });
    }

    const entry = await Waitlist.findOne({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ message: 'Waitlist entry not found' });

    entry.status = 'Cancelled';
    await entry.save();
    return res.json({ message: 'Removed from waitlist' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
