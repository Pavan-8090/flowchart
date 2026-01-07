const mongoose = require('mongoose');

const flowchartSchema = mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  title: {
    type: String,
    required: [true, 'Please add a title'],
  },
  description: {
    type: String,
    default: '',
  },
  data: {
    nodes: {
      type: Array,
      default: [],
    },
    connections: {
      type: Array,
      default: [],
    },
    zoom: {
      type: Number,
      default: 1,
    },
    pan: {
      type: Object,
      default: { x: 0, y: 0 },
    },
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  tags: {
    type: [String],
    default: [],
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    role: {
      type: String,
      enum: ['viewer', 'editor'],
      default: 'editor',
    },
  }],
  version: {
    type: Number,
    default: 1,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
flowchartSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Flowchart', flowchartSchema);






