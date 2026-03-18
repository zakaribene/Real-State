const express = require('express');
const { body, validationResult } = require('express-validator');
const Tenant = require('../models/Tenant');
const Property = require('../models/Property');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/tenants
// @desc    Get all tenants with pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    let query = {};
    if (search) {
      query = {
        $or: [
          { fullName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phoneNumber: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const tenants = await Tenant.find(query)
      .populate('rentedProperty', 'location price')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Tenant.countDocuments(query);

    res.json({
      tenants,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tenants/:id
// @desc    Get single tenant
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id)
      .populate('rentedProperty');
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    res.json(tenant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tenants
// @desc    Create tenant
// @access  Private
router.post('/', auth, [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phoneNumber').notEmpty().withMessage('Phone number is required'),
  body('occupation').notEmpty().withMessage('Occupation is required'),
  body('status').optional().isIn(['Paid', 'Inactive']).withMessage('Status must be Paid or Inactive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullName, email, phoneNumber, occupation, rentedProperty, status } = req.body;

    // Check if email already exists
    const existingTenant = await Tenant.findOne({ email });
    if (existingTenant) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Verify property exists if provided
    if (rentedProperty) {
      const property = await Property.findById(rentedProperty);
      if (!property) {
        return res.status(400).json({ message: 'Property not found' });
      }
    }

    const tenant = new Tenant({
      fullName,
      email,
      phoneNumber,
      occupation,
      rentedProperty: rentedProperty || null,
      status: status || 'Paid'
    });

    await tenant.save();
    await tenant.populate('rentedProperty', 'location price');

    res.status(201).json(tenant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tenants/:id
// @desc    Update tenant
// @access  Private
router.put('/:id', auth, [
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('status').optional().isIn(['Paid', 'Inactive']).withMessage('Status must be Paid or Inactive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const tenant = await Tenant.findById(req.params.id);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    const { fullName, email, phoneNumber, occupation, rentedProperty, status } = req.body;

    if (fullName) tenant.fullName = fullName;
    if (email) {
      const emailExists = await Tenant.findOne({ email, _id: { $ne: tenant._id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already exists' });
      }
      tenant.email = email;
    }
    if (phoneNumber) tenant.phoneNumber = phoneNumber;
    if (occupation) tenant.occupation = occupation;
    if (rentedProperty !== undefined) {
      if (rentedProperty) {
        const property = await Property.findById(rentedProperty);
        if (!property) {
          return res.status(400).json({ message: 'Property not found' });
        }
      }
      tenant.rentedProperty = rentedProperty || null;
    }
    if (status) tenant.status = status;

    await tenant.save();
    await tenant.populate('rentedProperty', 'location price');

    res.json(tenant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tenants/:id
// @desc    Delete tenant
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const tenant = await Tenant.findById(req.params.id);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    await Tenant.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tenant deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
