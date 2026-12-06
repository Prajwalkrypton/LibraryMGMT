const path = require('path');
require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const mongoose = require('mongoose');
const app = express();
const connectDB = require('./config/db');

connectDB();

app.use(express.json());

const PORT = process.env.AUTH_PORT || process.env.PORT || 3000;
app.get('/health', (req, res) => {
  res.json({
    service: 'auth-service',
    port: PORT,
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/', require('./routes/registration'));
app.use('/', require('./routes/login'));
app.use('/', require('./routes/resetPassword'));

app.listen(PORT, (err) => {
  if (err) {
    console.error('Auth service failed to start:', err.message);
    process.exit(1);
  }
  console.log(`Authentication service running on port ${PORT}`);
});
