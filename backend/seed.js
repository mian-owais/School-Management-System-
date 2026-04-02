require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school-management');
    console.log('Connected to MongoDB');

    // Clear existing users (optional)
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Test users data
    const testUsers = [
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@school.com',
        password: 'Admin@123',
        phone: '1234567890',
        role: 'admin',
      },
      {
        firstName: 'John',
        lastName: 'Teacher',
        email: 'teacher@school.com',
        password: 'Teacher@123',
        phone: '9876543210',
        role: 'teacher',
      },
      {
        firstName: 'Student',
        lastName: 'One',
        email: 'student@school.com',
        password: 'Student@123',
        phone: '5555555555',
        role: 'student',
      },
      {
        firstName: 'Parent',
        lastName: 'One',
        email: 'parent@school.com',
        password: 'Parent@123',
        phone: '4444444444',
        role: 'parent',
      },
    ];

    // Create users
    for (const userData of testUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`User ${userData.email} already exists`);
        continue;
      }

      // Create new user
      const user = new User(userData);
      await user.save();
      console.log(`✓ Created user: ${userData.email}`);
    }

    console.log('\n✅ Database seeding completed!');
    console.log('\nTest Credentials:');
    console.log('  Admin: admin@school.com / Admin@123');
    console.log('  Teacher: teacher@school.com / Teacher@123');
    console.log('  Student: student@school.com / Student@123');
    console.log('  Parent: parent@school.com / Parent@123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
