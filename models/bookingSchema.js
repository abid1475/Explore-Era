const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  name: {
    type: String,
  },
  email: {
    type: String,
  },
  contact: {
    type: String,
   
  },
  from: {
    type: String,
  },
  to: {
    type: String,
  },
  adults: {
    type: Number,
    max: [3, "You can only book for a maximum of 5 adults"],
  },
  friends: {
    type: Number,
    max: [5, "You can only book for a maximum of 5 friends"],
  },
  travelClass: {
    type: String,
  },
  departureDate: {
    type: Date,
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Booking', bookingSchema);