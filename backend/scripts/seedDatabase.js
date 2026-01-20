const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');
const Movie = require('../models/Movie');

// Load environment variables
dotenv.config();

// Sample movie data
const sampleMovies = [
  {
    title: "The Dark Knight",
    originalTitle: "The Dark Knight",
    description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    shortDescription: "Batman faces the Joker in this epic superhero thriller.",
    poster: {
      url: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
      alt: "The Dark Knight Poster"
    },
    backdrop: {
      url: "https://image.tmdb.org/t/p/w1280/hqkIcbrOHL86UncnHIsHVcVmzue.jpg",
      alt: "The Dark Knight Backdrop"
    },
    trailer: {
      url: "https://www.youtube.com/watch?v=EXeTwQWrcwY",
      duration: 150
    },
    video: {
      url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4",
      quality: "1080p",
      duration: 152
    },
    genres: ["Action", "Crime", "Drama"],
    director: "Christopher Nolan",
    cast: [
      { name: "Christian Bale", character: "Bruce Wayne / Batman", order: 1 },
      { name: "Heath Ledger", character: "The Joker", order: 2 },
      { name: "Aaron Eckhart", character: "Harvey Dent / Two-Face", order: 3 }
    ],
    writers: ["Jonathan Nolan", "Christopher Nolan"],
    producers: ["Emma Thomas", "Christopher Nolan"],
    releaseDate: new Date("2008-07-18"),
    runtime: 152,
    rating: {
      imdb: { score: 9.0, votes: 2800000 },
      tomatoes: { score: 94, consensus: "Dark, complex, and unforgettable" },
      metacritic: { score: 84 }
    },
    maturityRating: "PG-13",
    language: "English",
    country: "United States",
    budget: { amount: 185000000, currency: "USD" },
    boxOffice: { amount: 1005000000, currency: "USD" },
    studio: "Warner Bros. Pictures",
    featured: true,
    trending: true,
    newRelease: false,
    status: "active",
    viewCount: 15420000,
    likes: 2800000,
    dislikes: 45000,
    averageRating: 4.8,
    totalRatings: 3200000,
    type: "movie",
    subscription: { required: "free" },
    tags: ["superhero", "batman", "joker", "gotham", "crime-fighting"]
  },
  {
    title: "Inception",
    originalTitle: "Inception",
    description: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    shortDescription: "A mind-bending thriller about dreams within dreams.",
    poster: {
      url: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
      alt: "Inception Poster"
    },
    backdrop: {
      url: "https://image.tmdb.org/t/p/w1280/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
      alt: "Inception Backdrop"
    },
    trailer: {
      url: "https://www.youtube.com/watch?v=YoHD9XEInc0",
      duration: 148
    },
    video: {
      url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4",
      quality: "1080p",
      duration: 148
    },
    genres: ["Action", "Science Fiction", "Thriller"],
    director: "Christopher Nolan",
    cast: [
      { name: "Leonardo DiCaprio", character: "Dom Cobb", order: 1 },
      { name: "Marion Cotillard", character: "Mal", order: 2 },
      { name: "Tom Hardy", character: "Eames", order: 3 }
    ],
    writers: ["Christopher Nolan"],
    producers: ["Emma Thomas", "Christopher Nolan"],
    releaseDate: new Date("2010-07-16"),
    runtime: 148,
    rating: {
      imdb: { score: 8.8, votes: 2400000 },
      tomatoes: { score: 87, consensus: "Smart, innovative, and thrilling" },
      metacritic: { score: 74 }
    },
    maturityRating: "PG-13",
    language: "English",
    country: "United States",
    budget: { amount: 160000000, currency: "USD" },
    boxOffice: { amount: 836000000, currency: "USD" },
    studio: "Warner Bros. Pictures",
    featured: true,
    trending: false,
    newRelease: false,
    status: "active",
    viewCount: 12300000,
    likes: 2100000,
    dislikes: 32000,
    averageRating: 4.7,
    totalRatings: 2800000,
    type: "movie",
    subscription: { required: "basic" },
    tags: ["dreams", "mind-bending", "heist", "psychological", "thriller"]
  },
  {
    title: "Stranger Things",
    originalTitle: "Stranger Things",
    description: "When a young boy disappears, his mother, a police chief and his friends must confront terrifying supernatural forces in order to get him back.",
    shortDescription: "Supernatural mysteries in 1980s Indiana.",
    poster: {
      url: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
      alt: "Stranger Things Poster"
    },
    backdrop: {
      url: "https://image.tmdb.org/t/p/w1280/56v2KjBlU4XaOv9rVYEQypROD7P.jpg",
      alt: "Stranger Things Backdrop"
    },
    trailer: {
      url: "https://www.youtube.com/watch?v=b9EkMc79ZSU",
      duration: 50
    },
    video: {
      url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_5mb.mp4",
      quality: "1080p",
      duration: 3000
    },
    genres: ["Drama", "Fantasy", "Horror", "Science Fiction"],
    director: "The Duffer Brothers",
    cast: [
      { name: "Millie Bobby Brown", character: "Eleven", order: 1 },
      { name: "Finn Wolfhard", character: "Mike Wheeler", order: 2 },
      { name: "David Harbour", character: "Jim Hopper", order: 3 }
    ],
    writers: ["Matt Duffer", "Ross Duffer"],
    producers: ["Matt Duffer", "Ross Duffer"],
    releaseDate: new Date("2016-07-15"),
    runtime: 50,
    rating: {
      imdb: { score: 8.7, votes: 1200000 },
      tomatoes: { score: 93, consensus: "Nostalgic and thrilling" },
      metacritic: { score: 76 }
    },
    maturityRating: "TV-14",
    language: "English",
    country: "United States",
    studio: "Netflix",
    featured: true,
    trending: true,
    newRelease: false,
    status: "active",
    viewCount: 45600000,
    likes: 5200000,
    dislikes: 78000,
    averageRating: 4.9,
    totalRatings: 8700000,
    type: "series",
    isOriginal: true,
    subscription: { required: "standard" },
    tags: ["80s", "supernatural", "kids", "mystery", "nostalgia"],
    seasons: [
      {
        seasonNumber: 1,
        title: "Season 1",
        description: "The disappearance of Will Byers",
        episodes: [
          {
            episodeNumber: 1,
            title: "Chapter One: The Vanishing of Will Byers",
            description: "On his way home from a friend's house, young Will sees something terrifying.",
            duration: 47,
            airDate: new Date("2016-07-15")
          }
        ]
      }
    ]
  },
  {
    title: "The Avengers",
    originalTitle: "The Avengers",
    description: "Earth's mightiest heroes must come together and learn to fight as a team if they are going to stop the mischievous Loki and his alien army from enslaving humanity.",
    shortDescription: "Earth's mightiest heroes unite to save the world.",
    poster: {
      url: "https://image.tmdb.org/t/p/w500/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg",
      alt: "The Avengers Poster"
    },
    backdrop: {
      url: "https://image.tmdb.org/t/p/w1280/9BBTo63ANSmhC4e6r62OJFuK2GL.jpg",
      alt: "The Avengers Backdrop"
    },
    trailer: {
      url: "https://www.youtube.com/watch?v=eOrNdBpGMv8",
      duration: 143
    },
    video: {
      url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_3mb.mp4",
      quality: "1080p",
      duration: 143
    },
    genres: ["Action", "Adventure", "Science Fiction"],
    director: "Joss Whedon",
    cast: [
      { name: "Robert Downey Jr.", character: "Tony Stark / Iron Man", order: 1 },
      { name: "Chris Evans", character: "Steve Rogers / Captain America", order: 2 },
      { name: "Mark Ruffalo", character: "Bruce Banner / The Hulk", order: 3 },
      { name: "Chris Hemsworth", character: "Thor", order: 4 }
    ],
    writers: ["Joss Whedon"],
    producers: ["Kevin Feige"],
    releaseDate: new Date("2012-05-04"),
    runtime: 143,
    rating: {
      imdb: { score: 8.0, votes: 1400000 },
      tomatoes: { score: 91, consensus: "A superhero team-up that works" },
      metacritic: { score: 69 }
    },
    maturityRating: "PG-13",
    language: "English",
    country: "United States",
    budget: { amount: 220000000, currency: "USD" },
    boxOffice: { amount: 1518000000, currency: "USD" },
    studio: "Marvel Studios",
    featured: false,
    trending: false,
    newRelease: false,
    status: "active",
    viewCount: 8900000,
    likes: 1800000,
    dislikes: 35000,
    averageRating: 4.5,
    totalRatings: 2100000,
    type: "movie",
    subscription: { required: "basic" },
    tags: ["marvel", "superhero", "team-up", "action", "adventure"]
  },
  {
    title: "Breaking Bad",
    originalTitle: "Breaking Bad",
    description: "A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine in order to secure his family's future.",
    shortDescription: "A teacher's descent into the criminal underworld.",
    poster: {
      url: "https://image.tmdb.org/t/p/w500/3xnWaLQjelJDDF7LT1WBo6f4BRe.jpg",
      alt: "Breaking Bad Poster"
    },
    backdrop: {
      url: "https://image.tmdb.org/t/p/w1280/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
      alt: "Breaking Bad Backdrop"
    },
    trailer: {
      url: "https://www.youtube.com/watch?v=HhesaQXLuRY",
      duration: 45
    },
    video: {
      url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_7mb.mp4",
      quality: "1080p",
      duration: 2700
    },
    genres: ["Crime", "Drama", "Thriller"],
    director: "Vince Gilligan",
    cast: [
      { name: "Bryan Cranston", character: "Walter White", order: 1 },
      { name: "Aaron Paul", character: "Jesse Pinkman", order: 2 },
      { name: "Anna Gunn", character: "Skyler White", order: 3 }
    ],
    writers: ["Vince Gilligan"],
    producers: ["Vince Gilligan", "Mark Johnson"],
    releaseDate: new Date("2008-01-20"),
    runtime: 45,
    rating: {
      imdb: { score: 9.5, votes: 1900000 },
      tomatoes: { score: 96, consensus: "Masterful storytelling and performances" },
      metacritic: { score: 99 }
    },
    maturityRating: "TV-MA",
    language: "English",
    country: "United States",
    studio: "AMC",
    featured: true,
    trending: false,
    newRelease: false,
    status: "active",
    viewCount: 32100000,
    likes: 4200000,
    dislikes: 48000,
    averageRating: 4.9,
    totalRatings: 6800000,
    type: "series",
    subscription: { required: "premium" },
    tags: ["drugs", "crime", "drama", "transformation", "family"]
  },
  {
    title: "Black Mirror",
    originalTitle: "Black Mirror",
    description: "An anthology series exploring a twisted, high-tech multiverse where humanity's greatest innovations and darkest instincts collide.",
    shortDescription: "Dark tales of technology and human nature.",
    poster: {
      url: "https://image.tmdb.org/t/p/w500/5UaYsGZOFhjFDwQh6GuLjjA5WlL.jpg",
      alt: "Black Mirror Poster"
    },
    backdrop: {
      url: "https://image.tmdb.org/t/p/w1280/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg",
      alt: "Black Mirror Backdrop"
    },
    trailer: {
      url: "https://www.youtube.com/watch?v=jROLrhQkK78",
      duration: 60
    },
    video: {
      url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_4mb.mp4",
      quality: "1080p",
      duration: 3600
    },
    genres: ["Drama", "Science Fiction", "Thriller"],
    director: "Charlie Brooker",
    cast: [
      { name: "Various", character: "Various Characters", order: 1 }
    ],
    writers: ["Charlie Brooker"],
    producers: ["Charlie Brooker", "Annabel Jones"],
    releaseDate: new Date("2011-12-04"),
    runtime: 60,
    rating: {
      imdb: { score: 8.8, votes: 600000 },
      tomatoes: { score: 83, consensus: "Thought-provoking and disturbing" },
      metacritic: { score: 78 }
    },
    maturityRating: "TV-MA",
    language: "English",
    country: "United Kingdom",
    studio: "Netflix",
    featured: false,
    trending: true,
    newRelease: false,
    status: "active",
    viewCount: 18700000,
    likes: 2800000,
    dislikes: 125000,
    averageRating: 4.6,
    totalRatings: 4200000,
    type: "series",
    isOriginal: true,
    subscription: { required: "standard" },
    tags: ["technology", "dystopian", "anthology", "psychological", "future"]
  }
];

// Sample admin user
const adminUser = {
  name: "Netflix Admin",
  email: "admin@netflix.com",
  password: "admin123456",
  role: "admin",
  isVerified: true,
  subscription: {
    plan: "premium",
    isActive: true
  }
};

// Sample regular users
const sampleUsers = [
  {
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
    role: "user",
    isVerified: true,
    subscription: {
      plan: "standard",
      isActive: true
    },
    profile: {
      country: "US",
      language: "en",
      preferences: {
        genres: ["Action", "Thriller", "Science Fiction"],
        maturityRating: "R"
      }
    }
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    password: "password123",
    role: "user",
    isVerified: true,
    subscription: {
      plan: "basic",
      isActive: true
    },
    profile: {
      country: "US",
      language: "en",
      preferences: {
        genres: ["Drama", "Romance", "Comedy"],
        maturityRating: "PG-13"
      }
    }
  },
  {
    name: "Mike Johnson",
    email: "mike@example.com",
    password: "password123",
    role: "user",
    isVerified: true,
    subscription: {
      plan: "free",
      isActive: true
    },
    profile: {
      country: "US",
      language: "en",
      preferences: {
        genres: ["Comedy", "Family", "Animation"],
        maturityRating: "PG"
      }
    }
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/netflix-clone', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Movie.deleteMany({});

    // Create admin user
    console.log('Creating admin user...');
    const hashedPassword = await bcrypt.hash(adminUser.password, 12);
    const admin = new User({
      ...adminUser,
      password: hashedPassword
    });
    await admin.save();
    console.log(`✅ Admin user created: ${admin.email}`);

    // Create sample users
    console.log('Creating sample users...');
    const users = [];
    for (const userData of sampleUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      users.push(user);
      console.log(`✅ User created: ${user.email}`);
    }

    // Create sample movies
    console.log('Creating sample movies...');
    const movies = [];
    for (const movieData of sampleMovies) {
      const movie = new Movie({
        ...movieData,
        metadata: {
          addedBy: admin._id,
          version: 1
        }
      });
      await movie.save();
      movies.push(movie);
      console.log(`✅ Movie created: ${movie.title}`);
    }

    // Add some sample interactions
    console.log('Adding sample user interactions...');

    // Add movies to user favorites and watchlists
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const randomMovies = movies.sort(() => 0.5 - Math.random()).slice(0, 3);

      // Add to favorites
      for (const movie of randomMovies.slice(0, 2)) {
        await user.addToFavorites(movie._id);
      }

      // Add to watchlist
      for (const movie of randomMovies.slice(1, 3)) {
        await user.addToWatchlist(movie._id);
      }

      // Add to watch history
      for (const movie of randomMovies) {
        const watchTime = Math.floor(Math.random() * movie.runtime * 60); // Random watch time in seconds
        const completed = Math.random() > 0.5;
        await user.addToWatchHistory(movie._id, watchTime, completed);
      }

      console.log(`✅ Added interactions for user: ${user.email}`);
    }

    // Add sample reviews
    console.log('Adding sample reviews...');
    for (let i = 0; i < movies.length; i++) {
      const movie = movies[i];
      const reviewCount = Math.floor(Math.random() * 5) + 1;

      for (let j = 0; j < reviewCount && j < users.length; j++) {
        const user = users[j];
        const rating = Math.floor(Math.random() * 5) + 1;
        const comments = [
          "Great movie! Highly recommended.",
          "Amazing storyline and excellent acting.",
          "Not bad, but could be better.",
          "Fantastic cinematography and direction.",
          "One of the best movies I've ever watched!",
          "Good entertainment value.",
          "Interesting plot with great characters."
        ];
        const comment = comments[Math.floor(Math.random() * comments.length)];

        await movie.addReview(user._id, rating, comment);
      }

      console.log(`✅ Added reviews for movie: ${movie.title}`);
    }

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Admin users: 1`);
    console.log(`- Regular users: ${sampleUsers.length}`);
    console.log(`- Movies: ${sampleMovies.length}`);
    console.log(`- Sample interactions added for all users`);
    console.log(`- Sample reviews added for all movies`);

    console.log('\n🔐 Login Credentials:');
    console.log('Admin: admin@netflix.com / admin123456');
    console.log('User 1: john@example.com / password123');
    console.log('User 2: jane@example.com / password123');
    console.log('User 3: mike@example.com / password123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

// Run the seeding script
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleMovies, sampleUsers, adminUser };
