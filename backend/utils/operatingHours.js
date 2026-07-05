const OperatingHours = require('../models/OperatingHours');
const fallbackStore = require('./fallbackStore');
const { generateTimeSlots, isSlotPast } = require('./timeSlots');

const getHoursForDate = async (date) => {
  if (fallbackStore.isFallbackMode()) {
    const hours = fallbackStore.listOperatingHours();
    return hours.find((entry) => entry.date === date) || hours.find((entry) => entry.date === 'default') || null;
  }

  let hours = await OperatingHours.findOne({ date });
  if (!hours) {
    hours = await OperatingHours.findOne({ date: 'default' });
  }
  return hours;
};

const isWithinOperatingHours = async (date, timeSlot) => {
  if (fallbackStore.isFallbackMode()) {
    return fallbackStore.isOperatingHoursOpen(date, timeSlot);
  }

  const hours = await getHoursForDate(date);
  if (!hours || hours.isClosed) return false;
  return timeSlot >= hours.openTime && timeSlot < hours.closeTime;
};

const getAvailableSlotsForDate = async (date) => {
  const hours = await getHoursForDate(date);

  if (!hours || hours.isClosed) {
    return { slots: [], isClosed: true, openTime: null, closeTime: null };
  }

  const allSlots = generateTimeSlots(hours.openTime, hours.closeTime, 30);
  const slots = allSlots.filter((slot) => !isSlotPast(date, slot));

  return {
    slots,
    isClosed: false,
    openTime: hours.openTime,
    closeTime: hours.closeTime,
  };
};

module.exports = {
  getHoursForDate,
  isWithinOperatingHours,
  getAvailableSlotsForDate,
};
