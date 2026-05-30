const express = require('express');
const StockIn = require('../models/StockIn');
const SparePart = require('../models/SparePart');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/stockin — get all stock-in records
router.get('/', authMiddleware, async (req, res) => {
  try {
    const stockIns = await StockIn.find()
      .populate('SparePart', 'Name Category UnitPrice')
      .sort({ createdAt: -1 });
    return res.status(200).json(stockIns);
  } catch (error) {
    console.error('Get stock-in error:', error);
    return res.status(500).json({ message: 'Server error fetching stock-in records.' });
  }
});

// POST /api/stockin — create record + increment SparePart quantity
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { SparePart: sparePartId, StockInQuantity, StockInDate } = req.body;

    if (!sparePartId || !StockInQuantity || !StockInDate) {
      return res.status(400).json({ message: 'SparePart, StockInQuantity, and StockInDate are required.' });
    }

    if (Number(StockInQuantity) < 1) {
      return res.status(400).json({ message: 'Stock-in quantity must be at least 1.' });
    }

    const sparePart = await SparePart.findById(sparePartId);
    if (!sparePart) {
      return res.status(404).json({ message: 'Spare part not found.' });
    }

    // Create stock-in record
    const stockIn = new StockIn({
      SparePart: sparePartId,
      StockInQuantity: Number(StockInQuantity),
      StockInDate: new Date(StockInDate),
    });
    await stockIn.save();

    // Increment SparePart quantity and recalculate TotalPrice
    sparePart.Quantity += Number(StockInQuantity);
    sparePart.TotalPrice = sparePart.Quantity * sparePart.UnitPrice;
    await sparePart.save();

    const populated = await StockIn.findById(stockIn._id).populate('SparePart', 'Name Category UnitPrice');
    return res.status(201).json({ message: 'Stock-in recorded successfully.', stockIn: populated });
  } catch (error) {
    console.error('Create stock-in error:', error);
    return res.status(500).json({ message: 'Server error creating stock-in record.' });
  }
});

module.exports = router;
