const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const User = require('../models/User');
const Complaint = require('../models/Complaint');

const resetDatabase = async () => {
    try {
        // Connect to MongoDB
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/complaint_system';
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');
        console.log('');
        console.log('🚨 STARTING DATABASE RESET...');
        console.log('================================');

        // Step 1: Delete all complaints
        const complaintsCount = await Complaint.countDocuments();
        await Complaint.deleteMany({});
        console.log(`🗑️  Deleted ${complaintsCount} complaints`);

        // Step 2: Delete all users
        const usersCount = await User.countDocuments();
        await User.deleteMany({});
        console.log(`🗑️  Deleted ${usersCount} users`);

        // Step 3: Create default admin
        const adminEmail = 'admin@cms.com';
        const adminPassword = 'Admin@123';

        const admin = await User.create({
            name: 'System Administrator',
            email: adminEmail,
            password: adminPassword,
            role: 'admin'
        });

        console.log('');
        console.log('================================');
        console.log('✅ DATABASE RESET COMPLETE!');
        console.log('================================');
        console.log('');
        console.log('📋 Admin Account Created:');
        console.log('   📧 Email:    ', adminEmail);
        console.log('   🔑 Password: ', adminPassword);
        console.log('   👤 Role:      admin');
        console.log('');
        console.log('⚠️  IMPORTANT:');
        console.log('   - All previous users have been deleted');
        console.log('   - All previous complaints have been deleted');
        console.log('   - Only the admin account exists now');
        console.log('   - Students must register fresh via /register');
        console.log('');

        await mongoose.connection.close();
        console.log('✅ Disconnected from MongoDB');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting database:', error.message);
        await mongoose.connection.close();
        process.exit(1);
    }
};

// Safety confirmation
console.log('');
console.log('⚠️  WARNING: This will DELETE ALL data from the database!');
console.log('   - All users will be deleted');
console.log('   - All complaints will be deleted');
console.log('   - Only the default admin will remain');
console.log('');

resetDatabase();
