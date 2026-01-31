const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { sendComplaintRegisteredEmail, sendNewComplaintToAdminEmail } = require('../utils/emailService');

// @desc    Create new complaint
// @route   POST /api/complaints
// @access  Private
exports.createComplaint = async (req, res) => {
    try {
        const { category, description, priority } = req.body;

        // Create complaint with user info
        const complaint = await Complaint.create({
            user: req.user.id,
            name: req.user.name,
            email: req.user.email,
            category,
            description,
            priority: priority || 'Medium',
            attachment: req.file ? `/uploads/${req.file.filename}` : null
        });

        // Send confirmation email to student
        try {
            await sendComplaintRegisteredEmail(complaint);
        } catch (emailError) {
            console.error('Student email sending failed:', emailError.message);
            // Don't fail the request if email fails
        }

        // Send notification email to all admins
        try {
            const admins = await User.find({ role: 'admin' });
            for (const admin of admins) {
                await sendNewComplaintToAdminEmail(complaint, admin.email);
            }
        } catch (emailError) {
            console.error('Admin notification email failed:', emailError.message);
            // Don't fail the request if email fails
        }

        res.status(201).json({
            success: true,
            message: 'Complaint submitted successfully',
            data: { complaint }
        });
    } catch (error) {
        console.error('Create complaint error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to submit complaint'
        });
    }
};

// @desc    Get all complaints for current user
// @route   GET /api/complaints
// @access  Private
exports.getUserComplaints = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const query = { user: req.user.id };
        if (status && status !== 'all') {
            query.status = status;
        }

        const complaints = await Complaint.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await Complaint.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                complaints,
                pagination: {
                    current: parseInt(page),
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Get complaints error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch complaints'
        });
    }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
exports.getComplaintById = async (req, res) => {
    try {
        const complaint = await Complaint.findOne({
            _id: req.params.id,
            user: req.user.id
        }).populate('remarks.addedBy', 'name role');

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { complaint }
        });
    } catch (error) {
        console.error('Get complaint error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch complaint'
        });
    }
};

// @desc    Get user's complaint statistics
// @route   GET /api/complaints/stats
// @access  Private
exports.getUserStats = async (req, res) => {
    try {
        const stats = await Complaint.aggregate([
            { $match: { user: req.user._id } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const formattedStats = {
            total: 0,
            pending: 0,
            inProgress: 0,
            resolved: 0,
            rejected: 0
        };

        stats.forEach(stat => {
            formattedStats.total += stat.count;
            switch (stat._id) {
                case 'Pending':
                    formattedStats.pending = stat.count;
                    break;
                case 'In Progress':
                    formattedStats.inProgress = stat.count;
                    break;
                case 'Resolved':
                    formattedStats.resolved = stat.count;
                    break;
                case 'Rejected':
                    formattedStats.rejected = stat.count;
                    break;
            }
        });

        res.status(200).json({
            success: true,
            data: { stats: formattedStats }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch statistics'
        });
    }
};
