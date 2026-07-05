const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const mongoose = require('mongoose');

const buildId = () => crypto.randomUUID();

const createSeedTables = () => [
  { _id: buildId(), tableNumber: 'T1', capacity: 2, isActive: true, zone: 'Window', x: 120, y: 120, shape: 'circle', status: 'Active' },
  { _id: buildId(), tableNumber: 'T2', capacity: 2, isActive: true, zone: 'Window', x: 120, y: 260, shape: 'circle', status: 'Active' },
  { _id: buildId(), tableNumber: 'T3', capacity: 4, isActive: true, zone: 'Main Hall', x: 280, y: 120, shape: 'square', status: 'Active' },
  { _id: buildId(), tableNumber: 'T4', capacity: 4, isActive: true, zone: 'Main Hall', x: 280, y: 260, shape: 'square', status: 'Active' },
  { _id: buildId(), tableNumber: 'T5', capacity: 6, isActive: true, zone: 'Private', x: 480, y: 190, shape: 'circle', status: 'Active' },
  { _id: buildId(), tableNumber: 'T10', capacity: 10, isActive: true, zone: 'Private', x: 620, y: 180, shape: 'square', status: 'Active' },
];

let state = null;

const ensureSeeded = () => {
  if (state) return state;

  state = {
    users: [],
    tables: createSeedTables(),
    reservations: [],
    waitlist: [],
    operatingHours: [{ _id: buildId(), date: 'default', openTime: '11:00', closeTime: '22:00', isClosed: false }]
  };

  const passwordHash = bcrypt.hashSync('password123', 10);
  state.users.push({
    _id: buildId(),
    name: 'Ava Manager',
    email: 'admin@restaurant.com',
    password: passwordHash,
    role: 'admin',
    isActive: true,
    history: { totalVisits: 0, completedReservations: 0, noShows: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  state.users.push({
    _id: buildId(),
    name: 'Jordan Lee',
    email: 'customer@restaurant.com',
    password: passwordHash,
    role: 'customer',
    isActive: true,
    history: { totalVisits: 3, completedReservations: 2, noShows: 1 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  return state;
};

const resetStateToSeed = () => {
  state = null;
  return ensureSeeded();
};

const getState = () => ensureSeeded();

const isFallbackMode = () => !process.env.MONGO_URI || mongoose.connection.readyState !== 1;

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive !== false,
  history: user.history,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

const sanitizeTable = (table) => ({
  _id: table._id,
  tableNumber: table.tableNumber,
  capacity: table.capacity,
  isActive: table.isActive,
  zone: table.zone,
  x: table.x,
  y: table.y,
  shape: table.shape,
  status: table.status,
  createdAt: table.createdAt,
  updatedAt: table.updatedAt
});

const serializeReservation = (reservation) => {
  const stateSnapshot = getState();
  const user = stateSnapshot.users.find((candidate) => candidate._id === reservation.userId);
  const table = stateSnapshot.tables.find((candidate) => candidate._id === reservation.tableId);
  return {
    ...reservation,
    userId: user ? sanitizeUser(user) : null,
    tableId: table ? sanitizeTable(table) : null
  };
};

const findUserByEmail = (email) => {
  const stateSnapshot = getState();
  return stateSnapshot.users.find((user) => user.email === email) || null;
};

const findUserById = (id) => {
  const stateSnapshot = getState();
  return stateSnapshot.users.find((user) => user._id === id) || null;
};

const createUser = ({ name, email, password, role = 'customer', isActive = true }) => {
  const stateSnapshot = getState();
  const user = {
    _id: buildId(),
    name,
    email,
    password,
    role,
    isActive,
    history: { totalVisits: 0, completedReservations: 0, noShows: 0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  stateSnapshot.users.push(user);
  return sanitizeUser(user);
};

const verifyPassword = (candidatePassword, hashedPassword) => bcrypt.compareSync(candidatePassword, hashedPassword);

const listUsers = () => getState().users.map(sanitizeUser);

const updateUser = (id, updates) => {
  const stateSnapshot = getState();
  const user = stateSnapshot.users.find((candidate) => candidate._id === id);
  if (!user) return null;
  Object.assign(user, updates, { updatedAt: new Date().toISOString() });
  return sanitizeUser(user);
};

const listTables = () => getState().tables.filter((table) => table.isActive).map(sanitizeTable);

const createTable = (tableData) => {
  const stateSnapshot = getState();
  const table = {
    _id: buildId(),
    tableNumber: tableData.tableNumber,
    capacity: Number(tableData.capacity),
    isActive: tableData.isActive !== false,
    zone: tableData.zone || 'Main Dining',
    x: tableData.x || 100,
    y: tableData.y || 100,
    shape: tableData.shape || 'square',
    status: tableData.status || 'Available',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  stateSnapshot.tables.push(table);
  return sanitizeTable(table);
};

const updateTable = (id, updates) => {
  const stateSnapshot = getState();
  const table = stateSnapshot.tables.find((candidate) => candidate._id === id);
  if (!table) return null;
  Object.assign(table, updates, { updatedAt: new Date().toISOString() });
  return sanitizeTable(table);
};

const deleteTable = (id) => {
  const stateSnapshot = getState();
  const table = stateSnapshot.tables.find((candidate) => candidate._id === id);
  if (!table) return null;
  table.isActive = false;
  table.updatedAt = new Date().toISOString();
  return sanitizeTable(table);
};

const isOperatingHoursOpen = (date, timeSlot) => {
  const stateSnapshot = getState();
  const hours = stateSnapshot.operatingHours.find((candidate) => candidate.date === date) || stateSnapshot.operatingHours.find((candidate) => candidate.date === 'default');
  if (!hours || hours.isClosed) return false;
  return timeSlot >= hours.openTime && timeSlot < hours.closeTime;
};

const listOperatingHours = () => getState().operatingHours;

const upsertOperatingHours = ({ date, openTime, closeTime, isClosed }) => {
  const stateSnapshot = getState();
  const hours = stateSnapshot.operatingHours.find((candidate) => candidate.date === date);
  if (hours) {
    Object.assign(hours, { openTime, closeTime, isClosed, updatedAt: new Date().toISOString() });
    return hours;
  }
  const created = { _id: buildId(), date, openTime, closeTime, isClosed, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  stateSnapshot.operatingHours.push(created);
  return created;
};

const createReservation = ({ userId, tableId, date, timeSlot, guests, notes = '', status = 'Confirmed' }) => {
  const stateSnapshot = getState();
  const table = stateSnapshot.tables.find((candidate) => candidate._id === tableId && candidate.isActive);
  if (!table) return { ok: false, error: 'Table not found.' };
  if (Number(guests) > Number(table.capacity)) return { ok: false, error: 'Party size exceeds table capacity.' };

  const conflict = stateSnapshot.reservations.some((reservation) => reservation.date === date && reservation.timeSlot === timeSlot && reservation.status === 'Confirmed' && reservation.tableId === tableId);
  if (conflict) return { ok: false, error: 'No available tables for this time slot.' };

  const reservation = {
    _id: buildId(),
    userId,
    tableId,
    date,
    timeSlot,
    guests: Number(guests),
    notes,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  stateSnapshot.reservations.push(reservation);
  return { ok: true, reservation: serializeReservation(reservation) };
};

const reserveTable = ({ userId, date, timeSlot, guests, notes = '' }) => {
  const stateSnapshot = getState();
  const tables = stateSnapshot.tables.filter((table) => table.isActive && table.capacity >= guests).sort((a, b) => a.capacity - b.capacity);

  for (const table of tables) {
    const conflict = stateSnapshot.reservations.some((reservation) => reservation.date === date && reservation.timeSlot === timeSlot && reservation.status === 'Confirmed' && reservation.tableId === table._id);
    if (!conflict) {
      return createReservation({ userId, tableId: table._id, date, timeSlot, guests, notes, status: 'Confirmed' });
    }
  }

  return { ok: false, error: 'No available tables for this time slot.' };
};

const listReservations = ({ userId = null, date = null } = {}) => {
  const stateSnapshot = getState();
  return stateSnapshot.reservations
    .filter((reservation) => (userId ? reservation.userId === userId : true))
    .filter((reservation) => (date ? reservation.date === date : true))
    .map(serializeReservation)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const getReservationById = (id) => {
  const stateSnapshot = getState();
  const reservation = stateSnapshot.reservations.find((candidate) => candidate._id === id);
  return reservation ? serializeReservation(reservation) : null;
};

const updateReservationStatus = (id, status) => {
  const stateSnapshot = getState();
  const reservation = stateSnapshot.reservations.find((candidate) => candidate._id === id);
  if (!reservation) return null;
  reservation.status = status;
  reservation.updatedAt = new Date().toISOString();
  return serializeReservation(reservation);
};

const cancelReservation = (id, userId) => {
  const stateSnapshot = getState();
  const reservation = stateSnapshot.reservations.find((candidate) => candidate._id === id && candidate.userId === userId);
  if (!reservation) return null;
  reservation.status = 'Cancelled';
  reservation.updatedAt = new Date().toISOString();
  return serializeReservation(reservation);
};

const createWaitlistEntry = ({ userId, date, timeSlot, guests }) => {
  const stateSnapshot = getState();
  const existing = stateSnapshot.waitlist.find((entry) => entry.userId === userId && entry.date === date && entry.timeSlot === timeSlot && entry.status === 'Waiting');
  if (existing) return { ok: false, error: 'You are already on the waitlist for this slot.' };

  const entry = {
    _id: buildId(),
    userId,
    date,
    timeSlot,
    guests,
    status: 'Waiting',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  stateSnapshot.waitlist.push(entry);
  return { ok: true, entry };
};

const listWaitlist = (userId) => {
  const stateSnapshot = getState();
  return stateSnapshot.waitlist.filter((entry) => (userId ? entry.userId === userId : true));
};

const cancelWaitlistEntry = (id, userId) => {
  const stateSnapshot = getState();
  const entry = stateSnapshot.waitlist.find((candidate) => candidate._id === id && candidate.userId === userId);
  if (!entry) return null;
  entry.status = 'Cancelled';
  entry.updatedAt = new Date().toISOString();
  return entry;
};

const getDashboardStats = () => {
  const stateSnapshot = getState();
  const totalReservations = stateSnapshot.reservations.length;
  const today = new Date().toISOString().split('T')[0];
  const todaysBookings = stateSnapshot.reservations.filter((reservation) => reservation.date === today && ['Confirmed', 'Pending'].includes(reservation.status)).length;
  const cancelled = stateSnapshot.reservations.filter((reservation) => reservation.status === 'Cancelled').length;
  const totalCapacity = stateSnapshot.tables.filter((table) => table.isActive).reduce((sum, table) => sum + table.capacity, 0);
  const todaysConfirmed = stateSnapshot.reservations.filter((reservation) => reservation.date === today && ['Confirmed', 'Pending'].includes(reservation.status));
  const reservedCapacity = todaysConfirmed.reduce((sum, reservation) => sum + (stateSnapshot.tables.find((table) => table._id === reservation.tableId)?.capacity || 0), 0);
  const occupancyPercentage = totalCapacity > 0 ? Math.round(Math.min(100, (reservedCapacity / totalCapacity) * 100)) : 0;

  return {
    totalReservations,
    todaysBookings,
    cancelled,
    occupancyPercentage,
  };
};

const getReportsData = () => {
  const stateSnapshot = getState();
  const now = new Date();

  const dailyBookings = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const key = day.toISOString().split('T')[0];
    const count = stateSnapshot.reservations.filter((reservation) => reservation.date === key && reservation.status !== 'Cancelled').length;
    dailyBookings.push({
      date: key,
      label: day.toLocaleDateString('en-US', { weekday: 'short' }),
      count,
    });
  }

  const peakHoursMap = {};
  stateSnapshot.reservations
    .filter((reservation) => reservation.status !== 'Cancelled')
    .forEach((reservation) => {
      peakHoursMap[reservation.timeSlot] = (peakHoursMap[reservation.timeSlot] || 0) + 1;
    });

  const peakHours = Object.entries(peakHoursMap)
    .map(([timeSlot, count]) => ({ timeSlot, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const tableUsageMap = {};
  stateSnapshot.reservations
    .filter((reservation) => reservation.status !== 'Cancelled')
    .forEach((reservation) => {
      tableUsageMap[reservation.tableId] = (tableUsageMap[reservation.tableId] || 0) + 1;
    });

  const topTables = Object.entries(tableUsageMap)
    .map(([tableId, count]) => {
      const table = stateSnapshot.tables.find((candidate) => candidate._id === tableId);
      return {
        tableNumber: table?.tableNumber || 'Unknown',
        zone: table?.zone || '',
        count,
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return { dailyBookings, peakHours, topTables };
};

const getOccupiedTables = (date) => {
  const stateSnapshot = getState();
  const targetDate = date || new Date().toISOString().split('T')[0];

  return stateSnapshot.tables
    .filter((table) => table.isActive)
    .map((table) => {
      const reservation = stateSnapshot.reservations.find(
        (candidate) => candidate.tableId === table._id
          && candidate.date === targetDate
          && ['Confirmed', 'Pending'].includes(candidate.status)
      );
      const user = reservation ? stateSnapshot.users.find((candidate) => candidate._id === reservation.userId) : null;

      return {
        ...sanitizeTable(table),
        liveStatus: reservation ? 'Occupied' : table.status,
        reservation: reservation
          ? {
              _id: reservation._id,
              timeSlot: reservation.timeSlot,
              guests: reservation.guests,
              status: reservation.status,
              customerName: user?.name || 'Guest',
              customerEmail: user?.email || '',
            }
          : null,
      };
    });
};

module.exports = {
  ensureSeeded,
  resetStateToSeed,
  getState,
  isFallbackMode,
  findUserByEmail,
  findUserById,
  createUser,
  verifyPassword,
  listUsers,
  updateUser,
  listTables,
  createTable,
  updateTable,
  deleteTable,
  isOperatingHoursOpen,
  listOperatingHours,
  upsertOperatingHours,
  createReservation,
  reserveTable,
  listReservations,
  getReservationById,
  updateReservationStatus,
  cancelReservation,
  createWaitlistEntry,
  listWaitlist,
  cancelWaitlistEntry,
  getDashboardStats,
  getReportsData,
  getOccupiedTables,
};
