const Product = require('../models/Product');
const User = require('../models/User');
const { uploadSingleFile } = require('../middleware/uploadMiddleware');

// @desc    Get all approved products with filtering/search
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, city, state } = req.query;
    
    // Base query: only approved products for public
    let query = { status: 'approved' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    if (state) {
      query.state = { $regex: state, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const products = await Product.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: 'approved', isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get recent products
// @route   GET /api/products/recent
// @access  Public
exports.getRecentProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: 'approved' })
      .sort({ createdAt: -1 })
      .limit(8);

    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by ID (sanitized based on login status)
// @route   GET /api/products/:id
// @access  Public (Optional Protected)
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    // Increment view counter
    product.views = (product.views || 0) + 1;
    await product.save();

    const resultProduct = product.toObject();
    resultProduct.isContactDetailsRestricted = false;

    res.status(200).json({
      success: true,
      product: resultProduct
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a product listing
// @route   POST /api/products
// @access  Private
exports.createProduct = async (req, res) => {
  try {
    const {
      title,
      price,
      description,
      category,
      sellerMobile,
      sellerAddress,
      city,
      state
    } = req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload at least one image' });
    }

    // Process and upload files
    const imageUrls = [];
    for (const file of req.files) {
      const url = await uploadSingleFile(file, req);
      imageUrls.push(url);
    }

    const isAutoApproved = process.env.AUTO_APPROVE_LISTINGS?.toLowerCase() === 'true' || process.env.NODE_ENV !== 'production';
    const product = await Product.create({
      title,
      price: Number(price),
      description,
      category,
      images: imageUrls,
      sellerId: req.user.id,
      sellerMobile,
      sellerAddress,
      city,
      state,
      status: isAutoApproved ? 'approved' : 'pending'
    });

    res.status(201).json({
      success: true,
      message: isAutoApproved ? 'Listing submitted successfully and approved.' : 'Listing submitted successfully and is pending admin approval.',
      product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a product listing
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    // Make sure user is listing owner or admin
    if (product.sellerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to update this listing' });
    }

    const {
      title,
      price,
      description,
      category,
      sellerMobile,
      sellerAddress,
      city,
      state,
      status // admin can update status here, users reset to pending on update
    } = req.body;

    const updateFields = {
      title,
      price: price ? Number(price) : undefined,
      description,
      category,
      sellerMobile,
      sellerAddress,
      city,
      state
    };

    // If a user updates their product, reset status to pending. If admin, respect passed status.
    if (req.user.role === 'admin' && status) {
      updateFields.status = status;
    } else {
      updateFields.status = 'pending';
    }

    // Preserve existing image URLs if provided, and append new uploads
    let existingImagesFromClient = [];
    if (req.body.existingImages) {
      try {
        existingImagesFromClient = JSON.parse(req.body.existingImages);
      } catch (parseError) {
        return res.status(400).json({ success: false, message: 'Invalid existingImages payload' });
      }
    }

    if (req.files && req.files.length > 0) {
      const imageUrls = [];
      for (const file of req.files) {
        const url = await uploadSingleFile(file, req);
        imageUrls.push(url);
      }
      updateFields.images = [...existingImagesFromClient, ...imageUrls];
    } else if (existingImagesFromClient.length > 0) {
      updateFields.images = existingImagesFromClient;
    }

    if (updateFields.images && updateFields.images.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload at least one image' });
    }

    // Clean undefined fields
    Object.keys(updateFields).forEach(key => updateFields[key] === undefined && delete updateFields[key]);

    product = await Product.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: req.user.role === 'admin' ? 'Listing updated' : 'Listing updated, pending admin re-approval',
      product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product listing
// @route   DELETE /api/products/:id
// @access  Private
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    // Make sure user is listing owner or admin
    if (product.sellerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this listing' });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Listing removed successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Report a product listing
// @route   POST /api/products/:id/report
// @access  Private
exports.reportProduct = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, message: 'Please provide a reason for reporting' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    // Check if already reported by this user
    const alreadyReported = product.reports.some(
      report => report.reporterId.toString() === req.user.id
    );

    if (alreadyReported) {
      return res.status(400).json({ success: false, message: 'You have already reported this listing' });
    }

    product.reports.push({
      reporterId: req.user.id,
      reason
    });

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Listing reported successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle product in wishlist
// @route   POST /api/products/:id/favorite
// @access  Private
exports.toggleFavorite = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const productId = req.params.id;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const index = user.wishlist.indexOf(productId);
    let isFavorite = false;

    if (index === -1) {
      user.wishlist.push(productId);
      isFavorite = true;
    } else {
      user.wishlist.splice(index, 1);
    }

    await user.save();

    res.status(200).json({
      success: true,
      isFavorite,
      message: isFavorite ? 'Added to favorites' : 'Removed from favorites'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user's own listings with statistics
// @route   GET /api/products/my-listings
// @access  Private
exports.getMyListings = async (req, res) => {
  try {
    const listings = await Product.find({ sellerId: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
