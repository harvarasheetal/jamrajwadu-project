const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to Database


connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Root path API info
app.get('/api', (req, res) => {
  res.json({
    name: 'EasySell API',
    version: '1.0.0',
    status: 'running'
  });
});

// Database seeding helper
const seedDatabase = async () => {
  try {
    const Category = require('./models/Category');
    const User = require('./models/User');

    // 1. Seed Categories
    const categoriesCount = await Category.countDocuments();
    if (categoriesCount === 0) {
      const defaultCategories = [
        { name: 'Electronics', icon: 'devices' },
        { name: 'Vehicles', icon: 'directions_car' },
        { name: 'Furniture', icon: 'chair' },
        { name: 'Books', icon: 'book' },
        { name: 'Fashion & Clothes', icon: 'checkroom' },
        { name: 'Sports & Outdoors', icon: 'sports_soccer' },
        { name: 'Property & Rent', icon: 'home' },
        { name: 'Toys & Hobbies', icon: 'toys' },
        { name: 'Food', icon: 'restaurant' },
        { name: 'Medical', icon: 'medical_services' },
        { name: 'Farming', icon: 'agriculture' },
        { name: 'Industries', icon: 'factory' },
        { name: 'Education', icon: 'school' }
      ];
      await Category.create(defaultCategories);
      console.log('Default categories seeded successfully.');
    } else {
      const defaultCategories = [
        { name: 'Electronics', icon: 'devices' },
        { name: 'Vehicles', icon: 'directions_car' },
        { name: 'Furniture', icon: 'chair' },
        { name: 'Books', icon: 'book' },
        { name: 'Fashion & Clothes', icon: 'checkroom' },
        { name: 'Sports & Outdoors', icon: 'sports_soccer' },
        { name: 'Property & Rent', icon: 'home' },
        { name: 'Toys & Hobbies', icon: 'toys' },
        { name: 'Food', icon: 'restaurant' },
        { name: 'Medical', icon: 'medical_services' },
        { name: 'Farming', icon: 'agriculture' },
        { name: 'Industries', icon: 'factory' },
        { name: 'Education', icon: 'school' }
      ];
      await Promise.all(defaultCategories.map((category) =>
        Category.updateOne(
          { name: category.name },
          {
            $set: {
              ...category,
              slug: category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
            }
          },
          { upsert: true }
        )
      ));
      console.log('Missing categories synchronized successfully.');
    }

    // 2. Seed Admin User
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const adminUser = new User({
        name: 'EasySell Admin',
        email: 'admin@easysell.com',
        mobile: '9999999999',
        password: 'adminpassword',
        role: 'admin',
        isVerified: true
      });
      await adminUser.save();
      console.log(`\n===========================================`);
      console.log(`[SEED] Admin User Created Successfully:`);
      console.log(`Email: admin@easysell.com`);
      console.log(`Password: adminpassword`);
      console.log(`Mobile: 9999999999`);
      console.log(`===========================================\n`);
    }
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
};

// Seed categories and admin after DB connection establishes
setTimeout(seedDatabase, 3000);

const PORT = process.env.PORT || 5008;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
