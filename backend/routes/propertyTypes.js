const express = require('express');
const { body, validationResult } = require('express-validator');
const PropertyType = require('../models/PropertyType');
const Property = require('../models/Property');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/property-types
// @desc    Get all property types with pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    const search = (req.query.search || '').trim();

    let query = {};
    if (search) {
      query = {
        $or: [
          { typeName: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const propertyTypes = await PropertyType.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate('totalProperties');

    const total = await PropertyType.countDocuments(query);

    // Get actual count for each type
    const typesWithCount = await Promise.all(
      propertyTypes.map(async (type) => {
        const count = await Property.countDocuments({ propertyType: type._id });
        return {
          ...type.toObject(),
          totalProperties: count
        };
      })
    );

    res.json({
      propertyTypes: typesWithCount,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/property-types/:id
// @desc    Get single property type
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const propertyType = await PropertyType.findById(req.params.id);
    if (!propertyType) {
      return res.status(404).json({ message: 'Property type not found' });
    }
    res.json(propertyType);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/property-types
// @desc    Create property type
// @access  Private
router.post('/', auth, [
  body('typeName').notEmpty().withMessage('Type name is required'),
  body('status').optional().isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { typeName, description, status } = req.body;

    const propertyType = new PropertyType({
      typeName,
      description: description || '',
      status: status || 'Active'
    });

    await propertyType.save();
    res.status(201).json(propertyType);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/property-types/:id
// @desc    Update property type
// @access  Private
router.put('/:id', auth, [
  body('typeName').optional().notEmpty().withMessage('Type name cannot be empty'),
  body('status').optional().isIn(['Active', 'Inactive']).withMessage('Status must be Active or Inactive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { typeName, description, status } = req.body;
    const propertyType = await PropertyType.findById(req.params.id);

    if (!propertyType) {
      return res.status(404).json({ message: 'Property type not found' });
    }

    if (typeName) propertyType.typeName = typeName;
    if (description !== undefined) propertyType.description = description;
    if (status) propertyType.status = status;

    await propertyType.save();
    res.json(propertyType);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/property-types/:id
// @desc    Delete property type
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const propertyType = await PropertyType.findById(req.params.id);
    if (!propertyType) {
      return res.status(404).json({ message: 'Property type not found' });
    }

    // Check if any properties use this type
    const propertiesCount = await Property.countDocuments({ propertyType: propertyType._id });
    if (propertiesCount > 0) {
      return res.status(400).json({ message: 'Cannot delete property type with associated properties' });
    }

    await PropertyType.findByIdAndDelete(req.params.id);
    res.json({ message: 'Property type deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
