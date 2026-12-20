const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  toggleBlockUser,
  getListings,
  updateListingStatus,
  deleteFakeListing
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Apply admin protection to all routes
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard-stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/block', toggleBlockUser);
router.get('/listings', getListings);
router.put('/listings/:id/status', updateListingStatus);
router.delete('/listings/:id/fake', deleteFakeListing);

module.exports = router;
