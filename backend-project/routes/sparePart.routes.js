const express = require('express');
const SparePart = require('../models/SparePart');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/spareparts — get all spare parts
router.get('/', authMiddleware, async (req, res) => {
  try {
    const spareParts = await SparePart.find().sort({ createdAt: -1 });
    return res.status(200).json(spareParts);
  } catch (error) {
    console.error('Get spare parts error:', error);
    return res.status(500).json({ message: 'Server error fetching spare parts.' });
  }
});

// POST /api/spareparts — create new spare part
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { Name, Category, Quantity, UnitPrice } = req.body;

    if (!Name || !Category || Quantity === undefined || UnitPrice === undefined) {
      return res.status(400).json({ message: 'Name, Category, Quantity, and UnitPrice are required.' });
    }

    if (Quantity < 0) {
      return res.status(400).json({ message: 'Quantity cannot be negative.' });
    }

    if (UnitPrice < 0) {
      return res.status(400).json({ message: 'Unit price cannot be negative.' });
    }

    const existing = await SparePart.findOne({ Name: Name.trim() });
    if (existing) {
      return res.status(409).json({ message: `A spare part named "${Name}" already exists.` });
    }

    const sparePart = new SparePart({
      Name: Name.trim(),
      Category: Category.trim(),
      Quantity: Number(Quantity),
      UnitPrice: Number(UnitPrice),
      TotalPrice: Number(Quantity) * Number(UnitPrice),
    });

    await sparePart.save();
    return res.status(201).json({ message: 'Spare part created successfully.', sparePart });
  } catch (error) {
    console.error('Create spare part error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A spare part with that name already exists.' });
    }
    return res.status(500).json({ message: 'Server error creating spare part.' });
  }
});

module.exports = router;
