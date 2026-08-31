const Restaurant = require('../models/Restaurant');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const asyncHandler = require('express-async-handler');

// @desc    Create restaurant
// @route   POST /api/restaurant
// @access  Private/Restaurant
const createRestaurant = asyncHandler(async (req, res) => {
  const { name, description, address, phone, email, cuisineType, openingHours, deliveryTime, deliveryFee, minOrder } = req.body;
  
  // Check if restaurant already exists
  const restaurantExists = await Restaurant.findOne({ name });
  if (restaurantExists) {
    res.status(400);
    throw new Error('Restaurant name already exists');
  }
  
  // Create restaurant
  const restaurant = await Restaurant.create({
    name,
    description,
    owner: req.user._id,
    address,
    phone,
    email,
    cuisineType,
    openingHours,
    deliveryTime,
    deliveryFee,
    minOrder
  });
  
  res.status(201).json({
    success: true,
    data: restaurant
  });
});

// @desc    Get restaurant profile
// @route   GET /api/restaurant/profile
// @access  Private/Restaurant
const getRestaurantProfile = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user._id })
    .populate('owner', 'username email phone');
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  res.json(restaurant);
});

// @desc    Update restaurant
// @route   PUT /api/restaurant
// @access  Private/Restaurant
const updateRestaurant = asyncHandler(async (req, res) => {
  const { name, description, address, phone, email, cuisineType, openingHours, deliveryTime, deliveryFee, minOrder, isOpen } = req.body;
  
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  restaurant.name = name || restaurant.name;
  restaurant.description = description || restaurant.description;
  restaurant.address = address || restaurant.address;
  restaurant.phone = phone || restaurant.phone;
  restaurant.email = email || restaurant.email;
  restaurant.cuisineType = cuisineType || restaurant.cuisineType;
  restaurant.openingHours = openingHours || restaurant.openingHours;
  restaurant.deliveryTime = deliveryTime || restaurant.deliveryTime;
  restaurant.deliveryFee = deliveryFee || restaurant.deliveryFee;
  restaurant.minOrder = minOrder || restaurant.minOrder;
  restaurant.isOpen = isOpen !== undefined ? isOpen : restaurant.isOpen;
  
  const updatedRestaurant = await restaurant.save();
  
  res.json({
    success: true,
    data: updatedRestaurant
  });
});

// @desc    Add product to menu
// @route   POST /api/restaurant/products
// @access  Private/Restaurant
const addProduct = asyncHandler(async (req, res) => {
  const { name, description, category, price, ingredients, calories, preparationTime, isVegetarian, isSpicy } = req.body;
  
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  const product = await Product.create({
    name,
    description,
    restaurant: restaurant._id,
    category,
    price,
    ingredients,
    calories,
    preparationTime,
    isVegetarian,
    isSpicy,
    images: req.files ? req.files.map(f => f.path) : []
  });
  
  res.status(201).json({
    success: true,
    data: product
  });
});

// @desc    Get restaurant products
// @route   GET /api/restaurant/products
// @access  Private/Restaurant
const getRestaurantProducts = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  const products = await Product.find({ restaurant: restaurant._id })
    .sort({ category: 1, name: 1 });
  
  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Update product
// @route   PUT /api/restaurant/products/:id
// @access  Private/Restaurant
const updateProduct = asyncHandler(async (req, res) => {
  const { name, description, category, price, ingredients, calories, preparationTime, isVegetarian, isSpicy, isAvailable } = req.body;
  
  const product = await Product.findById(req.params.id);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  
  // Check if product belongs to restaurant
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (product.restaurant.toString() !== restaurant._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this product');
  }
  
  product.name = name || product.name;
  product.description = description || product.description;
  product.category = category || product.category;
  product.price = price || product.price;
  product.ingredients = ingredients || product.ingredients;
  product.calories = calories || product.calories;
  product.preparationTime = preparationTime || product.preparationTime;
  product.isVegetarian = isVegetarian !== undefined ? isVegetarian : product.isVegetarian;
  product.isSpicy = isSpicy !== undefined ? isSpicy : product.isSpicy;
  product.isAvailable = isAvailable !== undefined ? isAvailable : product.isAvailable;
  
  if (req.files && req.files.length > 0) {
    product.images = req.files.map(f => f.path);
  }
  
  const updatedProduct = await product.save();
  
  res.json({
    success: true,
    data: updatedProduct
  });
});

// @desc    Delete product
// @route   DELETE /api/restaurant/products/:id
// @access  Private/Restaurant
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  
  // Check if product belongs to restaurant
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (product.restaurant.toString() !== restaurant._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this product');
  }
  
  await product.remove();
  
  res.json({
    success: true,
    message: 'Product deleted successfully'
  });
});

// @desc    Get restaurant orders
// @route   GET /api/restaurant/orders
// @access  Private/Restaurant
const getRestaurantOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  let query = { restaurant: restaurant._id };
  
  if (status) {
    query.status = status;
  }
  
  const orders = await Order.find(query)
    .populate('user', 'username phone address')
    .populate('items.product', 'name price')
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
// @route   GET /api/restaurant/orders/:id
// @access  Private/Restaurant
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'username phone address')
    .populate('items.product', 'name price images')
    .populate('deliveryPerson', 'username phone');
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  // Check if order belongs to restaurant
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (order.restaurant.toString() !== restaurant._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to access this order');
  }
  
  res.json(order);
});

// @desc    Update order status
// @route   PUT /api/restaurant/orders/:id/status
// @access  Private/Restaurant
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  const order = await Order.findById(req.params.id);
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  // Check if order belongs to restaurant
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  if (order.restaurant.toString() !== restaurant._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this order');
  }
  
  // Validate status transitions
  const validTransitions = {
    'Pending': ['Confirmed', 'Cancelled'],
    'Confirmed': ['Preparing', 'Cancelled'],
    'Preparing': ['Ready for Delivery', 'Cancelled'],
    'Ready for Delivery': ['On the Way', 'Cancelled'],
    'On the Way': ['Delivered'],
    'Delivered': [],
    'Cancelled': []
  };
  
  if (!validTransitions[order.status].includes(status)) {
    res.status(400);
    throw new Error(`Cannot transition from ${order.status} to ${status}`);
  }
  
  order.status = status;
  await order.save();
  
  res.json({
    success: true,
    message: 'Order status updated successfully',
    data: order
  });
});

// @desc    Toggle restaurant open/close
// @route   PUT /api/restaurant/toggle
// @access  Private/Restaurant
const toggleRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findOne({ owner: req.user._id });
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  restaurant.isOpen = !restaurant.isOpen;
  await restaurant.save();
  
  res.json({
    success: true,
    message: `Restaurant is now ${restaurant.isOpen ? 'OPEN' : 'CLOSED'}`,
    data: restaurant
  });
});

module.exports = {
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
};
