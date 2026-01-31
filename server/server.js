const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// ═══════════════════════════════════════════════════════════════════════════
// MANDATORY EMAIL CONFIGURATION CHECK
// ═══════════════════════════════════════════════════════════════════════════
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  console.error('');
  console.error('╔══════════════════════════════════════════════════════════════════╗');
  console.error('║                    ❌ FATAL ERROR: EMAIL NOT CONFIGURED          ║');
  console.error('╠══════════════════════════════════════════════════════════════════╣');
  console.error('║  EMAIL_USER and EMAIL_PASS are REQUIRED in .env file             ║');
  console.error('║                                                                  ║');
  console.error('║  Setup Instructions:                                             ║');
  console.error('║  1. Enable 2-Step Verification in Google Account                 ║');
  console.error('║  2. Go to: myaccount.google.com → Security → App passwords       ║');
  console.error('║  3. Generate a new App Password for "Mail"                       ║');
  console.error('║  4. Update .env file:                                            ║');
  console.error('║                                                                  ║');
  console.error('║     EMAIL_USER=your_gmail@gmail.com                              ║');
  console.error('║     EMAIL_PASS=your_16_char_app_password                         ║');
  console.error('║                                                                  ║');
  console.error('╚══════════════════════════════════════════════════════════════════╝');
  console.error('');
  process.exit(1);
}

// Import routes
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Import services
const { initReminderCron } = require('./utils/reminderService');
const { verifyEmailConnection } = require('./utils/emailService');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Database connection and server start
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/complaint_system';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected successfully');

    // Verify email connection (MANDATORY)
    const emailResult = await verifyEmailConnection();
    if (!emailResult.success) {
      console.error('');
      console.error('❌ EMAIL SYSTEM: Failed to connect to SMTP server');
      console.error('   Error:', emailResult.message);
      console.error('');
      console.error('   Please check your EMAIL_USER and EMAIL_PASS in .env');
      console.error('   Make sure you are using a Gmail App Password, not your regular password.');
      console.error('');
      process.exit(1);
    }

    // Initialize reminder cron job
    initReminderCron();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log('');
      console.log('═══════════════════════════════════════════════════════════════');
      console.log('   📧 REAL-TIME EMAIL SYSTEM: ACTIVE');
      console.log('   ✅ All email notifications will be delivered to real inboxes');
      console.log('═══════════════════════════════════════════════════════════════');
      console.log('');
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;

