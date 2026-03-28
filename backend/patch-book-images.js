/**
 * One-time patch: updates all Book documents to use Open Library cover images
 * based on their ISBN field. Run once with: node patch-book-images.js
 */
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Book = require('./models/Book');

dotenv.config();

const run = async () => {
    await connectDB();

    const books = await Book.find({ isbn: { $exists: true, $ne: null, $ne: '' } });
    console.log(`Found ${books.length} books with ISBNs.`);

    let updated = 0;
    for (const book of books) {
        const olUrl = `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`;
        await Book.updateOne({ _id: book._id }, { $set: { image: olUrl } });
        console.log(`  ✓ ${book.title} → ${olUrl}`);
        updated++;
    }

    // Also fix books with no ISBN — set a generic textbook placeholder
    const noIsbn = await Book.find({
        $or: [{ isbn: { $exists: false } }, { isbn: null }, { isbn: '' }]
    });
    for (const book of noIsbn) {
        await Book.updateOne({ _id: book._id }, {
            $set: { image: 'https://covers.openlibrary.org/b/id/10521270-L.jpg' }
        });
        console.log(`  ~ ${book.title} → generic cover (no ISBN)`);
        updated++;
    }

    console.log(`\nDone. Updated ${updated} books.`);
    process.exit(0);
};

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
