const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/school_management')
  .then(() => {
    console.log('✓ MongoDB is running!');
    process.exit(0);
  })
  .catch(err => {
    console.log('✗ MongoDB not running:', err.message);
    process.exit(1);
  });
