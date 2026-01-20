const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Movie = require('../models/Movie');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/watchlist
// @desc    Get user's watchlist
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'watchlist',
        select: 'title poster backdrop description shortDescription genres director releaseDate runtime averageRating viewCount maturityRating type',
        match: { status: 'active' }
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        watchlist: user.watchlist || [],
        count: user.watchlist ? user.watchlist.length : 0
      }
    });

  } catch (error) {
    console.error('Get watchlist error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/watchlist/:movieId
// @desc    Add movie to watchlist
// @access  Private
router.post('/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    // Check if movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    if (movie.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'Movie is not available'
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if movie is already in watchlist
    if (user.watchlist.includes(movieId)) {
      return res.status(400).json({
        success: false,
        error: 'Movie is already in your watchlist'
      });
    }

    await user.addToWatchlist(movieId);

    res.json({
      success: true,
      message: 'Movie added to watchlist successfully'
    });

  } catch (error) {
    console.error('Add to watchlist error:', error);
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

// @route   DELETE /api/watchlist/:movieId
// @desc    Remove movie from watchlist
// @access  Private
router.delete('/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if movie is in watchlist
    if (!user.watchlist.includes(movieId)) {
      return res.status(400).json({
        success: false,
        error: 'Movie is not in your watchlist'
      });
    }

    await user.removeFromWatchlist(movieId);

    res.json({
      success: true,
      message: 'Movie removed from watchlist successfully'
    });

  } catch (error) {
    console.error('Remove from watchlist error:', error);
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

// @route   GET /api/watchlist/favorites
// @desc    Get user's favorite movies
// @access  Private
router.get('/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'favorites',
        select: 'title poster backdrop description shortDescription genres director releaseDate runtime averageRating viewCount maturityRating type',
        match: { status: 'active' }
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        favorites: user.favorites || [],
        count: user.favorites ? user.favorites.length : 0
      }
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/watchlist/favorites/:movieId
// @desc    Add movie to favorites
// @access  Private
router.post('/favorites/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    // Check if movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    if (movie.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'Movie is not available'
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if movie is already in favorites
    if (user.favorites.includes(movieId)) {
      return res.status(400).json({
        success: false,
        error: 'Movie is already in your favorites'
      });
    }

    await user.addToFavorites(movieId);

    res.json({
      success: true,
      message: 'Movie added to favorites successfully'
    });

  } catch (error) {
    console.error('Add to favorites error:', error);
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

// @route   DELETE /api/watchlist/favorites/:movieId
// @desc    Remove movie from favorites
// @access  Private
router.delete('/favorites/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if movie is in favorites
    if (!user.favorites.includes(movieId)) {
      return res.status(400).json({
        success: false,
        error: 'Movie is not in your favorites'
      });
    }

    await user.removeFromFavorites(movieId);

    res.json({
      success: true,
      message: 'Movie removed from favorites successfully'
    });

  } catch (error) {
    console.error('Remove from favorites error:', error);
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

// @route   GET /api/watchlist/history
// @desc    Get user's watch history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user.id)
      .populate({
        path: 'watchHistory.movie',
        select: 'title poster backdrop description shortDescription genres director releaseDate runtime averageRating viewCount maturityRating type',
        match: { status: 'active' }
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Filter out null movies (deleted or inactive movies)
    const validHistory = user.watchHistory.filter(item => item.movie);

    // Paginate results
    const paginatedHistory = validHistory.slice(skip, skip + limit);
    const totalPages = Math.ceil(validHistory.length / limit);

    res.json({
      success: true,
      data: {
        history: paginatedHistory,
        pagination: {
          current: page,
          pages: totalPages,
          total: validHistory.length,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get watch history error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/watchlist/history/:movieId
// @desc    Remove movie from watch history
// @access  Private
router.delete('/history/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Remove from watch history
    user.watchHistory = user.watchHistory.filter(
      item => !item.movie.equals(movieId)
    );

    await user.save();

    res.json({
      success: true,
      message: 'Movie removed from watch history successfully'
    });

  } catch (error) {
    console.error('Remove from watch history error:', error);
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

// @route   DELETE /api/watchlist/history
// @desc    Clear entire watch history
// @access  Private
router.delete('/history', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.watchHistory = [];
    await user.save();

    res.json({
      success: true,
      message: 'Watch history cleared successfully'
    });

  } catch (error) {
    console.error('Clear watch history error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/watchlist/check/:movieId
// @desc    Check if movie is in user's watchlist or favorites
// @access  Private
router.get('/check/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const isInWatchlist = user.watchlist.includes(movieId);
    const isInFavorites = user.favorites.includes(movieId);

    // Check if movie is in watch history
    const watchHistoryItem = user.watchHistory.find(
      item => item.movie.equals(movieId)
    );

    res.json({
      success: true,
      data: {
        inWatchlist: isInWatchlist,
        inFavorites: isInFavorites,
        inHistory: !!watchHistoryItem,
        watchProgress: watchHistoryItem ? {
          watchTime: watchHistoryItem.watchTime,
          completed: watchHistoryItem.completed,
          watchedAt: watchHistoryItem.watchedAt
        } : null
      }
    });

  } catch (error) {
    console.error('Check movie status error:', error);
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

// @route   GET /api/watchlist/stats
// @desc    Get user's watchlist statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('watchlist favorites watchHistory.movie');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Calculate watch time statistics
    const totalWatchTime = user.watchHistory.reduce((total, item) => {
      return total + (item.watchTime || 0);
    }, 0);

    const completedMovies = user.watchHistory.filter(item => item.completed).length;
    const watchedThisMonth = user.watchHistory.filter(item => {
      const watchDate = new Date(item.watchedAt);
      const currentMonth = new Date();
      return watchDate.getMonth() === currentMonth.getMonth() &&
             watchDate.getFullYear() === currentMonth.getFullYear();
    }).length;

    // Genre preferences from favorites
    const genrePreferences = {};
    user.favorites.forEach(movie => {
      if (movie && movie.genres) {
        movie.genres.forEach(genre => {
          genrePreferences[genre] = (genrePreferences[genre] || 0) + 1;
        });
      }
    });

    res.json({
      success: true,
      data: {
        watchlistCount: user.watchlist.length,
        favoritesCount: user.favorites.length,
        historyCount: user.watchHistory.length,
        totalWatchTime: Math.round(totalWatchTime / 60), // in minutes
        completedMovies,
        watchedThisMonth,
        genrePreferences: Object.entries(genrePreferences)
          .sort(([,a], [,b]) => b - a)
          .slice(0, 5)
          .map(([genre, count]) => ({ genre, count }))
      }
    });

  } catch (error) {
    console.error('Get watchlist stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;
