/**
 * One-time patch: re-hashes any user passwords that were stored as plain text
 * (because insertMany bypassed the pre-save hook in previous seeder runs).
 * Run once with: node patch-user-passwords.js
 */
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const run = async () => {
    await connectDB();
    const users = await User.find({});
    console.log(`Found ${users.length} users.`);

    let patched = 0;
    for (const user of users) {
        // A bcrypt hash always starts with $2b$ or $2a$
        const isAlreadyHashed = user.password.startsWith('$2b$') || user.password.startsWith('$2a$');
        if (!isAlreadyHashed) {
            const hashed = await bcrypt.hash(user.password, 10);
            await User.updateOne({ _id: user._id }, { $set: { password: hashed } });
            console.log(`  ✓ Hashed password for ${user.email}`);
            patched++;
        } else {
            console.log(`  - ${user.email} already hashed, skipping`);
        }
    }

    console.log(`\nDone. Patched ${patched} user(s).`);
    process.exit(0);
};

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
