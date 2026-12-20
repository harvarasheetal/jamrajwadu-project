const { mongoose } = require('mongoose');


const ReportSchema = new mongoose.Schema({
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reason: {
    type: String,
    required: [true, 'Please add a reason for reporting'],
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ProductSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a product title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  images: {
    type: [String],
    required: [true, 'Please add at least one product image']
  },
  price: {
    type: Number,
    required: [true, 'Please add a product price']
  },
  description: {
    type: String,
    required: [true, 'Please add a product description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category']
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sellerMobile: {
    type: String,
    required: [true, 'Please add a seller mobile number']
  },
  sellerAddress: {
    type: String,
    required: [true, 'Please add a seller address']
  },
  city: {
    type: String,
    required: [true, 'Please add city']
  },
  state: {
    type: String,
    required: [true, 'Please add state']
  },
  status: {
    type: String,
    enum: ['pending','approved', 'rejected'],
    default: 'approved'
  },
  views: {
    type: Number,
    default: 0
  },
  reports: [ReportSchema],
  isFeatured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', ProductSchema);
