const BOOK_SERVICE_URL = process.env.BOOK_SERVICE_URL || 'http://localhost:5002';

/**
 * Fetch book metadata safely from Book Service; returns fallback object if unavailable or deleted.
 */
async function fetchBookSafe(bookId) {
  try {
    const res = await fetch(`${BOOK_SERVICE_URL}/books/${bookId}`);
    if (!res.ok) {
      return { bookId, title: `Unavailable (${bookId})`, author: '—', availableCopies: 0 };
    }
    return await res.json();
  } catch {
    return { bookId, title: `Unavailable (${bookId})`, author: '—', availableCopies: 0 };
  }
}

/**
 * Fetch strict book response for borrow validation.
 */
async function fetchBookStrict(bookId) {
  const res = await fetch(`${BOOK_SERVICE_URL}/books/${bookId}`);
  if (!res.ok) return null;
  return await res.json();
}

/**
 * Increment or decrement available copies on Book Service.
 */
async function adjustBookCopies(bookId, action) {
  await fetch(`${BOOK_SERVICE_URL}/books/${bookId}/${action}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
  });
}

module.exports = { fetchBookSafe, fetchBookStrict, adjustBookCopies };
