const Complaint = require('../models/Complaint');
const { sendStatusUpdateEmail, sendComplaintResolvedEmail, sendAssignmentEmail, sendResolutionConfirmationToOfficer } = require('../utils/emailService');

// @desc    Get all complaints (with filters)
// @route   GET /api/admin/complaints
// @access  Private/Admin
exports.getAllComplaints = async (req, res) => {
    try {
        const {
            status,
            category,
            priority,
            department,
            search,
            startDate,
            endDate,
            page = 1,
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        const query = {};

        // Apply filters
        if (status && status !== 'all') query.status = status;
        if (category && category !== 'all') query.category = category;
        if (priority && priority !== 'all') query.priority = priority;
        if (department && department !== 'all') query.department = department;

        // Search by complaint ID or description
        if (search) {
            query.$or = [
                { complaintId: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { name: { $regex: search, $options: 'i' } }
            ];
        }

        // Date range filter
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

        const complaints = await Complaint.find(query)
            .populate('user', 'name email')
            .sort(sortOptions)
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
        console.error('Get all complaints error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch complaints'
        });
    }
};

// @desc    Get single complaint by ID (Admin)
// @route   GET /api/admin/complaints/:id
// @access  Private/Admin
exports.getComplaintById = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id)
            .populate('user', 'name email')
            .populate('remarks.addedBy', 'name role');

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

// @desc    Update complaint (status, department, add remarks)
// @route   PUT /api/admin/complaints/:id
// @access  Private/Admin
exports.updateComplaint = async (req, res) => {
    try {
        const { status, department, remark, assignedTo } = req.body;

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        const previousStatus = complaint.status;
        const previousAssignee = complaint.assignedTo?.email;
        let isNewAssignment = false;

        // Update fields
        if (status) complaint.status = status;
        if (department) complaint.department = department;

        // Handle assignment
        if (assignedTo && assignedTo.name && assignedTo.email) {
            // Check if this is a new assignment or reassignment
            if (!previousAssignee || previousAssignee !== assignedTo.email) {
                isNewAssignment = true;
                complaint.assignedTo = {
                    name: assignedTo.name,
                    email: assignedTo.email
                };
                complaint.assignedAt = new Date();
                complaint.lastReminderSent = null; // Reset reminder for new assignment
            }
        }

        // Add remark if provided
        if (remark) {
            complaint.remarks.push({
                text: remark,
                addedBy: req.user.id,
                addedAt: new Date()
            });
        }

        // Set resolved date if status changed to Resolved
        if (status === 'Resolved' && previousStatus !== 'Resolved') {
            complaint.resolvedAt = new Date();
        }

        await complaint.save();

        // Populate for response
        await complaint.populate('remarks.addedBy', 'name role');

        // Send email notifications
        try {
            // Send assignment email if newly assigned
            if (isNewAssignment) {
                await sendAssignmentEmail(complaint);
            }

            // Send status update email
            if (status && status !== previousStatus) {
                if (status === 'Resolved') {
                    // Send to student
                    await sendComplaintResolvedEmail(complaint);
                    // Send to assigned officer (if exists)
                    await sendResolutionConfirmationToOfficer(complaint);
                } else {
                    await sendStatusUpdateEmail(complaint, previousStatus);
                }
            }
        } catch (emailError) {
            console.error('Email sending failed:', emailError.message);
        }

        res.status(200).json({
            success: true,
            message: 'Complaint updated successfully',
            data: { complaint }
        });
    } catch (error) {
        console.error('Update complaint error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update complaint'
        });
    }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
    try {
        // Get status counts
        const statusStats = await Complaint.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get category distribution
        const categoryStats = await Complaint.aggregate([
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get priority distribution
        const priorityStats = await Complaint.aggregate([
            {
                $group: {
                    _id: '$priority',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get recent complaints
        const recentComplaints = await Complaint.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('user', 'name email');

        // Get complaints this month
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const monthlyCount = await Complaint.countDocuments({
            createdAt: { $gte: startOfMonth }
        });

        // Format stats
        const formattedStats = {
            total: 0,
            pending: 0,
            inProgress: 0,
            resolved: 0,
            rejected: 0,
            monthlyCount
        };

        statusStats.forEach(stat => {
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
            data: {
                stats: formattedStats,
                categoryStats,
                priorityStats,
                recentComplaints
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch statistics'
        });
    }
};
