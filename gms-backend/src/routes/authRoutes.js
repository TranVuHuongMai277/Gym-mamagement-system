const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  resetPassword,
  uploadAvatar
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function(req, file, cb) {
    cb(
      null,
      `avatar-${req.params.id}-${Date.now()}${path.extname(file.originalname)}`
    );
  }
});

// Filter file types
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload only images.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 } // 5MB max size
});

// Routes
router.get('/', protect, getUsers);
router.get('/:id', protect, getUser);

// Admin and receptionist only routes
router.put('/:id', protect, authorize('admin', 'receptionist'), updateUser);
router.delete('/:id', protect, authorize('admin', 'receptionist'), deleteUser);

// Admin only routes
router.put('/:id/reset-password', protect, authorize('admin'), resetPassword);

// Avatar upload (admin or user themselves)
router.put('/:id/avatar', protect, upload.single('avatar'), uploadAvatar);

module.exports = router;