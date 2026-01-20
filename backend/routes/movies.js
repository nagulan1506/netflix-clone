const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Movie = require('../models/Movie');
const User = require('../models/User');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const router = express.Router();

// @route   GET /api/movies
// @desc    Get all movies with filtering, sorting, and pagination
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('genre').optional().isString().withMessage('Genre must be a string'),
  query('year').optional().isInt({ min: 1900 }).withMessage('Year must be a valid year'),
  query('rating').optional().isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
  query('sort').optional().isIn(['title', 'releaseDate', 'averageRating', 'viewCount', 'popularity']).withMessage('Invalid sort field')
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

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Build query
    const query = { status: 'active' };

    if (req.query.genre) {
      query.genres = { $in: [req.query.genre] };
    }

    if (req.query.year) {
      const year = parseInt(req.query.year);
      query.releaseDate = {
        $gte: new Date(year, 0, 1),
        $lt: new Date(year + 1, 0, 1)
      };
    }

    if (req.query.rating) {
      query.averageRating = { $gte: parseFloat(req.query.rating) };
    }

    if (req.query.maturityRating) {
      query.maturityRating = req.query.maturityRating;
    }

    if (req.query.type) {
      query.type = req.query.type;
    }

    // Build sort
    let sort = { createdAt: -1 };
    if (req.query.sort) {
      sort = {};
      switch (req.query.sort) {
        case 'title':
          sort.title = 1;
          break;
        case 'releaseDate':
          sort.releaseDate = -1;
          break;
        case 'averageRating':
          sort.averageRating = -1;
          break;
        case 'viewCount':
          sort.viewCount = -1;
          break;
        case 'popularity':
          sort.popularityScore = -1;
          break;
      }
    }

    const movies = await Movie.find(query)
      .select('title poster backdrop description shortDescription genres director releaseDate runtime averageRating viewCount maturityRating type featured trending newRelease')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Movie.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        movies,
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
    console.error('Get movies error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/search
// @desc    Search movies
// @access  Public
router.get('/search', [
  query('q').notEmpty().withMessage('Search query is required'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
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

    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const movies = await Movie.searchMovies(q, limit, page);

    res.json({
      success: true,
      data: {
        movies,
        query: q,
        page,
        limit
      }
    });

  } catch (error) {
    console.error('Search movies error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/featured
// @desc    Get featured movies
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const movies = await Movie.getFeatured(limit);

    res.json({
      success: true,
      data: movies
    });

  } catch (error) {
    console.error('Get featured movies error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/trending
// @desc    Get trending movies
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const movies = await Movie.getTrending(limit);

    res.json({
      success: true,
      data: movies
    });

  } catch (error) {
    console.error('Get trending movies error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/new-releases
// @desc    Get new release movies
// @access  Public
router.get('/new-releases', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const movies = await Movie.getNewReleases(limit);

    res.json({
      success: true,
      data: movies
    });

  } catch (error) {
    console.error('Get new releases error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/genres/:genre
// @desc    Get movies by genre
// @access  Public
router.get('/genres/:genre', async (req, res) => {
  try {
    const { genre } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const movies = await Movie.getByGenre(genre, limit, page);

    res.json({
      success: true,
      data: {
        movies,
        genre,
        page,
        limit
      }
    });

  } catch (error) {
    console.error('Get movies by genre error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/recommendations
// @desc    Get movie recommendations for user
// @access  Private
router.get('/recommendations', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const limit = parseInt(req.query.limit) || 20;
    const userGenres = user.profile?.preferences?.genres || [];
    const excludeIds = [...user.watchHistory.map(h => h.movie), ...user.favorites];

    const movies = await Movie.getRecommendations(userGenres, excludeIds, limit);

    res.json({
      success: true,
      data: movies
    });

  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/:id
// @desc    Get movie by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id)
      .populate('reviews.user', 'name avatar');

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    // Increment view count if user is authenticated
    if (req.user) {
      await movie.incrementViewCount();
    }

    res.json({
      success: true,
      data: movie
    });

  } catch (error) {
    console.error('Get movie error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/movies
// @desc    Create a new movie (Admin only)
// @access  Private/Admin
router.post('/', [auth, adminAuth], [
  body('title').trim().notEmpty().withMessage('Movie title is required'),
  body('description').trim().notEmpty().withMessage('Movie description is required'),
  body('poster.url').isURL().withMessage('Valid poster URL is required'),
  body('backdrop.url').isURL().withMessage('Valid backdrop URL is required'),
  body('video.url').isURL().withMessage('Valid video URL is required'),
  body('video.duration').isInt({ min: 1 }).withMessage('Video duration is required'),
  body('genres').isArray({ min: 1 }).withMessage('At least one genre is required'),
  body('director').trim().notEmpty().withMessage('Director is required'),
  body('releaseDate').isISO8601().withMessage('Valid release date is required'),
  body('runtime').isInt({ min: 1 }).withMessage('Runtime is required'),
  body('maturityRating').isIn(['G', 'PG', 'PG-13', 'R', 'NC-17', 'TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']).withMessage('Valid maturity rating is required')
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

    const movieData = {
      ...req.body,
      metadata: {
        addedBy: req.user.id,
        version: 1
      }
    };

    const movie = new Movie(movieData);
    await movie.save();

    res.status(201).json({
      success: true,
      message: 'Movie created successfully',
      data: movie
    });

  } catch (error) {
    console.error('Create movie error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Movie with this title already exists'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/movies/:id
// @desc    Update movie (Admin only)
// @access  Private/Admin
router.put('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    // Update metadata
    req.body.metadata = {
      ...movie.metadata,
      lastModifiedBy: req.user.id,
      version: movie.metadata.version + 1
    };

    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Movie updated successfully',
      data: updatedMovie
    });

  } catch (error) {
    console.error('Update movie error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/movies/:id
// @desc    Delete movie (Admin only)
// @access  Private/Admin
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    await Movie.findByIdAndDelete(req.params.id);

    // Remove from all user favorites and watchlists
    await User.updateMany(
      {},
      {
        $pull: {
          favorites: req.params.id,
          watchlist: req.params.id,
          'watchHistory': { movie: req.params.id }
        }
      }
    );

    res.json({
      success: true,
      message: 'Movie deleted successfully'
    });

  } catch (error) {
    console.error('Delete movie error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/movies/:id/review
// @desc    Add a review to a movie
// @access  Private
router.post('/:id/review', auth, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters')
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

    const { rating, comment } = req.body;

    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    await movie.addReview(req.user.id, rating, comment);

    res.json({
      success: true,
      message: 'Review added successfully'
    });

  } catch (error) {
    console.error('Add review error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/movies/:id/review
// @desc    Remove user's review from a movie
// @access  Private
router.delete('/:id/review', auth, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    await movie.removeReview(req.user.id);

    res.json({
      success: true,
      message: 'Review removed successfully'
    });

  } catch (error) {
    console.error('Remove review error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/movies/:id/like
// @desc    Like or dislike a movie
// @access  Private
router.post('/:id/like', auth, [
  body('type').isIn(['like', 'dislike']).withMessage('Type must be either like or dislike')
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

    const { type } = req.body;

    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    await movie.toggleLike(type === 'like');

    res.json({
      success: true,
      message: `Movie ${type}d successfully`,
      data: {
        likes: movie.likes,
        dislikes: movie.dislikes
      }
    });

  } catch (error) {
    console.error('Like movie error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/movies/:id/watch
// @desc    Mark movie as watched and update watch history
// @access  Private
router.post('/:id/watch', auth, [
  body('watchTime').optional().isInt({ min: 0 }).withMessage('Watch time must be a positive integer'),
  body('completed').optional().isBoolean().withMessage('Completed must be a boolean')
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

    const { watchTime = 0, completed = false } = req.body;

    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Add to watch history
    await user.addToWatchHistory(req.params.id, watchTime, completed);

    // Increment view count
    if (watchTime > 0 || completed) {
      await movie.incrementViewCount();
    }

    res.json({
      success: true,
      message: 'Watch progress updated successfully'
    });

  } catch (error) {
    console.error('Update watch progress error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/movies/stats/overview
// @desc    Get movies statistics overview (Admin only)
// @access  Private/Admin
router.get('/stats/overview', [auth, adminAuth], async (req, res) => {
  try {
    const totalMovies = await Movie.countDocuments();
    const activeMovies = await Movie.countDocuments({ status: 'active' });
    const featuredMovies = await Movie.countDocuments({ featured: true });
    const trendingMovies = await Movie.countDocuments({ trending: true });

    const topRatedMovies = await Movie.find({ status: 'active' })
      .sort({ averageRating: -1 })
      .limit(5)
      .select('title averageRating totalRatings poster');

    const mostWatchedMovies = await Movie.find({ status: 'active' })
      .sort({ viewCount: -1 })
      .limit(5)
      .select('title viewCount poster');

    const genreStats = await Movie.aggregate([
      { $match: { status: 'active' } },
      { $unwind: '$genres' },
      { $group: { _id: '$genres', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalMovies,
          activeMovies,
          featuredMovies,
          trendingMovies
        },
        topRatedMovies,
        mostWatchedMovies,
        genreStats
      }
    });

  } catch (error) {
    console.error('Get movies stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;
