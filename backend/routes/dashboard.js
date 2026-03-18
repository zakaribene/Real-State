const express = require('express');
const Property = require('../models/Property');
const Owner = require('../models/Owner');
const Tenant = require('../models/Tenant');
const Deal = require('../models/Deal');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const [
      totalProperties,
      activeTenants,
      registeredOwners,
      totalDeals,
      ongoingDeals
    ] = await Promise.all([
      Property.countDocuments(),
      Tenant.countDocuments({ status: 'Paid' }),
      Owner.countDocuments(),
      Deal.countDocuments(),
      Deal.countDocuments({ status: 'Pending' })
    ]);

    // Calculate total income from completed deals
    const completedDeals = await Deal.find({ status: 'Completed' });
    const totalIncome = completedDeals.reduce((sum, deal) => sum + deal.amount, 0);

    res.json({
      totalProperties,
      activeTenants,
      registeredOwners,
      totalIncome,
      ongoingDeals
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
