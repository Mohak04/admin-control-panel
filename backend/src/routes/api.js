const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Roadmap = require('../models/Roadmap');
const Company = require('../models/Company');
const Course = require('../models/Course');
const Notification = require('../models/Notification');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwt';

// Auth Middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.adminId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// --- AUTHENTICATION ---
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email });
  if (!admin) return res.status(401).json({ message: 'Invalid credentials' });
  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
  
  const token = jwt.sign({ id: admin._id }, JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, admin: { name: admin.name, email: admin.email, role: admin.role } });
});

router.get('/profile', authMiddleware, async (req, res) => {
  const admin = await Admin.findById(req.adminId).select('-password');
  res.json(admin);
});

// --- DASHBOARD ---
router.get('/dashboard', authMiddleware, async (req, res) => {
  const [totalStudents, totalCourses, totalCompanies, totalInternships, totalPlacements, unseenCount] = await Promise.all([
    Student.countDocuments(),
    Course.countDocuments(),
    Company.countDocuments(),
    Company.countDocuments({ type: 'internship' }),
    Company.countDocuments({ type: 'placement' }),
    Notification.countDocuments({ isSeen: false, isArchived: { $ne: true } })
  ]);
  const activities = await Notification.find({ isArchived: { $ne: true } }).sort({ createdAt: -1 }).limit(10);
  
  res.json({
    stats: { totalStudents, totalCourses, totalCompanies, totalInternships, totalPlacements, unseenCount },
    activities
  });
});

// --- STUDENTS ---
router.get('/students', authMiddleware, async (req, res) => {
  const students = await Student.find();
  res.json(students);
});

router.get('/students/:id', authMiddleware, async (req, res) => {
  const student = await Student.findById(req.params.id);
  res.json(student);
});

router.put('/students/:id', authMiddleware, async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(student);
});

router.delete('/students/:id', authMiddleware, async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  await Notification.create({ title: 'Student Removed', message: `A student has been removed from the system.`, type: 'system' });
  res.json({ message: 'Deleted' });
});

// --- NOTIFICATIONS ---
router.get('/notifications', authMiddleware, async (req, res) => {
  const notifications = await Notification.find().sort({ createdAt: -1 });
  res.json(notifications);
});

router.post('/notifications', authMiddleware, upload.array('files', 10), async (req, res) => {
  const { title, message } = req.body;
  const newNotif = { title, message, type: 'admin', attachments: [] };
  
  if (req.files && req.files.length > 0) {
    newNotif.attachments = req.files.map(file => ({
      fileUrl: `/uploads/${file.filename}`,
      originalFileName: file.originalname
    }));
  }
  
  const notif = await Notification.create(newNotif);
  res.json(notif);
});

router.delete('/notifications/:id', authMiddleware, async (req, res) => {
  const notif = await Notification.findById(req.params.id);
  if (!notif) return res.status(404).json({ message: 'Not found' });
  
  const filesToDelete = notif.attachments && notif.attachments.length > 0 ? notif.attachments : [];
  if (notif.fileUrl) filesToDelete.push({ fileUrl: notif.fileUrl });

  filesToDelete.forEach(file => {
    if (file.fileUrl) {
      const filePath = path.join(__dirname, '../../', file.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  });

  await Notification.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

router.put('/notifications/:id/seen', authMiddleware, async (req, res) => {
  const notif = await Notification.findByIdAndUpdate(req.params.id, { isSeen: true }, { new: true });
  res.json(notif);
});

router.put('/notifications/:id/archive', authMiddleware, async (req, res) => {
  const notif = await Notification.findById(req.params.id);
  notif.isArchived = !notif.isArchived;
  await notif.save();
  res.json(notif);
});

// --- ROADMAP ---
router.get('/roadmap', authMiddleware, async (req, res) => {
  const roadmaps = await Roadmap.find().sort({ semester: 1 });
  res.json(roadmaps);
});

// --- COMPANIES (Internships & Placements) ---
router.get('/companies', authMiddleware, async (req, res) => {
  const companies = await Company.find();
  res.json(companies);
});

router.delete('/companies/:id', authMiddleware, async (req, res) => {
  await Company.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// --- COURSES ---
router.get('/courses', authMiddleware, async (req, res) => {
  const courses = await Course.find().populate('students', 'name email');
  res.json(courses);
});

router.delete('/courses/:courseId/students/:studentId', authMiddleware, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    
    course.students = course.students.filter(id => id.toString() !== req.params.studentId);
    await course.save();

    const student = await Student.findById(req.params.studentId);
    if (student) {
      student.courses = student.courses.filter(c => c.name !== course.name);
      await student.save();
    }
    
    const updatedCourse = await Course.findById(req.params.courseId).populate('students', 'name email');
    res.json(updatedCourse);
  } catch (err) {
    res.status(500).json({ message: 'Error removing student from course' });
  }
});

module.exports = router;
