const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema({
  semester: { type: Number, required: true, unique: true },
  courses: [String]
}, { timestamps: true });

module.exports = mongoose.model('Roadmap', roadmapSchema);
