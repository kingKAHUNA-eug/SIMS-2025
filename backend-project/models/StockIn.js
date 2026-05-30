const mongoose = require('mongoose');

const stockInSchema = new mongoose.Schema(
  {
    SparePart: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SparePart',
      required: [true, 'SparePart reference is required'],
    },
    StockInQuantity: {
      type: Number,
      required: [true, 'Stock-in quantity is required'],
      min: [1, 'Stock-in quantity must be at least 1'],
    },
    StockInDate: {
      type: Date,
      required: [true, 'Stock-in date is required'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockIn', stockInSchema);
