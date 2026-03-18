const express = require('express');
const Property = require('../models/Property');
const Owner = require('../models/Owner');
const Tenant = require('../models/Tenant');
const Deal = require('../models/Deal');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/reports
// @desc    Get reports with date range filter
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;
    console.log('Reports request - fromDate:', fromDate, 'toDate:', toDate);

    let dateFilter = {};
    if (fromDate && toDate) {
      // Set fromDate to start of day and toDate to end of day
      const startDate = new Date(fromDate);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(toDate);
      endDate.setHours(23, 59, 59, 999);
      
      dateFilter = {
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      };
      console.log('Date filter applied:', dateFilter);
    }

    const [
      totalProperties,
      totalOwners,
      totalTenants,
      totalDeals,
      activeDeals,
      completedDeals
    ] = await Promise.all([
      Property.countDocuments(dateFilter),
      Owner.countDocuments(dateFilter),
      Tenant.countDocuments(dateFilter),
      Deal.countDocuments(dateFilter),
      Deal.countDocuments({ ...dateFilter, status: 'Pending' }),
      Deal.countDocuments({ ...dateFilter, status: 'Completed' })
    ]);

    // Calculate total income from completed deals
    const completedDealsList = await Deal.find({ ...dateFilter, status: 'Completed' });
    const totalIncome = completedDealsList.reduce((sum, deal) => sum + (deal.amount || 0), 0);

    const reportData = {
      totalProperties: totalProperties || 0,
      totalOwners: totalOwners || 0,
      totalTenants: totalTenants || 0,
      totalDeals: totalDeals || 0,
      activeDeals: activeDeals || 0,
      completedDeals: completedDeals || 0,
      totalIncome: totalIncome || 0,
      dateRange: {
        fromDate: fromDate || null,
        toDate: toDate || null
      }
    };

    console.log('Report data:', reportData);
    res.json(reportData);
  } catch (error) {
    console.error('Reports error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
