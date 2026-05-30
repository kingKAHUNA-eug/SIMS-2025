const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    Username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
    },
    Password: {
      type: String,
      required: [true, 'Password is required'],
    },
    Role: {
      type: String,
      default: 'manager',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
