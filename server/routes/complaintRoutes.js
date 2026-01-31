const express = require('express');
const router = express.Router();
const {
    createComplaint,
    getUserComplaints,
    getComplaintById,
    getUserStats
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All routes are protected
router.use(protect);

// Routes
router.post('/', upload.single('attachment'), createComplaint);
router.get('/', getUserComplaints);
router.get('/stats', getUserStats);
router.get('/:id', getComplaintById);

module.exports = router;
