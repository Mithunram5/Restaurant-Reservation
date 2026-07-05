const express = require('express');
const router = express.Router();
const Table = require('../models/Table');
const { protect, admin } = require('../middlewares/authMiddleware');
const fallbackStore = require('../utils/fallbackStore');

router.get('/', protect, async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true' && req.user?.role === 'admin';

    if (fallbackStore.isFallbackMode()) {
      const tables = fallbackStore.listTables();
      return res.json(includeInactive ? tables : tables.filter((table) => table.isActive));
    }

    const filter = includeInactive ? {} : { isActive: true };
    const tables = await Table.find(filter).sort({ tableNumber: 1 });
    return res.json(tables);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const table = fallbackStore.createTable(req.body);
      return res.status(201).json(table);
    }

    const { tableNumber, capacity, zone, status } = req.body;
    const table = new Table({
      tableNumber,
      capacity,
      zone: zone || 'Main Hall',
      status: status || 'Active',
    });
    await table.save();
    return res.status(201).json(table);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const table = fallbackStore.updateTable(req.params.id, req.body);
      return table ? res.json(table) : res.status(404).json({ message: 'Table not found' });
    }

    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return table ? res.json(table) : res.status(404).json({ message: 'Table not found' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, admin, async (req, res) => {
  try {
    if (fallbackStore.isFallbackMode()) {
      const table = fallbackStore.deleteTable(req.params.id);
      return table ? res.json({ message: 'Table removed' }) : res.status(404).json({ message: 'Table not found' });
    }

    await Table.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    return res.json({ message: 'Table removed' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
