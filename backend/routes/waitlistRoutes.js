const express = require('express');
const router = express.Router();
const Waitlist = require('../models/Waitlist');
const { protect } = require('../middlewares/authMiddleware');

// Join waitlist
router.post('/', protect, async (req, res) => {
  try {
    const { date, timeSlot, guests } = req.body;
    
    // Simple check if user already in waitlist for this slot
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
    res.status(201).json(waitlistEntry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user waitlist
router.get('/my-waitlist', protect, async (req, res) => {
  try {
    const waitlist = await Waitlist.find({ userId: req.user._id });
    res.json(waitlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Leave waitlist
router.delete('/:id', protect, async (req, res) => {
  try {
    const entry = await Waitlist.findOne({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ message: 'Waitlist entry not found' });
    
    entry.status = 'Cancelled';
    await entry.save();
    res.json({ message: 'Removed from waitlist' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
