const express = require('express');
const Inventory = require('../models/Inventory');
const Product = require('../models/Product');
const { auth, adminAuth } = require('../middleware/auth');
const { initializeInventory } = require('../utils/inventoryService');
const router = express.Router();

router.get('/', auth, adminAuth, async (req, res) => {
  try {
    const inventory = await Inventory.find()
      .populate('product')
      .sort({ 'product.name': 1 });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/low-stock', auth, adminAuth, async (req, res) => {
  try {
    const lowStockItems = await Inventory.find({
      $expr: { $lte: ['$quantity', '$threshold'] }
    }).populate('product');
    res.json(lowStockItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:productId', auth, adminAuth, async (req, res) => {
  try {
    const { quantity, threshold } = req.body;
    
    const inventory = await Inventory.findOneAndUpdate(
      { product: req.params.productId },
      { 
        quantity: quantity !== undefined ? quantity : undefined,
        threshold: threshold !== undefined ? threshold : undefined,
        lastUpdated: new Date()
      },
      { new: true, runValidators: true }
    ).populate('product');

    if (!inventory) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/initialize', auth, adminAuth, async (req, res) => {
  try {
    await initializeInventory();
    res.json({ message: 'Inventory initialized successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/stats', auth, adminAuth, async (req, res) => {
  try {
    const stats = await Inventory.aggregate([
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      { $unwind: '$productInfo' },
      {
        $group: {
          _id: '$productInfo.category',
          totalQuantity: { $sum: '$quantity' },
          lowStockCount: {
            $sum: {
              $cond: [{ $lte: ['$quantity', '$threshold'] }, 1, 0]
            }
          },
          products: { $push: '$productInfo' }
        }
      }
    ]);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
