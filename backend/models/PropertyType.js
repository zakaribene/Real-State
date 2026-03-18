const mongoose = require('mongoose');

const propertyTypeSchema = new mongoose.Schema({
  typeName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true
});

// Virtual for total properties count
propertyTypeSchema.virtual('totalProperties', {
  ref: 'Property',
  localField: '_id',
  foreignField: 'propertyType',
  count: true
});

propertyTypeSchema.set('toJSON', { virtuals: true });
propertyTypeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('PropertyType', propertyTypeSchema);
