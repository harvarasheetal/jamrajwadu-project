const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('MONGO_URI present:', !!process.env.MONGO_URI);
    const conn = await mongoose.connect(process.env.MONGO_URI );
    console.log(`mongoose Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`mongoose Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
