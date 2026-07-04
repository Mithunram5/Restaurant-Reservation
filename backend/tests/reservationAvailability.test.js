const test = require('node:test');
const assert = require('node:assert/strict');
const { ensureSeeded, resetStateToSeed, createReservation, getState, updateUser } = require('../utils/fallbackStore');

test('blocks overlapping reservations for the same table and slot', () => {
  resetStateToSeed();
  ensureSeeded();

  const state = getState();
  const table = state.tables.find((candidate) => candidate.capacity >= 4);
  assert.ok(table, 'expected at least one table large enough for a party of four');

  const firstBooking = createReservation({
    userId: 'customer-1',
    tableId: table._id,
    date: '2026-07-05',
    timeSlot: '18:00',
    guests: 4,
    status: 'Confirmed'
  });

  const secondBooking = createReservation({
    userId: 'customer-2',
    tableId: table._id,
    date: '2026-07-05',
    timeSlot: '18:00',
    guests: 2,
    status: 'Confirmed'
  });

  assert.equal(firstBooking.ok, true);
  assert.equal(secondBooking.ok, false);
  assert.match(secondBooking.error, /No available tables/i);
});

test('lets an admin disable a user account', () => {
  resetStateToSeed();
  const user = getState().users[1];
  const updatedUser = updateUser(user._id, { isActive: false });

  assert.ok(updatedUser);
  assert.equal(updatedUser.isActive, false);
});
