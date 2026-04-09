import mysql from 'mysql2/promise.js';

const connection = await mysql.createConnection(process.env.DATABASE_URL);

// Clear existing data
await connection.execute('DELETE FROM bookLocations');
await connection.execute('DELETE FROM reviews');
await connection.execute('DELETE FROM issuedBooks');
await connection.execute('DELETE FROM readingHistory');
await connection.execute('DELETE FROM notifications');
await connection.execute('DELETE FROM books');
await connection.execute('DELETE FROM genres');

// Seed genres
const genres = [
  { name: 'Fiction', description: 'Imaginative stories and narratives', icon: '📖' },
  { name: 'Non-Fiction', description: 'Factual and informative books', icon: '📚' },
  { name: 'Science Fiction', description: 'Futuristic and speculative fiction', icon: '🚀' },
  { name: 'Mystery', description: 'Detective and mystery stories', icon: '🔍' },
  { name: 'Romance', description: 'Love and relationship stories', icon: '💕' },
  { name: 'Biography', description: 'Life stories and memoirs', icon: '👤' },
  { name: 'Self-Help', description: 'Personal development and growth', icon: '🌟' },
  { name: 'History', description: 'Historical events and periods', icon: '📜' },
  { name: 'Technology', description: 'Tech and programming books', icon: '💻' },
  { name: 'Business', description: 'Business and entrepreneurship', icon: '💼' },
];

const genreResults = [];
for (const genre of genres) {
  const [result] = await connection.execute(
    'INSERT INTO genres (name, description, icon) VALUES (?, ?, ?)',
    [genre.name, genre.description, genre.icon]
  );
  genreResults.push({ id: result.insertId, ...genre });
}

// Seed books
const books = [
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genreId: 1, year: 1925, copies: 5 },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', genreId: 1, year: 1960, copies: 4 },
  { title: 'Dune', author: 'Frank Herbert', genreId: 3, year: 1965, copies: 3 },
  { title: 'Foundation', author: 'Isaac Asimov', genreId: 3, year: 1951, copies: 3 },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', genreId: 1, year: 1937, copies: 6 },
  { title: 'Murder on the Orient Express', author: 'Agatha Christie', genreId: 4, year: 1934, copies: 2 },
  { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', genreId: 4, year: 2005, copies: 3 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', genreId: 5, year: 1813, copies: 4 },
  { title: 'Outlander', author: 'Diana Gabaldon', genreId: 5, year: 1991, copies: 2 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genreId: 2, year: 2011, copies: 5 },
  { title: 'Educated', author: 'Tara Westover', genreId: 6, year: 2018, copies: 3 },
  { title: 'Atomic Habits', author: 'James Clear', genreId: 7, year: 2018, copies: 7 },
  { title: 'The 7 Habits of Highly Effective People', author: 'Stephen Covey', genreId: 7, year: 1989, copies: 4 },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', genreId: 2, year: 1988, copies: 3 },
  { title: 'The Code Breaker', author: 'Walter Isaacson', genreId: 6, year: 2021, copies: 2 },
  { title: 'Clean Code', author: 'Robert C. Martin', genreId: 9, year: 2008, copies: 3 },
  { title: 'The Pragmatic Programmer', author: 'David Thomas', genreId: 9, year: 1999, copies: 2 },
  { title: 'Zero to One', author: 'Peter Thiel', genreId: 10, year: 2014, copies: 4 },
  { title: 'Good to Great', author: 'Jim Collins', genreId: 10, year: 2001, copies: 3 },
  { title: 'The Lean Startup', author: 'Eric Ries', genreId: 10, year: 2011, copies: 3 },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genreId: 2, year: 2011, copies: 3 },
  { title: 'The Selfish Gene', author: 'Richard Dawkins', genreId: 2, year: 1976, copies: 2 },
  { title: 'Cosmos', author: 'Carl Sagan', genreId: 2, year: 1980, copies: 2 },
  { title: 'Neuromancer', author: 'William Gibson', genreId: 3, year: 1984, copies: 2 },
  { title: '1984', author: 'George Orwell', genreId: 1, year: 1949, copies: 5 },
  { title: 'The Catcher in the Rye', author: 'J.D. Salinger', genreId: 1, year: 1951, copies: 3 },
  { title: 'Brave New World', author: 'Aldous Huxley', genreId: 3, year: 1932, copies: 3 },
  { title: 'The Midnight Library', author: 'Matt Haig', genreId: 1, year: 2020, copies: 4 },
  { title: 'Project Hail Mary', author: 'Andy Weir', genreId: 3, year: 2021, copies: 3 },
  { title: 'The Seven Husbands of Evelyn Hugo', author: 'Taylor Jenkins Reid', genreId: 1, year: 2017, copies: 3 },
];

const bookResults = [];
for (const book of books) {
  const [result] = await connection.execute(
    'INSERT INTO books (title, author, genreId, publishedYear, totalCopies, availableCopies, rating, reviewCount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [book.title, book.author, book.genreId, book.year, book.copies, book.copies, 0, 0]
  );
  bookResults.push({ id: result.insertId, ...book });
}

// Seed book locations
for (const book of bookResults) {
  for (let i = 1; i <= book.copies; i++) {
    const row = Math.floor(Math.random() * 5) + 1;
    const shelf = Math.floor(Math.random() * 8) + 1;
    const slot = Math.floor(Math.random() * 10) + 1;

    await connection.execute(
      'INSERT INTO bookLocations (bookId, `row`, `shelf`, `slot`, copyNumber) VALUES (?, ?, ?, ?, ?)',
      [book.id, row, shelf, slot, i]
    );
  }
}

// Seed some sample reviews
const sampleReviews = [
  { bookId: 1, rating: 5, comment: 'A masterpiece of American literature!' },
  { bookId: 1, rating: 4, comment: 'Great story, though a bit dated.' },
  { bookId: 2, rating: 5, comment: 'Powerful and moving. A must-read.' },
  { bookId: 3, rating: 5, comment: 'Epic world-building and intricate plot.' },
  { bookId: 4, rating: 5, comment: 'Foundation of modern sci-fi.' },
  { bookId: 5, rating: 5, comment: 'Wonderful adventure story.' },
  { bookId: 12, rating: 5, comment: 'Life-changing book on habits!' },
  { bookId: 13, rating: 4, comment: 'Excellent principles for personal growth.' },
  { bookId: 16, rating: 5, comment: 'Essential reading for programmers.' },
  { bookId: 18, rating: 5, comment: 'Brilliant insights on startups.' },
];

for (const review of sampleReviews) {
  await connection.execute(
    'INSERT INTO reviews (userId, bookId, rating, comment) VALUES (?, ?, ?, ?)',
    [1, review.bookId, review.rating, review.comment]
  );
}

// Update book ratings and review counts
for (const book of bookResults) {
  const [reviewsData] = await connection.execute(
    'SELECT AVG(rating) as avgRating, COUNT(*) as count FROM reviews WHERE bookId = ?',
    [book.id]
  );
  if (reviewsData[0].count > 0) {
    await connection.execute(
      'UPDATE books SET rating = ?, reviewCount = ? WHERE id = ?',
      [reviewsData[0].avgRating, reviewsData[0].count, book.id]
    );
  }
}

console.log('✅ Database seeded successfully!');
console.log(`- ${genres.length} genres created`);
console.log(`- ${bookResults.length} books created`);
console.log(`- ${bookResults.reduce((sum, b) => sum + b.copies, 0)} book locations created`);
console.log(`- ${sampleReviews.length} reviews created`);

await connection.end();
