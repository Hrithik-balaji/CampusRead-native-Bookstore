const bcrypt = require('bcryptjs');

const users = [
  {
    name: 'Admin User',
    email: 'admin@midnightbooks.com',
    password: 'password123',
    role: 'admin',
  },
  {
    name: 'Dr. Ramesh Kumar',
    email: 'ramesh.kumar@university.edu',
    password: 'password123',
    role: 'faculty',
    department: 'Computer Science and Engineering',
    designation: 'HOD, CSE',
  },
  {
    name: 'Prof. Anitha Reddy',
    email: 'anitha.reddy@university.edu',
    password: 'password123',
    role: 'faculty',
    department: 'Electronics and Communication Engineering',
    designation: 'Associate Professor',
  },
  {
    name: 'Dr. Vikram Singh',
    email: 'vikram.singh@university.edu',
    password: 'password123',
    role: 'faculty',
    department: 'Mechanical Engineering',
    designation: 'Assistant Professor',
  },
  {
    name: 'Vikas Student',
    email: 'vikas@student.edu',
    password: 'password123',
    role: 'customer',
  },
  {
    name: 'Priya CS Junior',
    email: 'priya@student.edu',
    password: 'password123',
    role: 'customer',
  },
];

module.exports = users;
