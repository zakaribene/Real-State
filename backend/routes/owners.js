const express = require('express');
const { body, validationResult } = require('express-validator');
const Owner = require('../models/Owner');
const Property = require('../models/Property');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/owners
// @desc    Get all owners with pagination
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

    const owners = await Owner.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Owner.countDocuments(query);

    // Get property count for each owner
    const ownersWithCount = await Promise.all(
      owners.map(async (owner) => {
        const count = await Property.countDocuments({ owner: owner._id });
        return {
          ...owner.toObject(),
          totalProperties: count
        };
      })
    );

    res.json({
      owners: ownersWithCount,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/owners/:id
// @desc    Get single owner
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const owner = await Owner.findById(req.params.id);
    if (!owner) {
      return res.status(404).json({ message: 'Owner not found' });
    }
    res.json(owner);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/owners
// @desc    Create owner
// @access  Private
router.post('/', auth, [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phoneNumber').notEmpty().withMessage('Phone number is required'),
  body('address').notEmpty().withMessage('Address is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullName, email, phoneNumber, address } = req.body;

    // Check if email already exists
    const existingOwner = await Owner.findOne({ email });
    if (existingOwner) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const owner = new Owner({
      fullName,
      email,
      phoneNumber,
      address
    });

    await owner.save();
    res.status(201).json(owner);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/owners/:id
// @desc    Update owner
// @access  Private
router.put('/:id', auth, [
  body('email').optional().isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { fullName, email, phoneNumber, address } = req.body;
    const owner = await Owner.findById(req.params.id);

    if (!owner) {
      return res.status(404).json({ message: 'Owner not found' });
    }

    if (fullName) owner.fullName = fullName;
    if (email) {
      const emailExists = await Owner.findOne({ email, _id: { $ne: owner._id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already exists' });
      }
      owner.email = email;
    }
    if (phoneNumber) owner.phoneNumber = phoneNumber;
    if (address) owner.address = address;

    await owner.save();
    res.json(owner);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/owners/:id
// @desc    Delete owner
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const owner = await Owner.findById(req.params.id);
    if (!owner) {
      return res.status(404).json({ message: 'Owner not found' });
    }

    // Check if owner has properties
    const propertiesCount = await Property.countDocuments({ owner: owner._id });
    if (propertiesCount > 0) {
      return res.status(400).json({ message: 'Cannot delete owner with associated properties' });
    }

    await Owner.findByIdAndDelete(req.params.id);
    res.json({ message: 'Owner deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
