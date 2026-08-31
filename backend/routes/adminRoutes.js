const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAllRestaurants,
  approveRestaurant,
  rejectRestaurant,
  deleteRestaurant,
  getAllDeliveries,
  verifyDelivery,
  unverifyDelivery,
  deleteDelivery,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getDashboardStats
} = require('../controllers/adminController');

// Private routes - Admin only
router.get('/users', protect, authorize(['admin']), getAllUsers);
router.get('/users/:id', protect, authorize(['admin']), getUserById);
router.put('/users/:id', protect, authorize(['admin']), updateUser);
router.delete('/users/:id', protect, authorize(['admin']), deleteUser);

router.get('/restaurants', protect, authorize(['admin']), getAllRestaurants);
router.put('/restaurants/:id/approve', protect, authorize(['admin']), approveRestaurant);
router.put('/restaurants/:id/reject', protect, authorize(['admin']), rejectRestaurant);
router.delete('/restaurants/:id', protect, authorize(['admin']), deleteRestaurant);

router.get('/deliveries', protect, authorize(['admin']), getAllDeliveries);
router.put('/deliveries/:id/verify', protect, authorize(['admin']), verifyDelivery);
router.put('/deliveries/:id/unverify', protect, authorize(['admin']), unverifyDelivery);
router.delete('/deliveries/:id', protect, authorize(['admin']), deleteDelivery);

router.get('/orders', protect, authorize(['admin']), getAllOrders);
router.get('/orders/:id', protect, authorize(['admin']), getOrderById);
router.put('/orders/:id/status', protect, authorize(['admin']), updateOrderStatus);

router.get('/stats', protect, authorize(['admin']), getDashboardStats);

module.exports = router;
