const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    stubId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    category: {
      type: String,
      required: true,
      enum: ['Audio', 'Wearables', 'Peripherals', 'Power & Charging', 'Displays']
    },
    image: {
      type: String,
      default: '/images/1.jpg'
    },
    description: {
      type: String,
      default: ''
    },
    stock: {
      type: Number,
      min: 0,
      default: 10
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Product', productSchema);
