const express = require('express');
const router = express.Router();
const {
  getProducts,
  getFeaturedProducts,
  getRecentProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  reportProduct,
  toggleFavorite,
  getMyListings
} = require('../controllers/productController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

// Public listings search and statistics
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/recent', getRecentProducts);

// User listings overview
router.get('/my-listings', protect, getMyListings);

// Individual listing actions
router.get('/:id', optionalProtect, getProductById);
router.post('/', protect, upload.array('images', 5), createProduct);
router.put('/:id', protect, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, deleteProduct);

// Reports and Favorites
router.post('/:id/report', protect, reportProduct);
router.post('/:id/favorite', protect, toggleFavorite);

module.exports = router;
