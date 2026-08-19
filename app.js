const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const errorHandler = require('./middleware/error.middleware');
require('./config/dotenv');
const connectDB = require('./config/db');
connectDB().catch(err => console.error('DB connection error:', err.message));

const app = express();

// Middleware
const allowedOrigins = [
  'http://localhost:3000',
  'https://pos-theta-livid.vercel.app',
  'https://posb-sage.vercel.app',
  'https://pos-coral-seven-16.vercel.app',
];
if (process.env.VERCEL_URL) allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
if (process.env.FRONTEND_URL) allowedOrigins.push(process.env.FRONTEND_URL);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/categories', require('./routes/category.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/reports', require('./routes/report.routes'));

// Health
app.get('/api/health', (_, res) => res.json({ status: 'SmartPOS Pro API ✅', time: new Date() }));

// API base info
app.get('/api', (_, res) => res.json({
  status: 'SmartPOS Pro API ✅',
  health: '/api/health',
  endpoints: {
    auth: '/api/auth',
    users: '/api/users',
    products: '/api/products',
    categories: '/api/categories',
    orders: '/api/orders',
    reports: '/api/reports'
  }
}));

// optional root landing page for deploys (avoid 404 noise)
app.get('/', (req, res) => {
  return res.send('SmartPOS Pro backend - run `/api/health` for status');
});

// serve a blank favicon to prevent 404s
app.get('/favicon.ico', (req, res) => res.sendStatus(204));

// 404
app.use('*', (req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` }));

// Error handler
app.use(errorHandler);

module.exports = app;
