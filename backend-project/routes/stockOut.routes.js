const express = require('express');
const StockOut = require('../models/StockOut');
const SparePart = require('../models/SparePart');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/stockout — get all stock-out records
router.get('/', authMiddleware, async (req, res) => {
  try {
    const stockOuts = await StockOut.find()
      .populate('SparePart', 'Name Category UnitPrice Quantity')
      .sort({ createdAt: -1 });
    return res.status(200).json(stockOuts);
  } catch (error) {
    console.error('Get stock-out error:', error);
    return res.status(500).json({ message: 'Server error fetching stock-out records.' });
  }
});

// POST /api/stockout — create record + decrement SparePart quantity
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { SparePart: sparePartId, StockOutQuantity, StockOutUnitPrice, StockOutDate } = req.body;

    if (!sparePartId || !StockOutQuantity || StockOutUnitPrice === undefined || !StockOutDate) {
      return res.status(400).json({ message: 'SparePart, StockOutQuantity, StockOutUnitPrice, and StockOutDate are required.' });
    }

    if (Number(StockOutQuantity) < 1) {
      return res.status(400).json({ message: 'Stock-out quantity must be at least 1.' });
    }

    const sparePart = await SparePart.findById(sparePartId);
    if (!sparePart) {
      return res.status(404).json({ message: 'Spare part not found.' });
    }

    if (Number(StockOutQuantity) > sparePart.Quantity) {
      return res.status(400).json({
        message: `Insufficient stock for ${sparePart.Name}. Available: ${sparePart.Quantity}, Requested: ${StockOutQuantity}.`,
      });
    }

    const stockOutTotalPrice = Number(StockOutQuantity) * Number(StockOutUnitPrice);

    const stockOut = new StockOut({
      SparePart: sparePartId,
      StockOutQuantity: Number(StockOutQuantity),
      StockOutUnitPrice: Number(StockOutUnitPrice),
      StockOutTotalPrice: stockOutTotalPrice,
      StockOutDate: new Date(StockOutDate),
    });
    await stockOut.save();

    // Decrement SparePart quantity and recalculate TotalPrice
    sparePart.Quantity -= Number(StockOutQuantity);
    sparePart.TotalPrice = sparePart.Quantity * sparePart.UnitPrice;
    await sparePart.save();

    const populated = await StockOut.findById(stockOut._id).populate('SparePart', 'Name Category UnitPrice Quantity');
    return res.status(201).json({ message: 'Stock-out recorded successfully.', stockOut: populated });
  } catch (error) {
    console.error('Create stock-out error:', error);
    return res.status(500).json({ message: 'Server error creating stock-out record.' });
  }
});

// GET /api/stockout/:id — get single record
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const stockOut = await StockOut.findById(req.params.id).populate('SparePart', 'Name Category UnitPrice Quantity');
    if (!stockOut) {
      return res.status(404).json({ message: 'Stock-out record not found.' });
    }
    return res.status(200).json(stockOut);
  } catch (error) {
    console.error('Get stock-out by id error:', error);
    return res.status(500).json({ message: 'Server error fetching stock-out record.' });
  }
});

// PUT /api/stockout/:id — update record + re-adjust SparePart quantity
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { SparePart: sparePartId, StockOutQuantity, StockOutUnitPrice, StockOutDate } = req.body;

    if (!sparePartId || !StockOutQuantity || StockOutUnitPrice === undefined || !StockOutDate) {
      return res.status(400).json({ message: 'SparePart, StockOutQuantity, StockOutUnitPrice, and StockOutDate are required.' });
    }

    const stockOut = await StockOut.findById(req.params.id);
    if (!stockOut) {
      return res.status(404).json({ message: 'Stock-out record not found.' });
    }

    const oldSparePartId = stockOut.SparePart.toString();
    const oldQty = stockOut.StockOutQuantity;
    const newQty = Number(StockOutQuantity);

    // Restore old quantity to old spare part
    const oldSparePart = await SparePart.findById(oldSparePartId);
    if (!oldSparePart) {
      return res.status(404).json({ message: 'Original spare part not found.' });
    }
    oldSparePart.Quantity += oldQty;
    oldSparePart.TotalPrice = oldSparePart.Quantity * oldSparePart.UnitPrice;
    await oldSparePart.save();

    // Check new spare part availability
    const newSparePart = await SparePart.findById(sparePartId);
    if (!newSparePart) {
      // Rollback old spare part
      oldSparePart.Quantity -= oldQty;
      oldSparePart.TotalPrice = oldSparePart.Quantity * oldSparePart.UnitPrice;
      await oldSparePart.save();
      return res.status(404).json({ message: 'New spare part not found.' });
    }

    if (newQty > newSparePart.Quantity) {
      // Rollback old spare part
      oldSparePart.Quantity -= oldQty;
      oldSparePart.TotalPrice = oldSparePart.Quantity * oldSparePart.UnitPrice;
      await oldSparePart.save();
      return res.status(400).json({
        message: `Insufficient stock for ${newSparePart.Name}. Available: ${newSparePart.Quantity}, Requested: ${newQty}.`,
      });
    }

    // Deduct new quantity from new spare part
    newSparePart.Quantity -= newQty;
    newSparePart.TotalPrice = newSparePart.Quantity * newSparePart.UnitPrice;
    await newSparePart.save();

    // Update stock-out record
    stockOut.SparePart = sparePartId;
    stockOut.StockOutQuantity = newQty;
    stockOut.StockOutUnitPrice = Number(StockOutUnitPrice);
    stockOut.StockOutTotalPrice = newQty * Number(StockOutUnitPrice);
    stockOut.StockOutDate = new Date(StockOutDate);
    await stockOut.save();

    const populated = await StockOut.findById(stockOut._id).populate('SparePart', 'Name Category UnitPrice Quantity');
    return res.status(200).json({ message: 'Stock-out updated successfully.', stockOut: populated });
  } catch (error) {
    console.error('Update stock-out error:', error);
    return res.status(500).json({ message: 'Server error updating stock-out record.' });
  }
});

// DELETE /api/stockout/:id — delete record + restore SparePart quantity
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const stockOut = await StockOut.findById(req.params.id);
    if (!stockOut) {
      return res.status(404).json({ message: 'Stock-out record not found.' });
    }

    const sparePart = await SparePart.findById(stockOut.SparePart);
    if (sparePart) {
      sparePart.Quantity += stockOut.StockOutQuantity;
      sparePart.TotalPrice = sparePart.Quantity * sparePart.UnitPrice;
      await sparePart.save();
    }

    await StockOut.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'Stock-out record deleted and quantity restored.' });
  } catch (error) {
    console.error('Delete stock-out error:', error);
    return res.status(500).json({ message: 'Server error deleting stock-out record.' });
  }
});

module.exports = router;
