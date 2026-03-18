const User = require('../models/User');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin and Receptionist)
exports.getUsers = async (req, res) => {
  try {
    let query;

    // If user is a trainer, only show their customers
    if (req.user.role === 'trainer') {
      query = User.find({ trainer: req.user._id });
    } 
    // If user is a customer, only show trainers and staff
    else if (req.user.role === 'customer') {
      query = User.find({ 
        role: { $in: ['trainer', 'admin', 'receptionist'] } 
      });
    }
    // Admin and receptionist can see all users
    else {
      query = User.find({});
    }

    const users = await query
      .select('-__v')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('membershipInfo.type', 'name duration price')
      .populate('trainer', 'fullName email avatar specialization experience');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Security: Prevent non-admins from viewing user details they shouldn't
    if (req.user.role !== 'admin' && req.user.role !== 'receptionist') {
      // Customers can only view trainers and staff
      if (req.user.role === 'customer' && 
          !['trainer', 'admin', 'receptionist'].includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this user'
        });
      }
      
      // Trainers can only view their customers
      if (req.user.role === 'trainer' && 
          (user.role !== 'customer' || user.trainer?.toString() !== req.user._id.toString())) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this user'
        });
      }
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin and Receptionist)
exports.updateUser = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, address, role } = req.body;

    // Get user
    let user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check permission for role change
    if (role && req.user.role === 'receptionist' && ['admin', 'receptionist'].includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'Receptionists can only manage customer and trainer roles'
      });
    }

    // Update user
    user = await User.findByIdAndUpdate(
      req.params.id,
      {
        fullName,
        email,
        phoneNumber,
        address,
        role
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin and Receptionist)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check permission to delete
    if (req.user.role === 'receptionist' && ['admin', 'receptionist'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Receptionists cannot delete admin or receptionist accounts'
      });
    }

    // Delete avatar if exists
    if (user.avatar) {
      const avatarPath = path.join(__dirname, '../../uploads', user.avatar);
      if (fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath);
      }
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Reset user password
// @route   PUT /api/users/:id/reset-password
// @access  Private (Admin only)
exports.resetPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a new password'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update password
    await User.findByIdAndUpdate(
      req.params.id,
      { password: hashedPassword }
    );

    res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Upload user avatar
// @route   PUT /api/users/:id/avatar
// @access  Private (Admin or user themselves)
exports.uploadAvatar = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check permissions - only admins or the user themselves can update avatar
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user\'s avatar'
      });
    }

    // Handle file upload
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    // Delete old avatar if exists
    if (user.avatar) {
      const oldAvatarPath = path.join(__dirname, '../../uploads', user.avatar);
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    // Update user with new avatar
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { avatar: req.file.filename },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: {
        avatar: updatedUser.avatar
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};