const mongoose = require('mongoose');

const EquipmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide equipment name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please provide equipment category'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  purchaseDate: {
    type: Date
  },
  cost: {
    type: Number
  },
  status: {
    type: String,
    enum: ['operational', 'maintenance', 'broken'],
    default: 'operational'
  },
  location: {
    type: String,
    trim: true
  },
  maintenanceSchedule: {
    type: String,
    trim: true
  },
  serialNumber: {
    type: String,
    trim: true
  },
  image: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Equipment', EquipmentSchema);