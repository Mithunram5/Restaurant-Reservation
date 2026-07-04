require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Table = require('./models/Table');
const Reservation = require('./models/Reservation');
const OperatingHours = require('./models/OperatingHours');
const Waitlist = require('./models/Waitlist');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await User.deleteMany({});
  await Table.deleteMany({});
  await Reservation.deleteMany({});
  await OperatingHours.deleteMany({});
  await Waitlist.deleteMany({});

  console.log('Creating dummy users...');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const admin = await User.create({
    name: 'Ava Manager',
    email: 'admin@restaurant.com',
    password: hashedPassword,
    role: 'admin',
    isActive: true
  });

  const customer1 = await User.create({
    name: 'Jordan Lee',
    email: 'customer@restaurant.com',
    password: hashedPassword,
    role: 'customer',
    isActive: true,
    history: { totalVisits: 5, completedReservations: 4, noShows: 1 }
  });

  const customer2 = await User.create({
    name: 'Mina Chen',
    email: 'mina@restaurant.com',
    password: hashedPassword,
    role: 'customer',
    isActive: true,
    history: { totalVisits: 2, completedReservations: 2, noShows: 0 }
  });

  console.log('Creating dummy tables...');
  const table1 = await Table.create({ tableNumber: '1', capacity: 2, isActive: true, zone: 'Zone 1', x: 120, y: 120, shape: 'circle', status: 'Seated' });
  const table2 = await Table.create({ tableNumber: '2', capacity: 2, isActive: true, zone: 'Zone 1', x: 120, y: 260, shape: 'circle', status: 'Check Dropped' });
  const table3 = await Table.create({ tableNumber: '3', capacity: 4, isActive: true, zone: 'Zone 1', x: 280, y: 120, shape: 'square', status: 'Reserved' });
  const table4 = await Table.create({ tableNumber: '4', capacity: 4, isActive: true, zone: 'Zone 1', x: 280, y: 260, shape: 'square', status: 'Available' });
  const table5 = await Table.create({ tableNumber: '5', capacity: 6, isActive: true, zone: 'Zone 1', x: 480, y: 190, shape: 'circle', status: 'Paid' });
  const table6 = await Table.create({ tableNumber: '6', capacity: 2, isActive: true, zone: 'Zone 2', x: 150, y: 150, shape: 'square', status: 'Available' });
  const table7 = await Table.create({ tableNumber: '7', capacity: 4, isActive: true, zone: 'Zone 2', x: 320, y: 150, shape: 'circle', status: 'Seated' });
  const table8 = await Table.create({ tableNumber: '8', capacity: 2, isActive: true, zone: 'Zone 3', x: 200, y: 200, shape: 'square', status: 'Blocked' });

  console.log('Creating operating hours...');
  await OperatingHours.create({ date: 'default', openTime: '11:00', closeTime: '22:00', isClosed: false });

  console.log('Creating dummy reservations...');
  const today = new Date().toISOString().split('T')[0];
  
  // Future dates for upcoming
  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrow = tomorrowObj.toISOString().split('T')[0];

  await Reservation.create({
    userId: customer1._id,
    tableId: table2._id,
    date: today,
    timeSlot: '19:00',
    guests: 4,
    status: 'Confirmed'
  });

  await Reservation.create({
    userId: customer2._id,
    tableId: table1._id,
    date: tomorrow,
    timeSlot: '13:00',
    guests: 2,
    status: 'Pending'
  });

  await Reservation.create({
    userId: customer1._id,
    tableId: table3._id,
    date: today,
    timeSlot: '20:00',
    guests: 6,
    status: 'Completed'
  });

  console.log('Dummy data seeded successfully!');
  process.exit();
};

seedData();
