const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - require authentication
const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      req.user = await User.findById(decoded.id).select('-password');
      
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Check if user has specific role
const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `User role ${req.user.role} is not authorized to access this route` 
      });
    }
    
    next();
  };
};

// Check if delivery person is verified
const checkDeliveryVerified = async (req, res, next) => {
  if (req.user.role !== 'delivery') {
    return res.status(403).json({ message: 'Not a delivery person' });
  }
  
  const Delivery = require('../models/Delivery');
  const delivery = await Delivery.findOne({ deliveryPerson: req.user._id });
  
  if (!delivery || !delivery.isVerified) {
    return res.status(403).json({ message: 'Delivery person not verified' });
  }
  
  next();
};

module.exports = { protect, authorize, checkDeliveryVerified };
