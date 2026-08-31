const mongoose = require('mongoose');

const DeliverySchema = new mongoose.Schema({
  deliveryPerson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  currentOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  ordersCompleted: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  }],
  currentLocation: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  vehicleType: {
    type: String,
    enum: ['Bicycle', 'Motorcycle', 'Car'],
    default: 'Motorcycle'
  },
  licensePlate: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalDeliveries: {
    type: Number,
    default: 0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDocuments: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Geospatial index for location queries
DeliverySchema.index({ currentLocation: '2dsphere' });

module.exports = mongoose.model('Delivery', DeliverySchema);
