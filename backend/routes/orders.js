const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Inventory = require('../models/Inventory');
const { auth } = require('../middleware/auth');
const { updateInventory, checkLowStock } = require('../utils/inventoryService');
const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { items, deliveryAddress } = req.body;
    
    let totalAmount = 0;
    const processedItems = [];

    for (const item of items) {
      const base = await Product.findById(item.base);
      const sauce = await Product.findById(item.sauce);
      const cheese = await Product.findById(item.cheese);
      
      if (!base || !sauce || !cheese) {
        return res.status(400).json({ message: 'Invalid product selection' });
      }

      let itemPrice = base.price + sauce.price + cheese.price;

      if (item.veggies && item.veggies.length > 0) {
        const veggies = await Product.find({ _id: { $in: item.veggies } });
        itemPrice += veggies.reduce((sum, veggie) => sum + veggie.price, 0);
      }

      if (item.meats && item.meats.length > 0) {
        const meats = await Product.find({ _id: { $in: item.meats } });
        itemPrice += meats.reduce((sum, meat) => sum + meat.price, 0);
      }

      processedItems.push({
        ...item,
        price: itemPrice
      });

      totalAmount += itemPrice * (item.quantity || 1);
    }

    const order = new Order({
      user: req.user._id,
      items: processedItems,
      totalAmount,
      deliveryAddress,
      status: 'pending'
    });

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.base items.sauce items.cheese items.veggies items.meats')
      .sort('-createdAt');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.base items.sauce items.cheese items.veggies items.meats')
      .sort('-createdAt');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (status === 'order_received' && order.paymentStatus === 'paid') {
      await updateInventory(order.items);
      await checkLowStock();
    }

    const io = req.app.get('socketio');
    io.to(order._id.toString()).emit('orderStatusUpdate', {
      orderId: order._id,
      status: order.status
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.base items.sauce items.cheese items.veggies items.meats');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
