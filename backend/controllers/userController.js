const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Product = require('../models/Product');
const Order = require('../models/Order');
const asyncHandler = require('express-async-handler');

// @desc    Get all restaurants
// @route   GET /api/user/restaurants
// @access  Public
const getRestaurants = asyncHandler(async (req, res) => {
  const { search, cuisine, rating, page = 1, limit = 10 } = req.query;
  
  let query = { isApproved: true };
  
  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }
  
  if (cuisine) {
    query.cuisineType = { $in: cuisine.split(',') };
  }
  
  if (rating) {
    query.rating = { $gte: parseFloat(rating) };
  }
  
  const restaurants = await Restaurant.find(query)
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ rating: -1 });
  
  const total = await Restaurant.countDocuments(query);
  
  res.json({
    success: true,
    count: restaurants.length,
    total,
    pages: Math.ceil(total / limit),
    data: restaurants
  });
});

// @desc    Get restaurant by ID
// @route   GET /api/user/restaurants/:id
// @access  Public
const getRestaurantById = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id)
    .populate('owner', 'username email phone');
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  res.json(restaurant);
});

// @desc    Get restaurant menu
// @route   GET /api/user/restaurants/:id/menu
// @access  Public
const getRestaurantMenu = asyncHandler(async (req, res) => {
  const products = await Product.find({ restaurant: req.params.id, isAvailable: true })
    .sort({ category: 1, name: 1 });
  
  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get product by ID
// @route   GET /api/user/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('restaurant', 'name address phone');
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  
  res.json(product);
});

// @desc    Create new order
// @route   POST /api/user/orders
// @access  Private/User
const createOrder = asyncHandler(async (req, res) => {
  const { restaurantId, items, deliveryAddress, deliveryInstructions, paymentMethod } = req.body;
  
  // Check if restaurant exists
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  // Validate items and calculate totals
  let subtotal = 0;
  const orderItems = [];
  
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) {
      res.status(404);
      throw new Error(`Product ${item.productId} not found`);
    }
    
    if (!product.isAvailable) {
      res.status(400);
      throw new Error(`Product ${product.name} is not available`);
    }
    
    orderItems.push({
      product: item.productId,
      quantity: item.quantity,
      price: product.price,
      specialInstructions: item.specialInstructions || ''
    });
    
    subtotal += product.price * item.quantity;
  }
  
  // Calculate total
  const deliveryFee = restaurant.deliveryFee || 0;
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + deliveryFee + tax;
  
  // Create order
  const order = await Order.create({
    user: req.user._id,
    restaurant: restaurantId,
    items: orderItems,
    deliveryAddress,
    deliveryInstructions,
    deliveryFee,
    subtotal,
    tax,
    total,
    paymentMethod
  });
  
  res.status(201).json({
    success: true,
    data: order
  });
});

// @desc    Get user orders
// @route   GET /api/user/orders
// @access  Private/User
const getUserOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  let query = { user: req.user._id };
  
  if (status) {
    query.status = status;
  }
  
  const orders = await Order.find(query)
    .populate('restaurant', 'name phone address')
    .populate('deliveryPerson', 'username phone')
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await Order.countDocuments(query);
  
  res.json({
    success: true,
    count: orders.length,
    total,
    pages: Math.ceil(total / limit),
    data: orders
  });
});

// @desc    Get order by ID
// @route   GET /api/user/orders/:id
// @access  Private/User
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('restaurant', 'name phone address')
    .populate('items.product', 'name price images')
    .populate('deliveryPerson', 'username phone');
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  // Check if order belongs to user
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to access this order');
  }
  
  res.json(order);
});

// @desc    Cancel order
// @route   PUT /api/user/orders/:id/cancel
// @access  Private/User
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  // Check if order belongs to user
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to cancel this order');
  }
  
  // Check if order can be cancelled
  if (order.status !== 'Pending' && order.status !== 'Confirmed') {
    res.status(400);
    throw new Error('Cannot cancel order in current state');
  }
  
  order.status = 'Cancelled';
  await order.save();
  
  res.json({
    success: true,
    message: 'Order cancelled successfully',
    data: order
  });
});

module.exports = {
  getRestaurants,
  getRestaurantById,
  getRestaurantMenu,
  getProductById,
  createOrder,
  getUserOrders,
  getOrderById,
  cancelOrder
};
