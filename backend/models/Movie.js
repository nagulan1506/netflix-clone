const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Movie title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  originalTitle: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Movie description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [300, 'Short description cannot be more than 300 characters']
  },
  poster: {
    url: {
      type: String,
      required: [true, 'Poster URL is required']
    },
    publicId: String,
    alt: String
  },
  backdrop: {
    url: {
      type: String,
      required: [true, 'Backdrop URL is required']
    },
    publicId: String,
    alt: String
  },
  trailer: {
    url: String,
    publicId: String,
    duration: Number
  },
  video: {
    url: {
      type: String,
      required: [true, 'Video URL is required']
    },
    publicId: String,
    quality: {
      type: String,
      enum: ['720p', '1080p', '4K'],
      default: '1080p'
    },
    duration: {
      type: Number,
      required: [true, 'Video duration is required']
    },
    size: Number
  },
  genres: [{
    type: String,
    required: true,
    enum: [
      'Action',
      'Adventure',
      'Animation',
      'Comedy',
      'Crime',
      'Documentary',
      'Drama',
      'Family',
      'Fantasy',
      'History',
      'Horror',
      'Music',
      'Mystery',
      'Romance',
      'Science Fiction',
      'TV Movie',
      'Thriller',
      'War',
      'Western',
      'Biography',
      'Sport'
    ]
  }],
  director: {
    type: String,
    required: [true, 'Director is required'],
    trim: true
  },
  cast: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    character: {
      type: String,
      trim: true
    },
    profileImage: String,
    order: {
      type: Number,
      default: 0
    }
  }],
  writers: [{
    type: String,
    trim: true
  }],
  producers: [{
    type: String,
    trim: true
  }],
  releaseDate: {
    type: Date,
    required: [true, 'Release date is required']
  },
  runtime: {
    type: Number,
    required: [true, 'Runtime is required'],
    min: [1, 'Runtime must be at least 1 minute']
  },
  rating: {
    imdb: {
      score: {
        type: Number,
        min: 0,
        max: 10
      },
      votes: Number
    },
    tomatoes: {
      score: {
        type: Number,
        min: 0,
        max: 100
      },
      consensus: String
    },
    metacritic: {
      score: {
        type: Number,
        min: 0,
        max: 100
      }
    }
  },
  maturityRating: {
    type: String,
    required: [true, 'Maturity rating is required'],
    enum: ['G', 'PG', 'PG-13', 'R', 'NC-17', 'TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']
  },
  language: {
    type: String,
    required: [true, 'Language is required'],
    default: 'English'
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    default: 'United States'
  },
  budget: {
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  boxOffice: {
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  studio: {
    type: String,
    trim: true
  },
  distributors: [{
    type: String,
    trim: true
  }],
  awards: [{
    name: {
      type: String,
      required: true
    },
    category: String,
    year: Number,
    won: {
      type: Boolean,
      default: false
    },
    nominated: {
      type: Boolean,
      default: true
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  featured: {
    type: Boolean,
    default: false
  },
  trending: {
    type: Boolean,
    default: false
  },
  newRelease: {
    type: Boolean,
    default: false
  },
  comingSoon: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'coming-soon', 'maintenance'],
    default: 'active'
  },
  viewCount: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  dislikes: {
    type: Number,
    default: 0
  },
  shares: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  reviews: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [1000, 'Review comment cannot be more than 1000 characters']
    },
    helpful: {
      type: Number,
      default: 0
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  subtitles: [{
    language: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    label: String
  }],
  audioTracks: [{
    language: {
      type: String,
      required: true
    },
    label: String,
    quality: String
  }],
  thumbnails: [{
    time: Number,
    url: String,
    alt: String
  }],
  seasons: [{
    seasonNumber: {
      type: Number,
      required: true
    },
    title: String,
    description: String,
    poster: String,
    episodes: [{
      episodeNumber: {
        type: Number,
        required: true
      },
      title: String,
      description: String,
      duration: Number,
      airDate: Date,
      videoUrl: String,
      thumbnail: String
    }]
  }],
  type: {
    type: String,
    enum: ['movie', 'series', 'documentary', 'special'],
    default: 'movie'
  },
  isOriginal: {
    type: Boolean,
    default: false
  },
  subscription: {
    required: {
      type: String,
      enum: ['free', 'basic', 'standard', 'premium'],
      default: 'free'
    }
  },
  metadata: {
    addedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    lastModifiedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    version: {
      type: Number,
      default: 1
    },
    sourceApi: String,
    externalIds: {
      imdb: String,
      tmdb: String,
      tvdb: String
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
movieSchema.index({ title: 'text', description: 'text', tags: 'text' });
movieSchema.index({ genres: 1 });
movieSchema.index({ releaseDate: -1 });
movieSchema.index({ averageRating: -1 });
movieSchema.index({ viewCount: -1 });
movieSchema.index({ featured: -1 });
movieSchema.index({ trending: -1 });
movieSchema.index({ newRelease: -1 });
movieSchema.index({ status: 1 });
movieSchema.index({ type: 1 });
movieSchema.index({ 'subscription.required': 1 });
movieSchema.index({ createdAt: -1 });

// Virtual for formatted runtime
movieSchema.virtual('formattedRuntime').get(function() {
  if (!this.runtime) return '';

  const hours = Math.floor(this.runtime / 60);
  const minutes = this.runtime % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
});

// Virtual for age since release
movieSchema.virtual('yearsSinceRelease').get(function() {
  if (!this.releaseDate) return 0;

  const now = new Date();
  const releaseYear = this.releaseDate.getFullYear();
  return now.getFullYear() - releaseYear;
});

// Virtual for release year
movieSchema.virtual('releaseYear').get(function() {
  return this.releaseDate ? this.releaseDate.getFullYear() : null;
});

// Virtual for popularity score
movieSchema.virtual('popularityScore').get(function() {
  const viewWeight = this.viewCount * 0.3;
  const ratingWeight = this.averageRating * this.totalRatings * 0.4;
  const likesWeight = (this.likes - this.dislikes) * 0.2;
  const shareWeight = this.shares * 0.1;

  return Math.round(viewWeight + ratingWeight + likesWeight + shareWeight);
});

// Pre-save middleware to update newRelease status
movieSchema.pre('save', function(next) {
  if (this.releaseDate) {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
    this.newRelease = this.releaseDate >= thirtyDaysAgo && this.releaseDate <= now;
  }
  next();
});

// Pre-save middleware to update average rating
movieSchema.pre('save', function(next) {
  if (this.reviews && this.reviews.length > 0) {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.averageRating = parseFloat((totalRating / this.reviews.length).toFixed(1));
    this.totalRatings = this.reviews.length;
  }
  next();
});

// Instance method to increment view count
movieSchema.methods.incrementViewCount = function() {
  this.viewCount += 1;
  return this.save();
};

// Instance method to add review
movieSchema.methods.addReview = function(userId, rating, comment) {
  // Remove existing review from same user
  this.reviews = this.reviews.filter(review => !review.user.equals(userId));

  // Add new review
  this.reviews.push({
    user: userId,
    rating,
    comment,
    createdAt: new Date()
  });

  return this.save();
};

// Instance method to remove review
movieSchema.methods.removeReview = function(userId) {
  this.reviews = this.reviews.filter(review => !review.user.equals(userId));
  return this.save();
};

// Instance method to toggle like
movieSchema.methods.toggleLike = function(isLike = true) {
  if (isLike) {
    this.likes += 1;
  } else {
    this.dislikes += 1;
  }
  return this.save();
};

// Static method to get trending movies
movieSchema.statics.getTrending = function(limit = 20) {
  return this.find({ status: 'active' })
    .sort({ popularityScore: -1, viewCount: -1 })
    .limit(limit);
};

// Static method to get featured movies
movieSchema.statics.getFeatured = function(limit = 10) {
  return this.find({ featured: true, status: 'active' })
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to get new releases
movieSchema.statics.getNewReleases = function(limit = 20) {
  return this.find({ newRelease: true, status: 'active' })
    .sort({ releaseDate: -1 })
    .limit(limit);
};

// Static method to get by genre
movieSchema.statics.getByGenre = function(genre, limit = 20, page = 1) {
  const skip = (page - 1) * limit;
  return this.find({
    genres: { $in: [genre] },
    status: 'active'
  })
    .sort({ averageRating: -1, viewCount: -1 })
    .skip(skip)
    .limit(limit);
};

// Static method to search movies
movieSchema.statics.searchMovies = function(query, limit = 20, page = 1) {
  const skip = (page - 1) * limit;
  return this.find({
    $text: { $search: query },
    status: 'active'
  }, {
    score: { $meta: 'textScore' }
  })
    .sort({ score: { $meta: 'textScore' } })
    .skip(skip)
    .limit(limit);
};

// Static method to get recommendations based on user preferences
movieSchema.statics.getRecommendations = function(userGenres, excludeIds = [], limit = 20) {
  const query = {
    status: 'active',
    _id: { $nin: excludeIds }
  };

  if (userGenres && userGenres.length > 0) {
    query.genres = { $in: userGenres };
  }

  return this.find(query)
    .sort({ averageRating: -1, viewCount: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Movie', movieSchema);
