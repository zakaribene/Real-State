const express = require('express');
const { body, validationResult } = require('express-validator');
const Property = require('../models/Property');
const PropertyType = require('../models/PropertyType');
const Owner = require('../models/Owner');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// @route   GET /api/properties
// @desc    Get all properties with pagination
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
          { location: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const properties = await Property.find(query)
      .populate('propertyType', 'typeName')
      .populate('owner', 'fullName email phoneNumber')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Property.countDocuments(query);

    res.json({
      properties,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/properties/:id
// @desc    Get single property
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('propertyType')
      .populate('owner');
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    res.json(property);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/properties
// @desc    Create property
// @access  Private
router.post('/', auth, upload.array('images', 5), [
  body('propertyType').notEmpty().withMessage('Property type is required'),
  body('status').isIn(['Rented', 'Available', 'Sold']).withMessage('Invalid status'),
  body('location').notEmpty().withMessage('Location is required'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('owner').notEmpty().withMessage('Owner is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { propertyType, status, location, price, owner, description } = req.body;

    // Verify property type and owner exist
    const typeExists = await PropertyType.findById(propertyType);
    const ownerExists = await Owner.findById(owner);

    if (!typeExists) {
      return res.status(400).json({ message: 'Property type not found' });
    }
    if (!ownerExists) {
      return res.status(400).json({ message: 'Owner not found' });
    }

    const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    const property = new Property({
      propertyType,
      status,
      location,
      price: parseFloat(price),
      owner,
      description: description || '',
      images
    });

    await property.save();
    await property.populate('propertyType', 'typeName');
    await property.populate('owner', 'fullName email phoneNumber');

    res.status(201).json(property);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/properties/:id
// @desc    Update property
// @access  Private
router.put('/:id', auth, upload.array('images', 5), [
  body('status').optional().isIn(['Rented', 'Available', 'Sold']).withMessage('Invalid status'),
  body('price').optional().isNumeric().withMessage('Price must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const { propertyType, status, location, price, owner, description } = req.body;

    if (propertyType) {
      const typeExists = await PropertyType.findById(propertyType);
      if (!typeExists) {
        return res.status(400).json({ message: 'Property type not found' });
      }
      property.propertyType = propertyType;
    }
    if (status) property.status = status;
    if (location) property.location = location;
    if (price) property.price = parseFloat(price);
    if (owner) {
      const ownerExists = await Owner.findById(owner);
      if (!ownerExists) {
        return res.status(400).json({ message: 'Owner not found' });
      }
      property.owner = owner;
    }
    if (description !== undefined) property.description = description;

    // Handle new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/${file.filename}`);

      // Replace existing images so edits actually update the visible thumbnail.
      // Also delete old image files from disk to avoid orphaned uploads.
      const oldImages = Array.isArray(property.images) ? property.images : [];
      oldImages.forEach((image) => {
        try {
          const imagePath = path.join(__dirname, '../uploads', String(image).split('/').pop());
          if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
          }
        } catch (e) {
          // best-effort cleanup; don't fail request on file issues
        }
      });

      property.images = newImages;
    }

    await property.save();
    await property.populate('propertyType', 'typeName');
    await property.populate('owner', 'fullName email phoneNumber');

    res.json(property);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/properties/:id
// @desc    Delete property
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Delete associated images
    property.images.forEach(image => {
      const imagePath = path.join(__dirname, '../uploads', image.split('/').pop());
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    });

    await Property.findByIdAndDelete(req.params.id);
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
