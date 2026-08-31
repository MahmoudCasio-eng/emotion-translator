const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createRestaurant,
  getRestaurantProfile,
  updateRestaurant,
  addProduct,
  getRestaurantProducts,
  updateProduct,
  deleteProduct,
  getRestaurantOrders,
  getOrderById,
  updateOrderStatus,
  toggleRestaurant
} = require('../controllers/restaurantController');

// Private routes - Restaurant only
router.post('/', protect, authorize(['restaurant']), createRestaurant);
router.get('/profile', protect, authorize(['restaurant']), getRestaurantProfile);
router.put('/', protect, authorize(['restaurant']), updateRestaurant);
router.put('/toggle', protect, authorize(['restaurant']), toggleRestaurant);

// Product routes
router.post('/products', protect, authorize(['restaurant']), addProduct);
router.get('/products', protect, authorize(['restaurant']), getRestaurantProducts);
router.put('/products/:id', protect, authorize(['restaurant']), updateProduct);
router.delete('/products/:id', protect, authorize(['restaurant']), deleteProduct);

// Order routes
router.get('/orders', protect, authorize(['restaurant']), getRestaurantOrders);
router.get('/orders/:id', protect, authorize(['restaurant']), getOrderById);
router.put('/orders/:id/status', protect, authorize(['restaurant']), updateOrderStatus);

module.exports = router;
