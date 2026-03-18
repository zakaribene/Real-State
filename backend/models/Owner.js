const mongoose = require('mongoose');

const ownerSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Virtual for total properties count
ownerSchema.virtual('totalProperties', {
  ref: 'Property',
  localField: '_id',
  foreignField: 'owner',
  count: true
});

ownerSchema.set('toJSON', { virtuals: true });
ownerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Owner', ownerSchema);
