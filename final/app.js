require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');

const requestLogger = require('./middleware/requestLogger');
const cartLocals = require('./middleware/cartLocals');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!SESSION_SECRET) {
  console.error('Failed to start server: SESSION_SECRET is not set in .env');
  process.exit(1);
}

// Custom request logger (registered first to capture every request)
app.use(requestLogger);

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parsing & static files
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Session and flash setup
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000 // 1 hour
    }
  })
);
app.use(flash());

// Custom middleware exposing cartCount and flash messages to every view
app.use(cartLocals);

// Routes
app.use('/', productRoutes);
app.use('/cart', cartRoutes);

// Catch-all 404 handler
app.use((req, res) => {
  res.status(404).render('404', {
    heading: 'Page not found',
    message: 'The page you are looking for does not exist or may have been moved.'
  });
});

// Global error handler (4 parameters, registered last)
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).render('500');
});

async function startServer() {
  if (!MONGO_URI) {
    console.error('Failed to connect to MongoDB: MONGO_URI is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
