require('dotenv').config();
const mongoose = require('mongoose');

// Test using the URI from .env
const URI = process.env.MONGODB_URI;

console.log('Testing MongoDB connection...');
console.log('Using URI:', URI);
mongoose.connect(URI)
  .then(() => {
    console.log('✅ SUCCESS! MongoDB Connected to:', mongoose.connection.host);
    process.exit(0);
  })
  .catch(err => {
    console.log('❌ FAILED:', err.message);
    process.exit(1);
  });
