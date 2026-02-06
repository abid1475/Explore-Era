const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  image: {
    type: String, // This will store the image filename
    required: true
  },
  persons: {
    type: Number,
    required: true
  },
  price: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('Destination', destinationSchema);