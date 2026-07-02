const mongoose = require('mongoose');

const waitlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  timeSlot: { type: String, required: true }, // Format: HH:mm
  guests: { type: Number, required: true },
  status: { type: String, enum: ['Waiting', 'Promoted', 'Cancelled'], default: 'Waiting' }
}, { timestamps: true });

module.exports = mongoose.model('Waitlist', waitlistSchema);
