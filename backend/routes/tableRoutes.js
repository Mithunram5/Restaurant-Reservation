const express = require('express');
const router = express.Router();
const Table = require('../models/Table');
const { protect, admin } = require('../middlewares/authMiddleware');
const fallbackStore = require('../utils/fallbackStore');

// Get all tables
router.get('/', protect, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      return res.json(fallbackStore.listTables());
    }

    const tables = await Table.find({ isActive: true });
    return res.json(tables);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Add a table (Admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const table = fallbackStore.createTable(req.body);
      return res.status(201).json(table);
    }

    const { tableNumber, capacity, zone, x, y, shape, status } = req.body;
    const table = new Table({ tableNumber, capacity, zone, x, y, shape, status });
    await table.save();
    return res.status(201).json(table);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Update a table
router.put('/:id', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const table = fallbackStore.updateTable(req.params.id, req.body);
      return table ? res.json(table) : res.status(404).json({ message: 'Table not found' });
    }

    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json(table);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Delete (deactivate) a table
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const table = fallbackStore.deleteTable(req.params.id);
      return table ? res.json({ message: 'Table removed' }) : res.status(404).json({ message: 'Table not found' });
    }

    const table = await Table.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    return res.json({ message: 'Table removed' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
