const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: { type: String, required: true, unique: true },
  capacity: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
  zone: { type: String, default: 'Zone 1' },
  x: { type: Number, default: 100 },
  y: { type: Number, default: 100 },
  shape: { type: String, enum: ['square', 'circle'], default: 'square' },
  status: { type: String, enum: ['Available', 'Reserved', 'Seated', 'Check Dropped', 'Paid', 'Blocked'], default: 'Available' }
}, { timestamps: true });

module.exports = mongoose.model('Table', tableSchema);

