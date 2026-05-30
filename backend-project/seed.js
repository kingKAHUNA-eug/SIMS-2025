require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const connectDB = require('./config/db');

const seedAdmin = async () => {
  await connectDB();

  try {
    const existing = await User.findOne({ Username: 'admin' });
    if (existing) {
      console.log('Admin user already exists. Skipping seed.');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('Admin@1234', 10);
    const admin = new User({
      Username: 'admin',
      Password: hashedPassword,
      Role: 'manager',
    });

    await admin.save();
    console.log('Admin user seeded successfully.');
    console.log('  Username: admin');
    console.log('  Password: Admin@1234');
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
};

seedAdmin();
