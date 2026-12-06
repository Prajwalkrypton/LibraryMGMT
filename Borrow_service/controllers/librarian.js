const Borrow = require('../models/Borrow');
const { fetchBookSafe } = require('../utils/bookClient');

// View all borrowings
exports.getAllBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find().sort({ borrowDate: -1 });

    const borrowsWithBooks = await Promise.all(
      borrows.map(async (borrow) => {
        const book = await fetchBookSafe(borrow.bookId);
        return { ...borrow.toObject(), book };
      })
    );

    res.json(borrowsWithBooks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// View overdue books
exports.getOverdue = async (req, res) => {
  try {
    await Borrow.updateMany(
      { dueDate: { $lt: new Date() }, status: 'borrowed' },
      { status: 'overdue' }
    );

    const overdue = await Borrow.find({ status: 'overdue' }).sort({ dueDate: 1 });

    const overdueWithBooks = await Promise.all(
      overdue.map(async (borrow) => {
        const book = await fetchBookSafe(borrow.bookId);
        return { ...borrow.toObject(), book };
      })
    );

    res.json(overdueWithBooks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
