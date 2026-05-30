const express = require('express');
const SparePart = require('../models/SparePart');
const StockIn = require('../models/StockIn');
const StockOut = require('../models/StockOut');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/reports/stock-status — daily stock status report
router.get('/stock-status', authMiddleware, async (req, res) => {
  try {
    const spareParts = await SparePart.find().sort({ Name: 1 });

    const report = await Promise.all(
      spareParts.map(async (part) => {
        // Total ever stocked in
        const stockIns = await StockIn.aggregate([
          { $match: { SparePart: part._id } },
          { $group: { _id: null, total: { $sum: '$StockInQuantity' } } },
        ]);
        const totalStockedIn = stockIns.length > 0 ? stockIns[0].total : 0;

        // Total ever stocked out
        const stockOuts = await StockOut.aggregate([
          { $match: { SparePart: part._id } },
          { $group: { _id: null, total: { $sum: '$StockOutQuantity' } } },
        ]);
        const totalStockedOut = stockOuts.length > 0 ? stockOuts[0].total : 0;

        return {
          _id: part._id,
          Name: part.Name,
          Category: part.Category,
          StoredQuantity: totalStockedIn,
          StockOutQuantity: totalStockedOut,
          RemainingQuantity: part.Quantity,
          UnitPrice: part.UnitPrice,
          TotalPrice: part.TotalPrice,
        };
      })
    );

    const grandTotal = {
      StoredQuantity: report.reduce((sum, r) => sum + r.StoredQuantity, 0),
      StockOutQuantity: report.reduce((sum, r) => sum + r.StockOutQuantity, 0),
      RemainingQuantity: report.reduce((sum, r) => sum + r.RemainingQuantity, 0),
    };

    return res.status(200).json({ report, grandTotal });
  } catch (error) {
    console.error('Stock status report error:', error);
    return res.status(500).json({ message: 'Server error generating stock status report.' });
  }
});

// GET /api/reports/stockout-daily?date=YYYY-MM-DD — daily stock-out report
router.get('/stockout-daily', authMiddleware, async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date query parameter is required (format: YYYY-MM-DD).' });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const stockOuts = await StockOut.find({
      StockOutDate: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate('SparePart', 'Name Category')
      .sort({ StockOutDate: 1 });

    const totalValue = stockOuts.reduce((sum, s) => sum + s.StockOutTotalPrice, 0);

    return res.status(200).json({ date, stockOuts, totalValue });
  } catch (error) {
    console.error('Daily stock-out report error:', error);
    return res.status(500).json({ message: 'Server error generating daily stock-out report.' });
  }
});

module.exports = router;
