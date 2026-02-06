const mongoose = require('mongoose');
const { Schema } = mongoose;

mongoose.connect('mongodb://127.0.0.1:27017/ExploreEra', {useNewUrlParser: true,
  useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
.catch((err) => console.log('MongoDB connection error:', err));



const userSchema = new Schema({
  fullname: {
        type: String,
        required: true,
      },
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  isAdmin:{
      type: Boolean,
      default: false
  }
}, {
    timestamps: true // adds createdAt and updatedAt
  });

module.exports = mongoose.model('User', userSchema);
