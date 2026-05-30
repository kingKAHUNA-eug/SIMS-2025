const mongoose = require('mongoose');

const stockOutSchema = new mongoose.Schema(
  {
    SparePart: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SparePart',
      required: [true, 'SparePart reference is required'],
    },
    StockOutQuantity: {
      type: Number,
      required: [true, 'Stock-out quantity is required'],
      min: [1, 'Stock-out quantity must be at least 1'],
    },
    StockOutUnitPrice: {
      type: Number,
      required: [true, 'Stock-out unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    StockOutTotalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    StockOutDate: {
      type: Date,
      required: [true, 'Stock-out date is required'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockOut', stockOutSchema);
