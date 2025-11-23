const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true},
    description: { type: String, required: true},
    price: { type: Number, required: true},
    image: { type: [String], required: true},
    location: { type: String, required: true},
    status: { type: String, enum: ['Available', 'Rented', 'Unavailable'], default: 'Available' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' , required: true},
    features: { type: [String],required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User',required: true},
    rating: { type: Number, default: 0.0, required: true}, 
  },
  { timestamps: true } // Automatically add createdAt and updatedAt fields
);

module.exports = mongoose.model('Item', itemSchema);
