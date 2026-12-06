const path = require('path');
require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const mongoose = require('mongoose');
const app = express();
const connectDB = require('./config/db');
const redis = require('./config/redis');
const { seedBooksIfEmpty } = require('./controllers/librarian');

(async () => {
  await connectDB();
  await seedBooksIfEmpty();
})();

app.use(express.json());

const PORT = process.env.BOOK_PORT || process.env.PORT || 3001;
app.get('/health', (req, res) => {
  res.json({
    service: 'book-service',
    port: PORT,
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    redis: redis.isConnected() ? 'connected' : 'in-memory-fallback',
  });
});

app.use('/books', require('./routes/books'));

app.listen(PORT, (err) => {
  if (err) {
    console.error('Book service failed to start:', err.message);
    process.exit(1);
  }
  console.log(`Book service running on port ${PORT}`);
});
