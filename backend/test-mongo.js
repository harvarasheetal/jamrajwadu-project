require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('CONNECTED_TO_MONGO');
    process.exit(0);
  })
  .catch((err) => {
    console.error('MONGO_CONNECT_ERROR');
    console.error(err);
    process.exit(1);
  });
