require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files (CSS, images)
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', productRoutes);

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
