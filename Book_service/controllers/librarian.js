const mongoose = require('mongoose');
const Book = require('../models/Books');
const redis = require('../config/redis');

const DEFAULT_BOOKS = [
  { bookId: 'B1001', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', genre: 'Software Engineering', publishedYear: 2008, description: 'A Handbook of Agile Software Craftsmanship', availableCopies: 5 },
  { bookId: 'B1002', title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', isbn: '978-0201616224', genre: 'Programming', publishedYear: 1999, description: 'Your Journey to Mastery in Software Development', availableCopies: 3 },
  { bookId: 'B1003', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '978-1449373320', genre: 'Distributed Systems', publishedYear: 2017, description: 'The Big Ideas Behind Reliable, Scalable, and Maintainable Systems', availableCopies: 4 },
  { bookId: 'B1004', title: 'Microservices Patterns', author: 'Chris Richardson', isbn: '978-1617294549', genre: 'Architecture', publishedYear: 2018, description: 'With examples in Java and Spring Boot microservices', availableCopies: 2 },
  { bookId: 'B1005', title: 'Computer Networking: A Top-Down Approach', author: 'James Kurose & Keith Ross', isbn: '978-0133594140', genre: 'Networking', publishedYear: 2020, description: 'Comprehensive guide to internet protocols and modern networks', availableCopies: 6 }
];

let inMemoryBooks = [...DEFAULT_BOOKS];

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

// Seed starter books into MongoDB once if collection is empty
exports.seedBooksIfEmpty = async () => {
  if (!isDbConnected()) return;
  try {
    const count = await Book.countDocuments();
    if (count === 0) {
      await Book.insertMany(DEFAULT_BOOKS);
      await redis.del('all_books');
      console.log('Seeded 5 starter books into MongoDB');
    }
  } catch (err) {
    console.warn('Book seeding skipped:', err.message);
  }
};

// Get all books
exports.getAllBooks = async (req, res) => {
  try {
    const cached = await redis.get('all_books');
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const books = isDbConnected()
      ? await Book.find().sort({ createdAt: -1 })
      : inMemoryBooks;

    await redis.set('all_books', JSON.stringify(books), 'EX', 3600);
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get one book by custom bookId
exports.getBook = async (req, res) => {
  try {
    const cached = await redis.get(`book_${req.params.bookId}`);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const book = isDbConnected()
      ? await Book.findOne({ bookId: req.params.bookId })
      : inMemoryBooks.find(b => b.bookId === req.params.bookId);

    if (!book) return res.status(404).json({ message: 'Book not found' });
    await redis.set(`book_${req.params.bookId}`, JSON.stringify(book), 'EX', 3600);
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Search by title, author, genre
exports.searchBooks = async (req, res) => {
  try {
    const { title, author, genre } = req.query;
    let books = [];

    if (isDbConnected()) {
      const filter = {};
      if (title) filter.title = { $regex: title, $options: 'i' };
      if (author) filter.author = { $regex: author, $options: 'i' };
      if (genre) filter.genre = { $regex: genre, $options: 'i' };
      books = await Book.find(filter);
    } else {
      books = inMemoryBooks.filter(b => {
        let match = true;
        if (title && !b.title.toLowerCase().includes(title.toLowerCase())) match = false;
        if (author && !b.author.toLowerCase().includes(author.toLowerCase())) match = false;
        if (genre && !(b.genre || '').toLowerCase().includes(genre.toLowerCase())) match = false;
        return match;
      });
    }

    if (books.length === 0) {
      return res.status(404).json({ message: 'No books found' });
    }
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add book — auto generate bookId
exports.addBook = async (req, res) => {
  try {
    let bookId;
    if (isDbConnected()) {
      let isUnique = false;
      while (!isUnique) {
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        bookId = `B${randomDigits}`;
        const existing = await Book.findOne({ bookId });
        if (!existing) isUnique = true;
      }
    } else {
      bookId = `B${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const parsedCopies = req.body.availableCopies !== undefined && req.body.availableCopies !== ''
      ? Number(req.body.availableCopies)
      : 1;
    const parsedYear = req.body.publishedYear !== undefined && req.body.publishedYear !== ''
      ? Number(req.body.publishedYear)
      : undefined;
    const cleanIsbn = req.body.isbn?.trim() || undefined;

    const newBookData = {
      bookId,
      title: req.body.title?.trim(),
      author: req.body.author?.trim(),
      ...(cleanIsbn ? { isbn: cleanIsbn } : {}),
      genre: req.body.genre?.trim() || 'General',
      ...(parsedYear ? { publishedYear: parsedYear } : {}),
      description: req.body.description?.trim() || '',
      availableCopies: Number.isNaN(parsedCopies) ? 1 : Math.max(0, parsedCopies),
    };

    if (isDbConnected()) {
      const book = new Book(newBookData);
      const saved = await book.save();
      await redis.del('all_books');
      return res.status(201).json(saved);
    }

    inMemoryBooks.unshift(newBookData);
    await redis.del('all_books');
    res.status(201).json(newBookData);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A book with that ISBN already exists' });
    }
    res.status(400).json({ message: err.message });
  }
};

// Edit book by custom bookId
exports.editBook = async (req, res) => {
  try {
    const updateData = { ...req.body };
    delete updateData.bookId;
    if (updateData.publishedYear === '' || updateData.publishedYear === null) {
      delete updateData.publishedYear;
    } else if (updateData.publishedYear !== undefined) {
      updateData.publishedYear = Number(updateData.publishedYear);
    }
    if (updateData.availableCopies !== undefined && updateData.availableCopies !== '') {
      updateData.availableCopies = Math.max(0, Number(updateData.availableCopies));
    }
    if (updateData.isbn === '') {
      delete updateData.isbn;
    }

    let book = null;
    if (isDbConnected()) {
      book = await Book.findOneAndUpdate(
        { bookId: req.params.bookId },
        updateData,
        { new: true, runValidators: true }
      );
    } else {
      const idx = inMemoryBooks.findIndex(b => b.bookId === req.params.bookId);
      if (idx !== -1) {
        inMemoryBooks[idx] = { ...inMemoryBooks[idx], ...updateData };
        book = inMemoryBooks[idx];
      }
    }

    if (!book) return res.status(404).json({ message: 'Book not found' });
    await redis.del('all_books');
    await redis.del(`book_${req.params.bookId}`);
    res.json({ message: 'Book updated', book });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete book by custom bookId
exports.deleteBook = async (req, res) => {
  try {
    let deleted = null;
    if (isDbConnected()) {
      deleted = await Book.findOneAndDelete({ bookId: req.params.bookId });
    } else {
      const idx = inMemoryBooks.findIndex(b => b.bookId === req.params.bookId);
      if (idx !== -1) {
        deleted = inMemoryBooks[idx];
        inMemoryBooks.splice(idx, 1);
      }
    }

    if (!deleted) return res.status(404).json({ message: 'Book not found' });
    await redis.del('all_books');
    await redis.del(`book_${req.params.bookId}`);
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Decrease available copies (internal route for Borrow_service)
exports.decreaseCopies = async (req, res) => {
  try {
    let book = null;
    if (isDbConnected()) {
      book = await Book.findOneAndUpdate(
        { bookId: req.params.bookId, availableCopies: { $gt: 0 } },
        { $inc: { availableCopies: -1 } },
        { new: true }
      );
    } else {
      book = inMemoryBooks.find(b => b.bookId === req.params.bookId);
      if (book && book.availableCopies > 0) book.availableCopies -= 1;
    }

    await redis.del('all_books');
    await redis.del(`book_${req.params.bookId}`);
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Increase available copies (internal route for Borrow_service)
exports.increaseCopies = async (req, res) => {
  try {
    let book = null;
    if (isDbConnected()) {
      book = await Book.findOneAndUpdate(
        { bookId: req.params.bookId },
        { $inc: { availableCopies: 1 } },
        { new: true }
      );
    } else {
      book = inMemoryBooks.find(b => b.bookId === req.params.bookId);
      if (book) book.availableCopies += 1;
    }

    await redis.del('all_books');
    await redis.del(`book_${req.params.bookId}`);
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
