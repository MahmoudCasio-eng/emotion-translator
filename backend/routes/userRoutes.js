const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getRestaurants,
  getRestaurantById,
  getRestaurantMenu,
  getProductById,
  createOrder,
  getUserOrders,
  getOrderById,
  cancelOrder
} = require('../controllers/userController');

// Public routes
router.get('/restaurants', getRestaurants);
router.get('/restaurants/:id', getRestaurantById);
router.get('/restaurants/:id/menu', getRestaurantMenu);
router.get('/products/:id', getProductById);

// Private routes - User only
router.post('/orders', protect, authorize(['user']), createOrder);
router.get('/orders', protect, authorize(['user']), getUserOrders);
router.get('/orders/:id', protect, authorize(['user']), getOrderById);
router.put('/orders/:id/cancel', protect, authorize(['user']), cancelOrder);

module.exports = router;
