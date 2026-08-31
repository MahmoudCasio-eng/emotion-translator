const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Delivery = require('../models/Delivery');
const asyncHandler = require('express-async-handler');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 10 } = req.query;
  
  let query = {};
  
  if (role) {
    query.role = role;
  }
  
  if (search) {
    query.$or = [
      { username: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ];
  }
  
  const users = await User.find(query)
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await User.countDocuments(query);
  
  res.json({
    success: true,
    count: users.length,
    total,
    pages: Math.ceil(total / limit),
    data: users
  });
});

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  res.json(user);
});

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  const { username, email, phone, address, role, isVerified } = req.body;
  
  const user = await User.findById(req.params.id);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  user.username = username || user.username;
  user.email = email || user.email;
  user.phone = phone || user.phone;
  user.address = address || user.address;
  user.role = role || user.role;
  user.isVerified = isVerified !== undefined ? isVerified : user.isVerified;
  
  const updatedUser = await user.save();
  
  res.json({
    success: true,
    data: updatedUser
  });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  
  await user.remove();
  
  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

// @desc    Get all restaurants
// @route   GET /api/admin/restaurants
// @access  Private/Admin
const getAllRestaurants = asyncHandler(async (req, res) => {
  const { isApproved, search, page = 1, limit = 10 } = req.query;
  
  let query = {};
  
  if (isApproved) {
    query.isApproved = isApproved === 'true';
  }
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ];
  }
  
  const restaurants = await Restaurant.find(query)
    .populate('owner', 'username email phone')
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await Restaurant.countDocuments(query);
  
  res.json({
    success: true,
    count: restaurants.length,
    total,
    pages: Math.ceil(total / limit),
    data: restaurants
  });
});

// @desc    Approve restaurant
// @route   PUT /api/admin/restaurants/:id/approve
// @access  Private/Admin
const approveRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  restaurant.isApproved = true;
  await restaurant.save();
  
  res.json({
    success: true,
    message: 'Restaurant approved successfully',
    data: restaurant
  });
});

// @desc    Reject restaurant
// @route   PUT /api/admin/restaurants/:id/reject
// @access  Private/Admin
const rejectRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  restaurant.isApproved = false;
  await restaurant.save();
  
  res.json({
    success: true,
    message: 'Restaurant rejected successfully',
    data: restaurant
  });
});

// @desc    Delete restaurant
// @route   DELETE /api/admin/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  // Delete all products of this restaurant
  await Product.deleteMany({ restaurant: restaurant._id });
  
  // Delete all orders of this restaurant
  await Order.deleteMany({ restaurant: restaurant._id });
  
  await restaurant.remove();
  
  res.json({
    success: true,
    message: 'Restaurant and its products deleted successfully'
  });
});

// @desc    Get all delivery persons
// @route   GET /api/admin/deliveries
// @access  Private/Admin
const getAllDeliveries = asyncHandler(async (req, res) => {
  const { isVerified, search, page = 1, limit = 10 } = req.query;
  
  let query = {};
  
  if (isVerified) {
    query.isVerified = isVerified === 'true';
  }
  
  const deliveries = await Delivery.find(query)
    .populate('deliveryPerson', 'username email phone')
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await Delivery.countDocuments(query);
  
  res.json({
    success: true,
    count: deliveries.length,
    total,
    pages: Math.ceil(total / limit),
    data: deliveries
  });
});

// @desc    Verify delivery person
// @route   PUT /api/admin/deliveries/:id/verify
// @access  Private/Admin
const verifyDelivery = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findById(req.params.id);
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  delivery.isVerified = true;
  await delivery.save();
  
  // Update user role to delivery if not already
  const user = await User.findById(delivery.deliveryPerson);
  if (user && user.role !== 'delivery') {
    user.role = 'delivery';
    await user.save();
  }
  
  res.json({
    success: true,
    message: 'Delivery person verified successfully',
    data: delivery
  });
});

// @desc    Unverify delivery person
// @route   PUT /api/admin/deliveries/:id/unverify
// @access  Private/Admin
const unverifyDelivery = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findById(req.params.id);
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  delivery.isVerified = false;
  await delivery.save();
  
  res.json({
    success: true,
    message: 'Delivery person unverified successfully',
    data: delivery
  });
});

// @desc    Delete delivery person
// @route   DELETE /api/admin/deliveries/:id
// @access  Private/Admin
const deleteDelivery = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findById(req.params.id);
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  // Remove from current orders
  await Order.updateMany(
    { deliveryPerson: delivery.deliveryPerson },
    { $unset: { deliveryPerson: '' }, $set: { status: 'Ready for Delivery' } }
  );
  
  await delivery.remove();
  
  res.json({
    success: true,
    message: 'Delivery profile deleted successfully'
  });
});

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, restaurant, user, delivery, page = 1, limit = 10 } = req.query;
  
  let query = {};
  
  if (status) {
    query.status = status;
  }
  
  if (restaurant) {
    query.restaurant = restaurant;
  }
  
  if (user) {
    query.user = user;
  }
  
  if (delivery) {
    query.deliveryPerson = delivery;
  }
  
  const orders = await Order.find(query)
    .populate('user', 'username phone')
    .populate('restaurant', 'name phone')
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
// @route   GET /api/admin/orders/:id
// @access  Private/Admin
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'username phone address')
    .populate('restaurant', 'name phone address')
    .populate('items.product', 'name price')
    .populate('deliveryPerson', 'username phone');
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  res.json(order);
});

// @desc    Update order status (Admin override)
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  const order = await Order.findById(req.params.id);
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  order.status = status;
  await order.save();
  
  res.json({
    success: true,
    message: 'Order status updated successfully',
    data: order
  });
});

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalRestaurants = await Restaurant.countDocuments();
  const totalDeliveries = await Delivery.countDocuments();
  const totalOrders = await Order.countDocuments();
  
  const pendingOrders = await Order.countDocuments({ status: 'Pending' });
  const processingOrders = await Order.countDocuments({ 
    status: { $in: ['Confirmed', 'Preparing', 'Ready for Delivery', 'On the Way'] } 
  });
  const completedOrders = await Order.countDocuments({ status: 'Delivered' });
  const cancelledOrders = await Order.countDocuments({ status: 'Cancelled' });
  
  const totalRevenue = await Order.aggregate([
    { $match: { status: 'Delivered' } },
    { $group: { _id: null, total: { $sum: '$total' } } }
  ]);
  
  const recentOrders = await Order.find()
    .populate('user', 'username')
    .populate('restaurant', 'name')
    .sort({ createdAt: -1 })
    .limit(5);
  
  const topRestaurants = await Restaurant.find()
    .sort({ rating: -1 })
    .limit(5);
  
  const topDeliveries = await Delivery.find()
    .sort({ rating: -1 })
    .limit(5);
  
  res.json({
    success: true,
    data: {
      totals: {
        users: totalUsers,
        restaurants: totalRestaurants,
        deliveries: totalDeliveries,
        orders: totalOrders,
        revenue: totalRevenue[0]?.total || 0
      },
      orders: {
        pending: pendingOrders,
        processing: processingOrders,
        completed: completedOrders,
        cancelled: cancelledOrders
      },
      recentOrders,
      topRestaurants,
      topDeliveries
    }
  });
});

module.exports = {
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
};
