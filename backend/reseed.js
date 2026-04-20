require('dotenv').config();
const mongoose = require('mongoose');
const seedDatabase = require('./src/seed');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hiredin';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await mongoose.connection.dropDatabase();
    console.log('Database dropped');
    await seedDatabase();
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
