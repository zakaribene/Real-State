const express = require('express');
const { body, validationResult } = require('express-validator');
const Deal = require('../models/Deal');
const Property = require('../models/Property');
const Owner = require('../models/Owner');
const Tenant = require('../models/Tenant');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/deals
// @desc    Get all deals with pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    const search = (req.query.search || '').trim();

    let query = {};
    if (search) {
      const or = [
        { dealType: { $regex: search, $options: 'i' } },
        { paymentMethod: { $regex: search, $options: 'i' } },
        { status: { $regex: search, $options: 'i' } }
      ];

      const asNumber = Number(search);
      if (!Number.isNaN(asNumber)) {
        or.push({ amount: asNumber });
      }

      query = { $or: or };
    }

    const deals = await Deal.find(query)
      .populate('property', 'location price status')
      .populate('owner', 'fullName email')
      .populate('tenant', 'fullName email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Deal.countDocuments(query);

    res.json({
      deals,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/deals/:id
// @desc    Get single deal
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id)
      .populate('property')
      .populate('owner')
      .populate('tenant');
    
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }
    res.json(deal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/deals
// @desc    Create deal
// @access  Private
router.post('/', auth, [
  body('property').notEmpty().withMessage('Property is required'),
  body('owner').notEmpty().withMessage('Owner is required'),
  body('dealType').isIn(['Rent', 'Sale']).withMessage('Deal type must be Rent or Sale'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('paymentMethod').isIn(['Cash', 'Bank Transfer', 'Cheque', 'Credit Card', 'Other']).withMessage('Invalid payment method'),
  body('status').optional().isIn(['Pending', 'Completed', 'Cancelled']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { property, owner, tenant, dealType, amount, date, paymentMethod, status } = req.body;

    // Verify property and owner exist
    const propertyExists = await Property.findById(property);
    const ownerExists = await Owner.findById(owner);

    if (!propertyExists) {
      return res.status(400).json({ message: 'Property not found' });
    }
    if (!ownerExists) {
      return res.status(400).json({ message: 'Owner not found' });
    }

    // Verify tenant if provided
    if (tenant) {
      const tenantExists = await Tenant.findById(tenant);
      if (!tenantExists) {
        return res.status(400).json({ message: 'Tenant not found' });
      }
    }

    const deal = new Deal({
      property,
      owner,
      tenant: tenant || null,
      dealType,
      amount: parseFloat(amount),
      date: date ? new Date(date) : new Date(),
      paymentMethod,
      status: status || 'Pending'
    });

    await deal.save();
    await deal.populate('property', 'location price status');
    await deal.populate('owner', 'fullName email');
    await deal.populate('tenant', 'fullName email');

    res.status(201).json(deal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/deals/:id
// @desc    Update deal
// @access  Private
router.put('/:id', auth, [
  body('dealType').optional().isIn(['Rent', 'Sale']).withMessage('Deal type must be Rent or Sale'),
  body('amount').optional().isNumeric().withMessage('Amount must be a number'),
  body('paymentMethod').optional().isIn(['Cash', 'Bank Transfer', 'Cheque', 'Credit Card', 'Other']).withMessage('Invalid payment method'),
  body('status').optional().isIn(['Pending', 'Completed', 'Cancelled']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const deal = await Deal.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    const { property, owner, tenant, dealType, amount, date, paymentMethod, status } = req.body;

    if (property) {
      const propertyExists = await Property.findById(property);
      if (!propertyExists) {
        return res.status(400).json({ message: 'Property not found' });
      }
      deal.property = property;
    }
    if (owner) {
      const ownerExists = await Owner.findById(owner);
      if (!ownerExists) {
        return res.status(400).json({ message: 'Owner not found' });
      }
      deal.owner = owner;
    }
    if (tenant !== undefined) {
      if (tenant) {
        const tenantExists = await Tenant.findById(tenant);
        if (!tenantExists) {
          return res.status(400).json({ message: 'Tenant not found' });
        }
      }
      deal.tenant = tenant || null;
    }
    if (dealType) deal.dealType = dealType;
    if (amount) deal.amount = parseFloat(amount);
    if (date) deal.date = new Date(date);
    if (paymentMethod) deal.paymentMethod = paymentMethod;
    if (status) deal.status = status;

    await deal.save();
    await deal.populate('property', 'location price status');
    await deal.populate('owner', 'fullName email');
    await deal.populate('tenant', 'fullName email');

    res.json(deal);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/deals/:id
// @desc    Delete deal
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    await Deal.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deal deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
