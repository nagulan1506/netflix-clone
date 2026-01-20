# 🎬 Netflix Clone - Full-Stack Movie Streaming Platform

A complete Netflix-like movie streaming application built with Node.js, Express, MongoDB, and vanilla JavaScript. Features user authentication, movie browsing, watchlists, admin panel, and responsive design.

## 🌟 Features

### 🎭 User Features
- **User Authentication** - Register, login, password reset
- **Movie Browsing** - Search and filter movies by genre, year, rating
- **Watchlist & Favorites** - Save movies to watch later or mark as favorites
- **Watch History** - Track viewing progress and completed movies
- **User Profiles** - Personalized preferences and recommendations
- **Subscription Management** - Free, Basic, Standard, Premium plans
- **Responsive Design** - Works on desktop, tablet, and mobile devices

### 🛠 Admin Features
- **Movie Management** - Add, edit, delete movies with full metadata
- **User Management** - View, edit, activate/deactivate user accounts
- **Analytics Dashboard** - User statistics, popular movies, engagement metrics
- **Content Moderation** - Manage reviews and user-generated content
- **Bulk Operations** - Mass updates for users and content

### 🎥 Movie Features
- **Rich Metadata** - Cast, crew, ratings, genres, release dates
- **Multiple Formats** - Movies and TV series with seasons/episodes
- **Rating System** - User reviews and star ratings
- **Video Streaming** - Built-in video player support
- **Subtitles & Audio** - Multiple language support
- **Recommendations** - AI-powered content suggestions

## 🏗 Architecture

### Backend (Node.js + Express + MongoDB)
```
backend/
├── server.js              # Main application entry point
├── models/                 # Database schemas
│   ├── User.js            # User model with authentication
│   └── Movie.js           # Movie model with rich metadata
├── routes/                 # API endpoints
│   ├── auth.js            # Authentication routes
│   ├── movies.js          # Movie CRUD operations
│   ├── users.js           # User management
│   └── watchlist.js       # Watchlist/favorites
├── middleware/            # Custom middleware
│   ├── auth.js           # JWT authentication
│   └── adminAuth.js      # Admin role verification
└── scripts/              # Utility scripts
    └── seedDatabase.js   # Sample data seeding
```

### Frontend (Vanilla JavaScript + HTML5 + CSS3)
```
frontend/
├── index.html            # Main application UI
├── server.js            # Development server
└── assets/              # Static assets (images, fonts)
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** (optional) - For cloning the repository

### Installation

1. **Clone or Download the Project**
   ```bash
   git clone <repository-url>
   cd netflix-clone
   ```

2. **Easy Startup (Windows)**
   ```bash
   # Simply double-click the start.bat file
   start.bat
   ```
   This will automatically:
   - Install dependencies
   - Start both backend and frontend servers
   - Open the application in your browser

3. **Manual Setup**

   **Backend Setup:**
   ```bash
   cd backend
   npm install
   cp .env.example .env  # Edit with your MongoDB URI
   node scripts/seedDatabase.js  # Load sample data
   node server.js  # Start backend server (Port 5000)
   ```

   **Frontend Setup:**
   ```bash
   cd frontend
   node server.js  # Start frontend server (Port 3000)
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api

## 🔐 Login Credentials

### Admin Account
- **Email:** admin@netflix.com
- **Password:** admin123456
- **Access:** Full admin panel, user management, content management

### Test User Accounts
- **Email:** john@example.com | **Password:** password123
- **Email:** jane@example.com | **Password:** password123
- **Email:** mike@example.com | **Password:** password123

## 📊 Sample Data

The application comes with pre-loaded sample data including:
- **6 Movies:** The Dark Knight, Inception, Stranger Things, The Avengers, Breaking Bad, Black Mirror
- **4 Users:** 1 Admin + 3 Regular users
- **Sample Interactions:** Favorites, watchlists, viewing history, reviews
- **Rich Metadata:** Cast, crew, ratings, genres, and detailed descriptions

## 🛠 API Documentation

### Authentication Endpoints
```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
GET  /api/auth/me          # Get current user profile
POST /api/auth/logout      # User logout
POST /api/auth/forgot-password  # Password reset request
POST /api/auth/reset-password   # Password reset confirmation
```

### Movie Endpoints
```
GET  /api/movies           # Get movies with filtering/pagination
GET  /api/movies/search    # Search movies
GET  /api/movies/featured  # Get featured movies
GET  /api/movies/trending  # Get trending movies
GET  /api/movies/:id       # Get movie details
POST /api/movies           # Create movie (Admin only)
PUT  /api/movies/:id       # Update movie (Admin only)
DELETE /api/movies/:id     # Delete movie (Admin only)
```

### User Management
```
GET  /api/users/profile    # Get user profile
PUT  /api/users/profile    # Update user profile
GET  /api/users/subscription # Get subscription details
PUT  /api/users/subscription # Update subscription
```

### Watchlist & Favorites
```
GET  /api/watchlist        # Get user's watchlist
POST /api/watchlist/:id    # Add movie to watchlist
DELETE /api/watchlist/:id  # Remove from watchlist
GET  /api/watchlist/favorites # Get user's favorites
POST /api/watchlist/favorites/:id # Add to favorites
GET  /api/watchlist/history # Get watch history
```

## 🎨 UI/UX Features

### Netflix-Inspired Design
- **Dark Theme** - Netflix's signature black and red color scheme
- **Smooth Animations** - CSS transitions and hover effects
- **Card-Based Layout** - Movie posters in responsive grids
- **Modal Dialogs** - Login, registration, and movie details
- **Loading States** - Spinners and skeleton screens

### Responsive Breakpoints
- **Mobile:** < 576px
- **Tablet:** 576px - 992px
- **Desktop:** 992px - 1400px
- **Large Desktop:** > 1400px

### Accessibility Features
- **Keyboard Navigation** - Tab through all interactive elements
- **Screen Reader Support** - ARIA labels and semantic HTML
- **High Contrast** - Readable color combinations
- **Focus Indicators** - Clear visual focus states

## 🔧 Configuration

### Environment Variables (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/netflix-clone
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

### Database Configuration
The application uses MongoDB with Mongoose ODM:
- **Development:** Local MongoDB instance
- **Production:** MongoDB Atlas or self-hosted
- **Fallback:** In-memory storage for testing

## 📱 Mobile Optimization

- **Touch-Friendly** - Large tap targets and gesture support
- **Responsive Images** - Optimized poster loading
- **Mobile Navigation** - Hamburger menu and thumb-friendly controls
- **Performance** - Lazy loading and efficient rendering

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt with salt rounds
- **Rate Limiting** - Prevent API abuse
- **Input Validation** - Server-side validation for all inputs
- **CORS Configuration** - Proper cross-origin setup
- **XSS Protection** - Sanitized user inputs

## 🚀 Performance Optimizations

- **Pagination** - Efficient data loading
- **Caching** - Browser and server-side caching
- **Image Optimization** - Lazy loading and responsive images
- **Code Splitting** - Modular JavaScript loading
- **Database Indexing** - Optimized MongoDB queries

## 🧪 Testing

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Movie browsing and search
- [ ] Watchlist and favorites functionality
- [ ] Admin panel access and features
- [ ] Mobile responsiveness
- [ ] Cross-browser compatibility

### Test Data
Use the seeded database for comprehensive testing with realistic data.

## 🔮 Future Enhancements

### Planned Features
- **React.js Frontend** - Modern SPA with advanced state management
- **Real Video Streaming** - Integration with video CDN services
- **Payment Integration** - Stripe/PayPal for subscriptions
- **Social Features** - Friend lists and sharing
- **Offline Support** - PWA with offline viewing
- **Advanced Analytics** - User behavior tracking
- **AI Recommendations** - Machine learning-powered suggestions
- **Multi-language Support** - Internationalization

### Technical Improvements
- **TypeScript** - Type safety for better development
- **GraphQL** - More efficient data fetching
- **Microservices** - Scalable architecture
- **Docker** - Containerization for deployment
- **CI/CD Pipeline** - Automated testing and deployment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Netflix** - UI/UX inspiration
- **MongoDB** - Database technology
- **Express.js** - Web framework
- **Node.js** - Runtime environment
- **Community Contributors** - Open source libraries and tools

## 🆘 Troubleshooting

### Common Issues

**MongoDB Connection Error**
```
Solution: Make sure MongoDB is running on localhost:27017
Or update MONGODB_URI in .env file
```

**Port Already in Use**
```
Solution: Change PORT in .env or kill existing processes:
Windows: netstat -ano | findstr :5000
Linux/Mac: lsof -ti:5000 | xargs kill -9
```

**Missing Dependencies**
```
Solution: Delete node_modules and run npm install
cd backend && rm -rf node_modules && npm install
cd frontend && rm -rf node_modules && npm install
```

**CORS Errors**
```
Solution: Make sure backend is running on port 5000
and frontend is accessing http://localhost:5000/api
```

### Support

For issues and questions:
1. Check the troubleshooting section above
2. Review the GitHub issues page
3. Create a new issue with detailed information

---

**Built with ❤️ for learning and development**

*This is a demonstration project showcasing full-stack web development skills. Not affiliated with Netflix Inc.*