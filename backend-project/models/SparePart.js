const mongoose = require('mongoose');

const sparePartSchema = new mongoose.Schema(
  {
    Name: {
      type: String,
      required: [true, 'Name is required'],
      unique: true,
      trim: true,
    },
    Category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    Quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    UnitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    TotalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

// Auto-calculate TotalPrice before save
sparePartSchema.pre('save', function (next) {
  this.TotalPrice = this.Quantity * this.UnitPrice;
  next();
});

module.exports = mongoose.model('SparePart', sparePartSchema);
