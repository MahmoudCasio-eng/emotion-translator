const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const User = require('../models/User');
const asyncHandler = require('express-async-handler');

// @desc    Register as delivery person
// @route   POST /api/delivery/register
// @access  Private/Delivery
const registerDelivery = asyncHandler(async (req, res) => {
  const { vehicleType, licensePlate } = req.body;
  
  // Check if already registered as delivery
  const existingDelivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  if (existingDelivery) {
    res.status(400);
    throw new Error('Already registered as delivery person');
  }
  
  const delivery = await Delivery.create({
    deliveryPerson: req.user._id,
    vehicleType,
    licensePlate,
    verificationDocuments: req.files ? req.files.map(f => f.path) : []
  });
  
  res.status(201).json({
    success: true,
    message: 'Delivery registration submitted. Waiting for admin approval.',
    data: delivery
  });
});

// @desc    Get delivery profile
// @route   GET /api/delivery/profile
// @access  Private/Delivery
const getDeliveryProfile = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id })
    .populate('deliveryPerson', 'username email phone');
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  res.json(delivery);
});

// @desc    Update delivery availability
// @route   PUT /api/delivery/availability
// @access  Private/Delivery
const updateAvailability = asyncHandler(async (req, res) => {
  const { isAvailable, currentLocation } = req.body;
  
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  delivery.isAvailable = isAvailable !== undefined ? isAvailable : delivery.isAvailable;
  
  if (currentLocation) {
    delivery.currentLocation = {
      type: 'Point',
      coordinates: [currentLocation.longitude, currentLocation.latitude]
    };
  }
  
  const updatedDelivery = await delivery.save();
  
  res.json({
    success: true,
    data: updatedDelivery
  });
});

// @desc    Update location
// @route   PUT /api/delivery/location
// @access  Private/Delivery
const updateLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.body;
  
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  delivery.currentLocation = {
    type: 'Point',
    coordinates: [longitude, latitude]
  };
  
  await delivery.save();
  
  res.json({
    success: true,
    message: 'Location updated successfully',
    data: delivery
  });
});

// @desc    Get available orders
// @route   GET /api/delivery/orders/available
// @access  Private/Delivery
const getAvailableOrders = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  // Find orders that are ready for delivery and don't have a delivery person assigned
  const orders = await Order.find({
    status: 'Ready for Delivery',
    deliveryPerson: { $exists: false }
  })
    .populate('restaurant', 'name address phone')
    .populate('user', 'username phone address')
    .sort({ createdAt: 1 });
  
  res.json({
    success: true,
    count: orders.length,
    data: orders
  });
});

// @desc    Accept order
// @route   PUT /api/delivery/orders/:id/accept
// @access  Private/Delivery
const acceptOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  // Check if order is available for delivery
  if (order.status !== 'Ready for Delivery') {
    res.status(400);
    throw new Error('Order is not ready for delivery');
  }
  
  if (order.deliveryPerson) {
    res.status(400);
    throw new Error('Order already assigned to another delivery person');
  }
  
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  // Check if delivery person is available
  if (!delivery.isAvailable) {
    res.status(400);
    throw new Error('You are currently not available for delivery');
  }
  
  // Assign order to delivery person
  order.deliveryPerson = req.user._id;
  order.status = 'On the Way';
  await order.save();
  
  // Update delivery person
  delivery.currentOrder = order._id;
  delivery.isAvailable = false;
  await delivery.save();
  
  res.json({
    success: true,
    message: 'Order accepted successfully',
    data: order
  });
});

// @desc    Get current order
// @route   GET /api/delivery/orders/current
// @access  Private/Delivery
const getCurrentOrder = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery || !delivery.currentOrder) {
    return res.json({
      success: true,
      data: null,
      message: 'No current order'
    });
  }
  
  const order = await Order.findById(delivery.currentOrder)
    .populate('restaurant', 'name address phone')
    .populate('user', 'username phone address')
    .populate('items.product', 'name price');
  
  res.json({
    success: true,
    data: order
  });
});

// @desc    Complete order
// @route   PUT /api/delivery/orders/:id/complete
// @access  Private/Delivery
const completeOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  
  // Check if order is assigned to this delivery person
  if (order.deliveryPerson.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to complete this order');
  }
  
  // Check if order is on the way
  if (order.status !== 'On the Way') {
    res.status(400);
    throw new Error('Order is not on the way');
  }
  
  order.status = 'Delivered';
  await order.save();
  
  // Update delivery person
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  delivery.currentOrder = null;
  delivery.isAvailable = true;
  delivery.ordersCompleted.push(order._id);
  delivery.totalDeliveries += 1;
  delivery.totalEarnings += order.deliveryFee || 0;
  await delivery.save();
  
  res.json({
    success: true,
    message: 'Order delivered successfully',
    data: order
  });
});

// @desc    Get delivery history
// @route   GET /api/delivery/orders/history
// @access  Private/Delivery
const getDeliveryHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  const orders = await Order.find({
    deliveryPerson: req.user._id,
    status: 'Delivered'
  })
    .populate('restaurant', 'name')
    .populate('user', 'username')
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  
  const total = await Order.countDocuments({
    deliveryPerson: req.user._id,
    status: 'Delivered'
  });
  
  res.json({
    success: true,
    count: orders.length,
    total,
    pages: Math.ceil(total / limit),
    data: orders
  });
});

// @desc    Get delivery statistics
// @route   GET /api/delivery/stats
// @access  Private/Delivery
const getDeliveryStats = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery profile not found');
  }
  
  const completedOrders = await Order.countDocuments({
    deliveryPerson: req.user._id,
    status: 'Delivered'
  });
  
  const currentOrders = await Order.countDocuments({
    deliveryPerson: req.user._id,
    status: { $in: ['On the Way', 'Ready for Delivery'] }
  });
  
  const totalEarnings = await Order.aggregate([
    { $match: { deliveryPerson: req.user._id, status: 'Delivered' } },
    { $group: { _id: null, total: { $sum: '$deliveryFee' } } }
  ]);
  
  res.json({
    success: true,
    data: {
      totalDeliveries: completedOrders,
      currentOrders,
      totalEarnings: totalEarnings[0]?.total || 0,
      rating: delivery.rating,
      isAvailable: delivery.isAvailable
    }
  });
});

module.exports = {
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
};
