const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.warn('MongoDB URI not specified. Running in demo mode.');
      return;
    }
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    console.log('Connected to MongoDB (Auth Service)');
  } catch (err) {
    console.warn('MongoDB connection warning (Auth Service):', err.message);
    console.warn('Auth Service running — fallback auth active.');
  }
};

module.exports = connectDB;
