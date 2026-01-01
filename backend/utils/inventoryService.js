const Inventory = require('../models/Inventory');
const Product = require('../models/Product');
const { sendLowStockEmail } = require('./emailService');

const updateInventory = async (orderItems) => {
  for (const item of orderItems) {
    const itemsToUpdate = [
      item.base,
      item.sauce,
      item.cheese,
      ...(item.veggies || []),
      ...(item.meats || [])
    ];

    for (const productId of itemsToUpdate) {
      const inventory = await Inventory.findOne({ product: productId });
      if (inventory) {
        inventory.quantity -= (item.quantity || 1);
        inventory.lastUpdated = new Date();
        await inventory.save();
      }
    }
  }
};

const checkLowStock = async () => {
  const lowStockItems = await Inventory.find({
    $expr: { $lte: ['$quantity', '$threshold'] }
  }).populate('product');

  for (const item of lowStockItems) {
    await sendLowStockEmail(
      item.product.name,
      item.quantity,
      item.threshold
    );
  }
};

const initializeInventory = async () => {
  const products = await Product.find();
  
  for (const product of products) {
    const existingInventory = await Inventory.findOne({ product: product._id });
    
    if (!existingInventory) {
      await Inventory.create({
        product: product._id,
        quantity: 100,
        threshold: 20
      });
    }
  }
};

module.exports = {
  updateInventory,
  checkLowStock,
  initializeInventory
};
