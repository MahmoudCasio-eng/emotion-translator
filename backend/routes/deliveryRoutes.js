const express = require('express');
const router = express.Router();
const { protect, authorize, checkDeliveryVerified } = require('../middleware/auth');
const {
  registerDelivery,
  getDeliveryProfile,
  updateAvailability,
  updateLocation,
  getAvailableOrders,
  acceptOrder,
  getCurrentOrder,
  completeOrder,
  getDeliveryHistory,
  getDeliveryStats
} = require('../controllers/deliveryController');

// Private routes - Delivery only
router.post('/register', protect, authorize(['delivery']), registerDelivery);
router.get('/profile', protect, authorize(['delivery']), getDeliveryProfile);
router.put('/availability', protect, authorize(['delivery']), updateAvailability);
router.put('/location', protect, authorize(['delivery']), updateLocation);

// Order routes - require verification
router.get('/orders/available', protect, authorize(['delivery']), checkDeliveryVerified, getAvailableOrders);
router.put('/orders/:id/accept', protect, authorize(['delivery']), checkDeliveryVerified, acceptOrder);
router.get('/orders/current', protect, authorize(['delivery']), checkDeliveryVerified, getCurrentOrder);
router.put('/orders/:id/complete', protect, authorize(['delivery']), checkDeliveryVerified, completeOrder);
router.get('/orders/history', protect, authorize(['delivery']), checkDeliveryVerified, getDeliveryHistory);
router.get('/stats', protect, authorize(['delivery']), checkDeliveryVerified, getDeliveryStats);

module.exports = router;
