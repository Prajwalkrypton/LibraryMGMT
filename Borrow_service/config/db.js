const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.warn('MongoDB URI not specified. Running in demo mode.');
      return;
    }
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    console.log('Connected to MongoDB (Borrow Service)');
  } catch (err) {
    console.warn('MongoDB connection warning (Borrow Service):', err.message);
    console.warn('Borrow Service running with mock records fallback.');
  }
};

module.exports = connectDB;