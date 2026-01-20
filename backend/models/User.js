const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  avatar: {
    type: String,
    default: 'https://via.placeholder.com/150x150/1a1a1a/ffffff?text=User'
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'standard', 'premium'],
      default: 'free'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  profile: {
    dateOfBirth: Date,
    country: {
      type: String,
      default: 'US'
    },
    language: {
      type: String,
      default: 'en'
    },
    preferences: {
      genres: [{
        type: String
      }],
      maturityRating: {
        type: String,
        enum: ['G', 'PG', 'PG-13', 'R', 'NC-17'],
        default: 'R'
      }
    }
  },
  watchHistory: [{
    movie: {
      type: mongoose.Schema.ObjectId,
      ref: 'Movie'
    },
    watchedAt: {
      type: Date,
      default: Date.now
    },
    watchTime: {
      type: Number,
      default: 0
    },
    completed: {
      type: Boolean,
      default: false
    }
  }],
  favorites: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Movie'
  }],
  watchlist: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Movie'
  }],
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ 'watchHistory.movie': 1 });
userSchema.index({ favorites: 1 });
userSchema.index({ watchlist: 1 });

// Virtual for account locked status
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to set subscription end date
userSchema.pre('save', function(next) {
  if (this.isModified('subscription.plan') && this.subscription.plan !== 'free') {
    const now = new Date();
    this.subscription.startDate = now;
    // Set end date to 30 days from now
    this.subscription.endDate = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
  }
  next();
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Instance method to generate JWT token
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    {
      id: this._id,
      email: this.email,
      role: this.role
    },
    process.env.JWT_SECRET || 'your-secret-key',
    {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    }
  );
};

// Instance method to generate password reset token
userSchema.methods.getResetPasswordToken = function() {
  const crypto = require('crypto');

  // Generate token
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to resetPasswordToken field
  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set expire (10 minutes)
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

// Instance method to handle failed login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: {
        lockUntil: 1
      },
      $set: {
        loginAttempts: 1
      }
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };

  // If we're at max attempts and not locked, lock the account
  const maxAttempts = 5;
  const lockTime = 2 * 60 * 60 * 1000; // 2 hours

  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }

  return this.updateOne(updates);
};

// Instance method to add to watch history
userSchema.methods.addToWatchHistory = function(movieId, watchTime = 0, completed = false) {
  // Remove if already exists
  this.watchHistory = this.watchHistory.filter(
    item => !item.movie.equals(movieId)
  );

  // Add to beginning of array
  this.watchHistory.unshift({
    movie: movieId,
    watchTime,
    completed,
    watchedAt: new Date()
  });

  // Keep only last 50 items
  if (this.watchHistory.length > 50) {
    this.watchHistory = this.watchHistory.slice(0, 50);
  }

  return this.save();
};

// Instance method to add to favorites
userSchema.methods.addToFavorites = function(movieId) {
  if (!this.favorites.includes(movieId)) {
    this.favorites.push(movieId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Instance method to remove from favorites
userSchema.methods.removeFromFavorites = function(movieId) {
  this.favorites = this.favorites.filter(id => !id.equals(movieId));
  return this.save();
};

// Instance method to add to watchlist
userSchema.methods.addToWatchlist = function(movieId) {
  if (!this.watchlist.includes(movieId)) {
    this.watchlist.push(movieId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Instance method to remove from watchlist
userSchema.methods.removeFromWatchlist = function(movieId) {
  this.watchlist = this.watchlist.filter(id => !id.equals(movieId));
  return this.save();
};

// Static method to find by credentials
userSchema.statics.getAuthenticated = function(email, password) {
  return this.findOne({ email }).select('+password').then(user => {
    if (!user || user.isLocked) {
      return Promise.reject(new Error('Invalid credentials'));
    }

    return user.comparePassword(password).then(isMatch => {
      if (isMatch) {
        // Reset login attempts if login is successful
        if (user.loginAttempts || user.lockUntil) {
          const updates = {
            $unset: { lockUntil: 1 },
            $set: { loginAttempts: 0, lastLogin: new Date() }
          };
          return user.updateOne(updates).then(() => user);
        }
        return user;
      }

      // Increment login attempts
      return user.incLoginAttempts().then(() => {
        throw new Error('Invalid credentials');
      });
    });
  });
};

// Static method for subscription validation
userSchema.statics.validateSubscription = function(userId) {
  return this.findById(userId).then(user => {
    if (!user) return false;

    if (user.subscription.plan === 'free') return true;

    if (user.subscription.endDate && user.subscription.endDate < new Date()) {
      // Subscription expired, downgrade to free
      user.subscription.plan = 'free';
      user.subscription.isActive = false;
      user.save();
      return false;
    }

    return user.subscription.isActive;
  });
};

module.exports = mongoose.model('User', userSchema);
