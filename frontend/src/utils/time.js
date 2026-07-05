const formatDisplayTime = (timeSlot) => {
  if (!timeSlot) return '';
  const [hours, minutes] = timeSlot.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return minutes === 0 ? `${displayHour}:00 ${period}` : `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
};

const formatReservationDate = (date, timeSlot) => {
  const dateObj = new Date(`${date}T12:00:00`);
  const dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' });
  return `${dayLabel} at ${formatDisplayTime(timeSlot)}`;
};

export { formatDisplayTime, formatReservationDate };
