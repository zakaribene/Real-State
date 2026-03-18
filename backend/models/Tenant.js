const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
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
  occupation: {
    type: String,
    required: true
  },
  rentedProperty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    default: null
  },
  status: {
    type: String,
    enum: ['Paid', 'Inactive'],
    default: 'Paid'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Tenant', tenantSchema);
