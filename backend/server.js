const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, checkDBHealth } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables from backend/.env
dotenv.config();

// Fail fast if JWT_SECRET is missing
if (!process.env.JWT_SECRET) {
  console.error('Error: JWT_SECRET is not set in backend/.env');
  console.error('Copy backend/.env.example to backend/.env and configure JWT_SECRET.');
  process.exit(1);
}

const app = express();

// Middleware
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  const databaseStatus = await checkDBHealth();
  res.status(200).json({
    success: true,
    service: 'ResolveHub API',
    database: `mysql:${databaseStatus}`,
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Start server after connecting to MySQL
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(
      `ResolveHub API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
  });
};

startServer();
