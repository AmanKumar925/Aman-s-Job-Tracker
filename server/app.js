import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import db from './db.js';
import authRoutes from './routes/auth.routes.js';
import applicationRoutes from './routes/applications.routes.js';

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
app.get('/api/health', async (req, res) => {
  try {
    await db.execute('SELECT 1');
    res.json({ success: true, message: 'API and MySQL are connected.' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Could not connect to MySQL.' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

export default app;
