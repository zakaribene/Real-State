const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  propertyType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PropertyType',
    required: true
  },
  status: {
    type: String,
    enum: ['Rented', 'Available', 'Sold'],
    default: 'Available'
  },
  location: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Owner',
    required: true
  },
  images: [{
    type: String,
    default: []
  }],
  description: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Property', propertySchema);
