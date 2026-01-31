const cron = require('node-cron');
const Complaint = require('../models/Complaint');
const { sendReminderEmail } = require('./emailService');

// Calculate days pending
const getDaysPending = (createdAt) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffTime = Math.abs(now - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// Process reminders for unresolved assigned complaints
const processReminders = async () => {
    console.log('⏰ Running reminder job at:', new Date().toISOString());

    try {
        // Find complaints that:
        // 1. Are NOT resolved or rejected
        // 2. Have an assigned person with email
        // 3. Either never had a reminder OR last reminder was 24+ hours ago
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const complaints = await Complaint.find({
            status: { $nin: ['Resolved', 'Rejected'] },
            'assignedTo.email': { $exists: true, $ne: null },
            $or: [
                { lastReminderSent: null },
                { lastReminderSent: { $lt: twentyFourHoursAgo } }
            ]
        }).populate('user', 'name email');

        console.log(`📋 Found ${complaints.length} complaints needing reminders`);

        for (const complaint of complaints) {
            try {
                const daysPending = getDaysPending(complaint.createdAt);

                await sendReminderEmail(complaint, daysPending);

                // Update last reminder sent
                complaint.lastReminderSent = new Date();
                await complaint.save();

                console.log(`✅ Reminder sent for ${complaint.complaintId} to ${complaint.assignedTo.email}`);
            } catch (emailError) {
                console.error(`❌ Failed to send reminder for ${complaint.complaintId}:`, emailError.message);
            }
        }

        console.log('✅ Reminder job completed');
    } catch (error) {
        console.error('❌ Reminder job error:', error.message);
    }
};

// Initialize cron job - runs every 24 hours at 9 AM
const initReminderCron = () => {
    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', () => {
        processReminders();
    }, {
        scheduled: true,
        timezone: "Asia/Kolkata"
    });

    console.log('✅ Reminder cron job initialized (runs daily at 9 AM IST)');

    // Also run once on startup after a delay (for testing)
    // Remove this in production if you don't want immediate execution
    setTimeout(() => {
        console.log('🔄 Running initial reminder check...');
        processReminders();
    }, 10000); // Run 10 seconds after startup
};

// Manual trigger for testing
const triggerReminders = async () => {
    console.log('🔧 Manual reminder trigger');
    await processReminders();
};

module.exports = {
    initReminderCron,
    triggerReminders
};
