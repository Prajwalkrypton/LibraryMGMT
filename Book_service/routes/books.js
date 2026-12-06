const express = require('express');
const router = express.Router();
const librarian = require('../controllers/librarian');
const member = require('../controllers/member');

// Get all books
router.get('/', librarian.getAllBooks);

// Search books — must be before /:bookId
router.get('/search', member.searchBooks);

// Get one book
router.get('/:bookId', librarian.getBook);

// Add book
router.post('/', librarian.addBook);

// Edit book
router.patch('/:bookId', librarian.editBook);

// Delete book
router.delete('/:bookId', librarian.deleteBook);

// Internal routes for Borrow_service — updates DB + invalidates Redis cache
router.patch('/:bookId/decrease', librarian.decreaseCopies);
router.patch('/:bookId/increase', librarian.increaseCopies);

module.exports = router;
