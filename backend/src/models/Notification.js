const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: 'event' }, // e.g. system, admin, event
  fileUrl: String, // Keeping for backward compatibility
  originalFileName: String, // Keeping for backward compatibility
  attachments: [{
    fileUrl: String,
    originalFileName: String
  }],
  isArchived: { type: Boolean, default: false },
  isSeen: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
