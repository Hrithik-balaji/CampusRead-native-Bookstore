const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const users = require('./data/users');
const books = require('./data/books');
const connectDB = require('./config/db');

// Models
const User = require('./models/User');
const Book = require('./models/Book');
const CourseCode = require('./models/CourseCode');
const SemesterCollection = require('./models/SemesterCollection');
const FacultyRecommendation = require('./models/FacultyRecommendation');
const StudyGroup = require('./models/StudyGroup');
const BookListing = require('./models/BookListing');
const Order = require('./models/Order');
const Wishlist = require('./models/Wishlist');

dotenv.config();

const importData = async () => {
    try {
        await connectDB();

        // 1. Clear Database
        console.log('Clearing database...');
        await Order.deleteMany();
        await BookListing.deleteMany();
        await StudyGroup.deleteMany();
        await FacultyRecommendation.deleteMany();
        await SemesterCollection.deleteMany();
        await CourseCode.deleteMany();
        await Book.deleteMany();
        await User.deleteMany();
        await Wishlist.deleteMany();
        console.log('Database cleared.');

        // 2. Insert Users (hash passwords manually since insertMany bypasses pre-save hooks)
        console.log('Importing Users...');
        const hashedUsers = await Promise.all(
            users.map(async (u) => ({
                ...u,
                password: await bcrypt.hash(u.password, 10),
            }))
        );
        const createdUsers = await User.insertMany(hashedUsers);
        const adminUser = createdUsers[0]._id;
        const facultyHOD = createdUsers[1]._id; // Dr. Ramesh
        const facultyAssoc = createdUsers[2]._id; // Prof. Anitha
        const studentVikas = createdUsers[4]._id;
        const studentPriya = createdUsers[5]._id;
        console.log('Users imported.');

        // 3. Insert Books
        console.log('Importing Books...');
        const createdBooks = await Book.insertMany(books);
        
        // Grab specific books for relational links
        const algoBook = createdBooks[0]._id;
        const hdBook = createdBooks[1]._id;
        const bsGrewal = createdBooks[2]._id;
        const cBook = createdBooks[3]._id;
        const mdBook = createdBooks[4]._id;
        const aiBook = createdBooks[5]._id;
        console.log('Books imported.');

        // 4. Create Course Codes
        console.log('Generating Course Codes...');
        const courses = [
            { code: 'CSE101', name: 'Programming in C & Data Structures', department: 'Computer Science and Engineering', semester: 1, books: [cBook, bsGrewal] },
            { code: 'MAT101', name: 'Engineering Mathematics I', department: 'Mathematics', semester: 1, books: [bsGrewal] },
            { code: 'ECE202', name: 'Digital Logic and Design', department: 'Electronics and Communication Engineering', semester: 3, books: [hdBook] },
            { code: 'CSE201', name: 'Design and Analysis of Algorithms', department: 'Computer Science and Engineering', semester: 3, books: [algoBook] },
            { code: 'MECH301', name: 'Dynamics of Machinery', department: 'Mechanical Engineering', semester: 5, books: [mdBook] },
            { code: 'AI301', name: 'Foundations of Artificial Intelligence', department: 'Artificial Intelligence and Data Science', semester: 5, books: [aiBook] }
        ];
        await CourseCode.insertMany(courses);
        console.log('Course Codes imported.');

        // 5. Create Semester Collections
        console.log('Generating Semester Collections...');
        const semesters = [
            {
                title: 'CSE Year 1 Survival Kit', semester: 1, department: 'Computer Science and Engineering',
                description: 'The core materials needed to crush your first semester in CSE. Covers Math and basic programming.',
                books: [cBook, bsGrewal], courseCodes: ['CSE101', 'MAT101'], isActive: true
            },
            {
                title: 'CSE Year 2 Core Subjects', semester: 3, department: 'Computer Science and Engineering',
                description: 'Deep dive into Algorithms and Data structures.',
                books: [algoBook, hdBook], courseCodes: ['CSE201'], isActive: true
            },
            {
                title: 'AI/ML Specialization Bundle', semester: 5, department: 'Artificial Intelligence and Data Science',
                description: 'Advanced books for machine learning tracks.',
                books: [aiBook, algoBook], courseCodes: ['AI301', 'CSE304'], isActive: true
            }
        ];
        await SemesterCollection.insertMany(semesters);
        console.log('Semester Collections imported.');

        // 6. Create Faculty Recommendations
        console.log('Generating Faculty Recommendations...');
        const recs = [
            { faculty: facultyHOD, title: 'HOD\'s Algorithm Picks', department: 'Computer Science and Engineering', subject: 'Algorithms', courseCode: 'CSE201', books: [algoBook], note: 'Cormen is essential reading. Read chapters 1-4 before classes begin.', isFeatured: true },
            { faculty: facultyAssoc, title: 'Must Read for Logic Design', department: 'Electronics and Communication Engineering', subject: 'Digital Logic', courseCode: 'ECE202', books: [hdBook], note: 'Mano\'s explanations on Verilog are unbeatable.', isFeatured: true }
        ];
        await FacultyRecommendation.insertMany(recs);
        console.log('Faculty Recommendations imported.');

        // 7. Create Study Groups
        console.log('Generating Study Groups...');
        const groups = [
            { title: 'Late Night Algorithms Crackers', description: 'Group studying for CSE201 Midterms. We solve Leetcode together.', owner: studentVikas, courseCode: 'CSE201', department: 'Computer Science and Engineering', subject: 'Algorithms', books: [algoBook], members: [studentVikas, studentPriya], meetingSchedule: 'Fridays 9 PM via Zoom' },
            { title: 'Math 101 Doubt Solvers', description: 'Working through B.S. Grewal exercises step by step.', owner: studentPriya, courseCode: 'MAT101', department: 'Mathematics', subject: 'Calculus', books: [bsGrewal], members: [studentPriya], meetingSchedule: 'Mondays 5 PM Campus Library' }
        ];
        await StudyGroup.insertMany(groups);
        console.log('Study Groups imported.');

        // 8. Create Marketplace Listings (Used Books)
        console.log('Generating Used Book Listings...');
        const listings = [
            { title: 'Programming in ANSI C', author: 'E. Balagurusamy', rental_price: 15, sale_price: 300, condition: 'Good', description: 'Used for one semester. Some highlights in chapter 3.', campusNote: 'Can meet near the cafeteria at 1pm.', owner: studentPriya, category: 'Textbook', availability_status: 'Available', moderationStatus: 'approved' },
            { title: 'Higher Engineering Mathematics', author: 'B. S. Grewal', rental_price: 20, sale_price: 400, condition: 'Acceptable', description: 'Cover is slightly worn, pages intact.', campusNote: 'Hostel Block B pickup.', owner: studentVikas, category: 'Textbook', availability_status: 'Available', moderationStatus: 'approved' }
        ];
        await BookListing.insertMany(listings);
        console.log('Listings imported.');

        // 9. Create Mock Orders (Analytics Support)
        console.log('Generating Mock Orders...');
        const orders = [
            {
                user: studentVikas,
                orderItems: [
                    { name: 'Introduction to Algorithms', qty: 1, image: 'https://m.media-amazon.com/images/I/41T0iBxY8FL._SY445_SX342_.jpg', price: 3450, product: algoBook }
                ],
                shippingAddress: { address: 'Hostel Block A, Rm 204', city: 'Campus Town', postalCode: '123456', country: 'India' },
                paymentMethod: 'Credit Card',
                itemsPrice: 3450, taxPrice: 172.5, shippingPrice: 50, totalPrice: 3672.5,
                isPaid: true, paidAt: Date.now(), isDelivered: false
            },
            {
                user: studentPriya,
                orderItems: [
                    { name: 'Digital Design', qty: 1, image: 'https://m.media-amazon.com/images/I/51rPq4P67RL._SY445_SX342_.jpg', price: 850, product: hdBook }
                ],
                shippingAddress: { address: 'Hostel Block C, Rm 102', city: 'Campus Town', postalCode: '123456', country: 'India' },
                paymentMethod: 'UPI',
                itemsPrice: 850, taxPrice: 42.5, shippingPrice: 0, totalPrice: 892.5,
                isPaid: true, paidAt: Date.now(), isDelivered: true, deliveredAt: Date.now()
            }
        ];
        await Order.insertMany(orders);
        console.log('Orders imported.');

        console.log('ALL SEED DATA IMPORTED SUCCESSFULLY!');
        process.exit();
    } catch (error) {
        console.error(`Error importing data:\n${error.stack}`);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await connectDB();
        await Order.deleteMany();
        await BookListing.deleteMany();
        await StudyGroup.deleteMany();
        await FacultyRecommendation.deleteMany();
        await SemesterCollection.deleteMany();
        await CourseCode.deleteMany();
        await Book.deleteMany();
        await User.deleteMany();
        await Wishlist.deleteMany();

        console.log('DATABASE DESTROYED!');
        process.exit();
    } catch (error) {
        console.error(`Error destroying data: ${error.message}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
}
