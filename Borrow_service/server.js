const path = require('path');
require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const mongoose = require('mongoose');
const app = express();
const connectDB = require('./config/db');

connectDB();

app.use(express.json());

const PORT = process.env.BORROW_PORT || process.env.PORT || 3002;
app.get('/health', (req, res) => {
  res.json({
    service: 'borrow-service',
    port: PORT,
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/borrow', require('./routes/borrow'));

app.listen(PORT, (err) => {
  if (err) {
    console.error('Borrow service failed to start:', err.message);
    process.exit(1);
  }
  console.log(`Borrow service running on port ${PORT}`);
});
