const express = require('express');
const router = express.Router();
const {
    getAllComplaints,
    getComplaintById,
    updateComplaint,
    getDashboardStats
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All routes require admin authentication
router.use(protect);
router.use(adminOnly);

// Routes
router.get('/stats', getDashboardStats);
router.get('/complaints', getAllComplaints);
router.get('/complaints/:id', getComplaintById);
router.put('/complaints/:id', updateComplaint);

module.exports = router;
