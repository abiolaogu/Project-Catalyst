const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const corsOptions = {
  origin: [
    /https?:\/\/(.*\.)?brivas\.io$/,
    'https://bulk-sms-template-1.vercel.app',
    'https://sms.gilah.io'
  ],
  optionsSuccessStatus: 200,
};

// Middleware
app.use(helmet()); // Security headers
app.use(cors(corsOptions)); // Enable CORS
app.use(express.json()); // Parse JSON bodies
app.use(morgan('combined')); // Logging

// Import Routes
const apiRoutes = require('./routes/api.js');
app.use(`${process.env.ROUTE_PREFIX}/api`, apiRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.APP_ENV === 'development' ? err.message : {}
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

module.exports = app;