import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import db from './db.js';
import authRoutes from './routes/auth.routes.js';
import applicationRoutes from './routes/applications.routes.js';
import { asyncHandler } from './utils/asyncHandler.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));
app.use(express.json());

// Limit login / register attempts.
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100
}));

// check that the backend and MySQL are connected.
app.get('/api/health', asyncHandler(async (req, res) => {
  await db.execute('SELECT 1');
  res.json({ success: true, message: 'API and MySQL are connected.' });
}));

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

// Must stay last: JSON 404 for unknown routes, then the central error handler.
app.use(notFound);
app.use(errorHandler);

export default app;
