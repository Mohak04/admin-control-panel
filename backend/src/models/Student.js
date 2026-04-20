const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  branch: { type: String, required: true },
  year: { type: Number, required: true },
  courses: [{
    name: String,
    progress: Number
  }],
  internshipEligible: { type: Boolean, default: false },
  placementEligible: { type: Boolean, default: false },
  roadmapProgress: { type: Number, default: 0 },
  internshipStatus: { type: String, default: 'Not Applied' },
  placementStatus: { type: String, default: 'Not Applied' },
  college: { type: String, default: 'Demo Engineering College' }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
