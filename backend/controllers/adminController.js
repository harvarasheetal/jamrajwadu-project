const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Get Admin dashboard statistics
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalListings = await Product.countDocuments();
    const approvedListings = await Product.countDocuments({ status: 'approved' });
    const pendingListings = await Product.countDocuments({ status: 'pending' });
    const rejectedListings = await Product.countDocuments({ status: 'rejected' });
    const totalCategories = await Category.countDocuments();
    
    // Count listings with reports
    const reportedListings = await Product.countDocuments({ 'reports.0': { $exists: true } });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalListings,
        approvedListings,
        pendingListings,
        rejectedListings,
        totalCategories,
        reportedListings
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle Block/Unblock status of a user
// @route   PUT /api/admin/users/:id/block
// @access  Private/Admin
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot block admin accounts' });
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User has been successfully ${user.isBlocked ? 'blocked' : 'unblocked'}`,
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all listings (pending, approved, rejected) for moderation
// @route   GET /api/admin/listings
// @access  Private/Admin
exports.getListings = async (req, res) => {
  try {
    // Populating seller info
    const listings = await Product.find()
      .populate('sellerId', 'name email mobile')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: listings.length, listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve or Reject a listing
// @route   PUT /api/admin/listings/:id/status
// @access  Private/Admin
exports.updateListingStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid listing status' });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    product.status = status;
    await product.save();

    res.status(200).json({
      success: true,
      message: `Listing status updated to ${status}`,
      product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a fake/reported listing directly
// @route   DELETE /api/admin/listings/:id/fake
// @access  Private/Admin
exports.deleteFakeListing = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Fake/inappropriate listing deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
