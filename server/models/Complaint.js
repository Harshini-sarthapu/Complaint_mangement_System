const mongoose = require('mongoose');

// Generate unique complaint ID
const generateComplaintId = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `CMP-${timestamp}-${random}`;
};

const complaintSchema = new mongoose.Schema({
    complaintId: {
        type: String,
        unique: true,
        default: generateComplaintId
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: [
            'Infrastructure',
            'Water Supply',
            'Electricity',
            'Sanitation',
            'Roads',
            'Public Safety',
            'Healthcare',
            'Education',
            'Transportation',
            'Environment',
            'Other'
        ]
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        minlength: [10, 'Description must be at least 10 characters']
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium'
    },
    department: {
        type: String,
        default: 'Unassigned',
        enum: [
            'Unassigned',
            'Public Works',
            'Water Department',
            'Electricity Board',
            'Health Department',
            'Education Department',
            'Transport Authority',
            'Environment Agency',
            'Municipal Corporation',
            'Police Department'
        ]
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
        default: 'Pending'
    },
    attachment: {
        type: String,
        default: null
    },
    remarks: [{
        text: String,
        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        addedAt: {
            type: Date,
            default: Date.now
        }
    }],
    resolvedAt: {
        type: Date,
        default: null
    },
    assignedTo: {
        name: {
            type: String,
            default: null
        },
        email: {
            type: String,
            default: null
        }
    },
    lastReminderSent: {
        type: Date,
        default: null
    },
    assignedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Index for faster queries
complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ user: 1, createdAt: -1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ priority: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
