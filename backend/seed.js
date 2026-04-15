require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Book = require('./models/Book');

// Works with MONGODB_URI or MONGO_URI — falls back to local if neither is set
const MONGO_URL =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/bookshelf';

console.log('🔗 Connecting to:', MONGO_URL);

const BOOKS = [
  { title: 'The Midnight Library', author: 'Matt Haig', genre: 'Fiction', price: 399, discountedPrice: 299, description: 'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived.', coverImage: 'https://covers.openlibrary.org/b/id/10909258-L.jpg', pages: 288, publisher: 'Canongate Books', language: 'English', stock: 25, featured: true, bestseller: true, ratings: { average: 4.5, count: 1240 } },
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Self-Help', price: 449, discountedPrice: 349, description: 'No matter your goals, Atomic Habits offers a proven framework for improving every day.', coverImage: 'https://covers.openlibrary.org/b/id/10521270-L.jpg', pages: 320, publisher: 'Avery', language: 'English', stock: 40, featured: true, bestseller: true, ratings: { average: 4.8, count: 3200 } },
  { title: 'Dune', author: 'Frank Herbert', genre: 'Fiction', price: 599, discountedPrice: 449, description: 'Set on the desert planet Arrakis, Dune is the story of Paul Atreides, heir to a noble family tasked with ruling an inhospitable world.', coverImage: 'https://covers.openlibrary.org/b/id/8395485-L.jpg', pages: 896, publisher: 'Chilton Books', language: 'English', stock: 18, featured: true, bestseller: true, ratings: { average: 4.7, count: 5600 } },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History', price: 499, discountedPrice: 399, description: 'A brief history of humankind from the Stone Age to the Silicon Age.', coverImage: 'https://covers.openlibrary.org/b/id/8266711-L.jpg', pages: 443, publisher: 'Harper', language: 'English', stock: 32, featured: true, bestseller: true, ratings: { average: 4.6, count: 4100 } },
  { title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', price: 299, description: 'A magical story about following your dream across the desert.', coverImage: 'https://covers.openlibrary.org/b/id/8579773-L.jpg', pages: 208, publisher: 'HarperCollins', language: 'English', stock: 50, bestseller: true, ratings: { average: 4.4, count: 6200 } },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', genre: 'Fiction', price: 349, description: 'The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.', coverImage: 'https://covers.openlibrary.org/b/id/8810494-L.jpg', pages: 281, publisher: 'J. B. Lippincott', language: 'English', stock: 22, bestseller: true, ratings: { average: 4.8, count: 7900 } },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', genre: 'Science', price: 399, discountedPrice: 329, description: 'Was there a beginning of time? Could time run backwards? Is the universe infinite?', coverImage: 'https://covers.openlibrary.org/b/id/8739161-L.jpg', pages: 212, publisher: 'Bantam Books', language: 'English', stock: 15, featured: true, ratings: { average: 4.5, count: 3800 } },
  { title: 'The Psychology of Money', author: 'Morgan Housel', genre: 'Self-Help', price: 449, discountedPrice: 379, description: 'Timeless lessons on wealth, greed, and happiness.', coverImage: 'https://covers.openlibrary.org/b/id/10765093-L.jpg', pages: 256, publisher: 'Harriman House', language: 'English', stock: 28, newArrival: true, bestseller: true, ratings: { average: 4.7, count: 2900 } },
  { title: 'Project Hail Mary', author: 'Andy Weir', genre: 'Science', price: 549, discountedPrice: 429, description: 'Ryland Grace is the sole survivor on a desperate mission to save humanity.', coverImage: 'https://covers.openlibrary.org/b/id/12003095-L.jpg', pages: 476, publisher: 'Ballantine Books', language: 'English', stock: 20, newArrival: true, featured: true, ratings: { average: 4.9, count: 1800 } },
  { title: '1984', author: 'George Orwell', genre: 'Fiction', price: 279, description: 'A startling and haunting vision of the world, so powerful that it is completely convincing.', coverImage: 'https://covers.openlibrary.org/b/id/7222246-L.jpg', pages: 328, publisher: 'Secker and Warburg', language: 'English', stock: 35, bestseller: true, ratings: { average: 4.7, count: 8900 } },
  { title: 'The Name of the Wind', author: 'Patrick Rothfuss', genre: 'Fantasy', price: 499, discountedPrice: 399, description: 'A masterful fantasy novel about a legendary hero who speaks of a life no one knows about.', coverImage: 'https://covers.openlibrary.org/b/id/6597895-L.jpg', pages: 662, publisher: 'DAW Books', language: 'English', stock: 14, newArrival: true, ratings: { average: 4.6, count: 2200 } },
  { title: 'Clean Code', author: 'Robert C. Martin', genre: 'Technology', price: 699, discountedPrice: 599, description: 'A handbook of agile software craftsmanship with principles and practices of writing clean code.', coverImage: 'https://covers.openlibrary.org/b/id/8459438-L.jpg', pages: 464, publisher: 'Prentice Hall', language: 'English', stock: 12, featured: true, ratings: { average: 4.5, count: 4500 } },
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: 'Fiction', price: 249, description: 'The story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.', coverImage: 'https://covers.openlibrary.org/b/id/7898521-L.jpg', pages: 180, publisher: 'Scribner', language: 'English', stock: 40, ratings: { average: 4.2, count: 5400 } },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genre: 'Non-Fiction', price: 499, discountedPrice: 409, description: 'A fascinating exploration of the two systems that drive the way we think.', coverImage: 'https://covers.openlibrary.org/b/id/7984916-L.jpg', pages: 499, publisher: 'Farrar Straus and Giroux', language: 'English', stock: 17, bestseller: true, ratings: { average: 4.5, count: 3100 } },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy', price: 349, description: 'In a hole in the ground there lived a hobbit. A comfortable, cozy home full of adventure waiting to begin.', coverImage: 'https://covers.openlibrary.org/b/id/6979861-L.jpg', pages: 310, publisher: 'George Allen and Unwin', language: 'English', stock: 30, newArrival: true, ratings: { average: 4.8, count: 9200 } },
  { title: 'Steve Jobs', author: 'Walter Isaacson', genre: 'Biography', price: 599, discountedPrice: 499, description: 'The exclusive biography of Steve Jobs, based on more than forty interviews over two years.', coverImage: 'https://covers.openlibrary.org/b/id/7112706-L.jpg', pages: 656, publisher: 'Simon and Schuster', language: 'English', stock: 11, ratings: { average: 4.4, count: 2700 } },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URL);
    console.log('✅ Connected to MongoDB');

    await Promise.all([User.deleteMany(), Book.deleteMany()]);
    console.log('🗑️  Cleared existing data');

    const admin = await User.create({ name: 'Admin User', email: 'admin@demo.com', password: 'admin123', role: 'admin' });
    await User.create({ name: 'Demo User', email: 'user@demo.com', password: 'demo123', role: 'user' });
    console.log('👤 Created users: admin@demo.com / admin123  |  user@demo.com / demo123');

    await Book.insertMany(BOOKS.map(b => ({ ...b, createdBy: admin._id })));
    console.log('📚 Created ' + BOOKS.length + ' books');

    console.log('\n✅ Seed complete!');
    console.log('   Admin: admin@demo.com / admin123');
    console.log('   User:  user@demo.com  / demo123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
