const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const User = require('../models/User');

const seedAdmin = async () => {
    try {
        // Connect to MongoDB
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/complaint_system';
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Check if admin already exists
        const adminEmail = 'admin@cms.com';
        const adminPassword = 'Admin@123';
        const existingAdmin = await User.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log('ℹ️  Admin account already exists:', adminEmail);
            await mongoose.connection.close();
            process.exit(0);
        }

        // Create admin user
        const admin = await User.create({
            name: 'System Administrator',
            email: adminEmail,
            password: adminPassword,
            role: 'admin'
        });

        console.log('✅ Admin account created successfully!');
        console.log('📧 Email:', admin.email);
        console.log('🔑 Password:', adminPassword);
        console.log('\n⚠️  Please change the password after first login!');

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding admin:', error.message);
        await mongoose.connection.close();
        process.exit(1);
    }
};

seedAdmin();
