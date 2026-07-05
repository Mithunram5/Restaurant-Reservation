const parseTime = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const formatTime = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const generateTimeSlots = (openTime, closeTime, intervalMinutes = 30) => {
  const start = parseTime(openTime);
  const end = parseTime(closeTime);
  const slots = [];

  for (let current = start; current < end; current += intervalMinutes) {
    slots.push(formatTime(current));
  }

  return slots;
};

const isSlotPast = (date, timeSlot) => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  if (date < today) return true;
  if (date > today) return false;

  const [hours, minutes] = timeSlot.split(':').map(Number);
  const slotDate = new Date(now);
  slotDate.setHours(hours, minutes, 0, 0);
  return slotDate <= now;
};

const formatDisplayTime = (timeSlot) => {
  const [hours, minutes] = timeSlot.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return minutes === 0 ? `${displayHour}:00 ${period}` : `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
};

module.exports = {
  generateTimeSlots,
  isSlotPast,
  formatDisplayTime,
  parseTime,
  formatTime,
};
