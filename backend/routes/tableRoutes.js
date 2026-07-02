const express = require('express');
const router = express.Router();
const Table = require('../models/Table');
const { protect, admin } = require('../middlewares/authMiddleware');

// Get all tables
router.get('/', protect, async (req, res) => {
  try {
    const tables = await Table.find({ isActive: true });
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a table (Admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const { tableNumber, capacity, zone, x, y, shape, status } = req.body;
    const table = new Table({ tableNumber, capacity, zone, x, y, shape, status });
    await table.save();
    res.status(201).json(table);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a table
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(table);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete (deactivate) a table
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    res.json({ message: 'Table removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
