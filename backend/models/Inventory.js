const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  threshold: {
    type: Number,
    default: 20
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

inventorySchema.index({ product: 1 }, { unique: true });

module.exports = mongoose.model('Inventory', inventorySchema);
