const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Role = require('../models/Role.model');
const User = require('../models/User.model');

dotenv.config();

const seedRoles = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing roles
    await Role.deleteMany();

    const roles = await Role.insertMany([
      {
        name: 'admin',
        permissions: ['read:users', 'update:users', 'delete:users', 'manage:roles'],
      },
      {
        name: 'moderator',
        permissions: ['read:users', 'update:users'],
      },
      {
        name: 'user',
        permissions: ['read:own'],
      },
    ]);

    console.log('Roles seeded:', roles.map((r) => r.name));

    // Create a default admin user
    const adminRole = roles.find((r) => r.name === 'admin');
    await User.deleteMany({ email: 'admin@example.com' });

    await User.create({
      name: 'Admin User',
      email: 'mlogeshwaran2007@gmail.com',
      password: 'logesh@360',
      role: adminRole._id,
    });

    console.log('Default admin created: mlogeshwaran2007@gmail.com / logesh@360');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedRoles();
