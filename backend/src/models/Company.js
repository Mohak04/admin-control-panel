const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['internship', 'placement'], required: true },
  role: String,
  stipend: String, // For internship
  package: String, // For placement
  location: String,
  about: String,
  requirements: [String]
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
