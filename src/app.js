const express = require('express');
const morgan  = require('morgan');

const authRoutes    = require('./routes/auth.routes');
const enquiryRoutes = require('./routes/enquiry.routes');
const errorHandler  = require('./middlewares/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api/auth', authRoutes);
app.use('/api/enquiries', enquiryRoutes);

// Health check endpoint (for Render etc.)
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy' });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
