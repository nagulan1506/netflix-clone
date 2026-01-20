const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('favorites', 'title poster averageRating')
      .populate('watchlist', 'title poster averageRating')
      .populate('watchHistory.movie', 'title poster averageRating')
      .select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('avatar')
    .optional()
    .isURL()
    .withMessage('Avatar must be a valid URL'),
  body('profile.country')
    .optional()
    .isString()
    .withMessage('Country must be a string'),
  body('profile.language')
    .optional()
    .isString()
    .withMessage('Language must be a string'),
  body('profile.preferences.genres')
    .optional()
    .isArray()
    .withMessage('Genres must be an array'),
  body('profile.preferences.maturityRating')
    .optional()
    .isIn(['G', 'PG', 'PG-13', 'R', 'NC-17'])
    .withMessage('Invalid maturity rating')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const updates = {};
    const allowedUpdates = [
      'name',
      'avatar',
      'profile.country',
      'profile.language',
      'profile.preferences.genres',
      'profile.preferences.maturityRating'
    ];

    // Build update object
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        if (key.includes('.')) {
          const keys = key.split('.');
          let current = updates;
          for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]];
          }
          current[keys[keys.length - 1]] = req.body[key];
        } else {
          updates[key] = req.body[key];
        }
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });

  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/users/subscription
// @desc    Update user subscription
// @access  Private
router.put('/subscription', auth, [
  body('plan')
    .isIn(['free', 'basic', 'standard', 'premium'])
    .withMessage('Invalid subscription plan')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { plan } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update subscription
    user.subscription.plan = plan;
    user.subscription.isActive = true;

    if (plan !== 'free') {
      const now = new Date();
      user.subscription.startDate = now;
      user.subscription.endDate = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days
    }

    await user.save();

    res.json({
      success: true,
      message: 'Subscription updated successfully',
      data: {
        subscription: user.subscription
      }
    });

  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users/subscription
// @desc    Get user subscription details
// @access  Private
router.get('/subscription', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('subscription');
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if subscription is expired
    let isExpired = false;
    if (user.subscription.endDate && user.subscription.endDate < new Date()) {
      isExpired = true;
      // Auto-downgrade to free if expired
      user.subscription.plan = 'free';
      user.subscription.isActive = false;
      await user.save();
    }

    res.json({
      success: true,
      data: {
        subscription: user.subscription,
        isExpired,
        daysRemaining: user.subscription.endDate ?
          Math.max(0, Math.ceil((user.subscription.endDate - new Date()) / (24 * 60 * 60 * 1000))) : null
      }
    });

  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users/preferences
// @desc    Get user preferences and recommendations
// @access  Private
router.get('/preferences', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('favorites', 'genres')
      .populate('watchHistory.movie', 'genres');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Analyze user preferences from watch history and favorites
    const genreFrequency = {};

    // Count genres from favorites
    user.favorites.forEach(movie => {
      if (movie && movie.genres) {
        movie.genres.forEach(genre => {
          genreFrequency[genre] = (genreFrequency[genre] || 0) + 2; // Weight favorites more
        });
      }
    });

    // Count genres from watch history
    user.watchHistory.forEach(item => {
      if (item.movie && item.movie.genres) {
        item.movie.genres.forEach(genre => {
          genreFrequency[genre] = (genreFrequency[genre] || 0) + 1;
        });
      }
    });

    // Sort genres by frequency
    const preferredGenres = Object.entries(genreFrequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([genre, count]) => ({ genre, count }));

    res.json({
      success: true,
      data: {
        currentPreferences: user.profile?.preferences || {},
        analyzedPreferences: {
          genres: preferredGenres,
          totalMoviesWatched: user.watchHistory.length,
          totalFavorites: user.favorites.length
        }
      }
    });

  } catch (error) {
    console.error('Get user preferences error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users (Admin only)
// @desc    Get all users with pagination
// @access  Private/Admin
router.get('/', [auth, adminAuth], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build query
    const query = {};
    if (req.query.role) {
      query.role = req.query.role;
    }
    if (req.query.subscription) {
      query['subscription.plan'] = req.query.subscription;
    }
    if (req.query.active !== undefined) {
      query.isActive = req.query.active === 'true';
    }

    const users = await User.find(query)
      .select('-password -passwordResetToken -verificationToken')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          current: page,
          pages: totalPages,
          total,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users/:id (Admin only)
// @desc    Get user by ID
// @access  Private/Admin
router.get('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('favorites', 'title poster')
      .populate('watchlist', 'title poster')
      .populate('watchHistory.movie', 'title poster')
      .select('-password -passwordResetToken -verificationToken');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get user by ID error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/users/:id (Admin only)
// @desc    Update user by ID
// @access  Private/Admin
router.put('/:id', [auth, adminAuth], [
  body('role')
    .optional()
    .isIn(['user', 'admin'])
    .withMessage('Invalid role'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const allowedUpdates = ['role', 'isActive', 'subscription'];
    const updates = {};

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password -passwordResetToken -verificationToken');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });

  } catch (error) {
    console.error('Update user error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/users/:id (Admin only)
// @desc    Delete user by ID
// @access  Private/Admin
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.equals(req.user.id)) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete your own account'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users/stats/overview (Admin only)
// @desc    Get user statistics
// @access  Private/Admin
router.get('/stats/overview', [auth, adminAuth], async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const adminUsers = await User.countDocuments({ role: 'admin' });

    const subscriptionStats = await User.aggregate([
      { $group: { _id: '$subscription.plan', count: { $sum: 1 } } }
    ]);

    const recentUsers = await User.find()
      .select('name email createdAt subscription.plan')
      .sort({ createdAt: -1 })
      .limit(10);

    const userGrowth = await User.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          activeUsers,
          adminUsers,
          inactiveUsers: totalUsers - activeUsers
        },
        subscriptionStats,
        recentUsers,
        userGrowth: userGrowth.reverse()
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/users/:id/unlock (Admin only)
// @desc    Unlock user account
// @access  Private/Admin
router.post('/:id/unlock', [auth, adminAuth], async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Unlock the account
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.isActive = true;

    await user.save();

    res.json({
      success: true,
      message: 'User account unlocked successfully'
    });

  } catch (error) {
    console.error('Unlock user error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/users/bulk-action (Admin only)
// @desc    Perform bulk actions on users
// @access  Private/Admin
router.post('/bulk-action', [auth, adminAuth], [
  body('action')
    .isIn(['activate', 'deactivate', 'delete'])
    .withMessage('Invalid action'),
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs array is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { action, userIds } = req.body;

    // Prevent admin from performing bulk actions on themselves
    if (userIds.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        error: 'Cannot perform bulk action on your own account'
      });
    }

    let result;

    switch (action) {
      case 'activate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { isActive: true }
        );
        break;
      case 'deactivate':
        result = await User.updateMany(
          { _id: { $in: userIds } },
          { isActive: false }
        );
        break;
      case 'delete':
        result = await User.deleteMany({ _id: { $in: userIds } });
        break;
    }

    res.json({
      success: true,
      message: `Bulk ${action} completed successfully`,
      data: {
        modifiedCount: result.modifiedCount || result.deletedCount,
        action
      }
    });

  } catch (error) {
    console.error('Bulk action error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;
