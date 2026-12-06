const Borrow = require('../models/Borrow');
const { fetchBookSafe, fetchBookStrict, adjustBookCopies } = require('../utils/bookClient');

// Borrow a book
exports.borrowBook = async (req, res) => {
  try {
    const book = await fetchBookStrict(req.body.bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'No copies available' });
    }

    const existingBorrow = await Borrow.findOne({
      memberId: req.user.memberId,
      bookId: req.body.bookId,
      status: { $in: ['borrowed', 'overdue'] },
    });
    if (existingBorrow) {
      return res.status(400).json({ message: 'You already borrowed this book' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const borrow = new Borrow({
      memberId: req.user.memberId,
      bookId: req.body.bookId,
      dueDate,
    });
    await borrow.save();

    await adjustBookCopies(req.body.bookId, 'decrease');

    res.status(201).json({
      message: 'Book borrowed successfully',
      borrow: {
        _id: borrow._id,
        memberId: borrow.memberId,
        name: req.user.name,
        email: req.user.email,
        bookId: borrow.bookId,
        bookTitle: book.title,
        borrowDate: borrow.borrowDate,
        dueDate: borrow.dueDate,
        returnDate: borrow.returnDate,
        status: borrow.status,
      }
    });
  } catch (err) {
    console.error('Borrow error:', err);
    res.status(500).json({ message: err.message });
  }
};

// Return a book (supports both active and overdue borrows)
exports.returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findOne({
      memberId: req.user.memberId,
      bookId: req.params.bookId,
      status: { $in: ['borrowed', 'overdue'] },
    });
    if (!borrow) return res.status(404).json({ message: 'No active borrow found' });

    borrow.returnDate = new Date();
    borrow.status = 'returned';
    await borrow.save();

    await adjustBookCopies(req.params.bookId, 'increase');

    res.json({ message: 'Book returned successfully', borrow });
  } catch (err) {
    console.error('Return error:', err);
    res.status(500).json({ message: err.message });
  }
};

// View own borrow history
exports.myHistory = async (req, res) => {
  try {
    const history = await Borrow.find({ memberId: req.user.memberId }).sort({ borrowDate: -1 });

    const historyWithBooks = await Promise.all(
      history.map(async (borrow) => {
        const book = await fetchBookSafe(borrow.bookId);

        return {
          _id: borrow._id,
          memberId: borrow.memberId,
          bookId: borrow.bookId,
          book: {
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            genre: book.genre,
            publishedYear: book.publishedYear,
            description: book.description,
          },
          borrowDate: borrow.borrowDate,
          dueDate: borrow.dueDate,
          returnDate: borrow.returnDate,
          status: borrow.status,
        };
      })
    );

    res.json(historyWithBooks);
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ message: err.message });
  }
};
