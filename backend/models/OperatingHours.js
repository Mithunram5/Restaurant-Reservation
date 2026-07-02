const mongoose = require('mongoose');

const operatingHoursSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true }, // 'default' or specific date 'YYYY-MM-DD'
  openTime: { type: String, required: true }, // Format: HH:mm (e.g., '11:00')
  closeTime: { type: String, required: true }, // Format: HH:mm (e.g., '22:00')
  isClosed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('OperatingHours', operatingHoursSchema);
