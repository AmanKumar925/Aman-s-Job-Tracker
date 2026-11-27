import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './db.js';

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));
app.use(express.json());

// Limit 
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100
}));

// Create login
function createToken(userId) {
  return jwt.sign(
    { userId: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Check an email address.
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function checkLogin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: 'Please log in first.' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Please log in first.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const [users] = await db.execute(
      'SELECT id, name, email FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'User account not found.' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Your login has expired. Please log in again.'
    });
  }
}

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

//  REGISTER 
app.post('/api/auth/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (name.length < 2) {
      return res.status(400).json({ message: 'Please enter your name.' });
    }

    if (!validEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    const [oldUsers] = await db.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (oldUsers.length > 0) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );

    const user = {
      id: result.insertId,
      name: name,
      email: email
    };

    const token = createToken(user.id);

    res.status(201).json({
      success: true,
      token: token,
      user: user
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// LOGIN 
app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Enter your email and password.' });
    }

    const [users] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    const user = users[0];
    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    const token = createToken(user.id);

    res.json({
      success: true,
      token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

//  CURRENT USER
app.get('/api/auth/me', checkLogin, (req, res) => {
  res.json({ success: true, user: req.user });
}); 

// GET APPLICATIONS 
app.get('/api/applications', checkLogin, async (req, res) => {
  try {
    const [applications] = await db.execute(
      `SELECT id, company, role, status,
              DATE_FORMAT(applied_date, '%Y-%m-%d') AS appliedDate,
              notes, created_at AS createdAt
       FROM applications
       WHERE user_id = ?
       ORDER BY applied_date DESC, id DESC`,
      [req.user.id]
    );

    res.json({ success: true, applications: applications });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Could not load applications.' });
  }
});

// GET ONE APPLICATION
app.get('/api/applications/:id', checkLogin, async (req, res) => {
  try {
    const [applications] = await db.execute(
      `SELECT id, company, role, status,
              DATE_FORMAT(applied_date, '%Y-%m-%d') AS appliedDate,
              notes
       FROM applications
       WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (applications.length === 0) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.json({ success: true, application: applications[0] });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Could not load this application.' });
  }
});

// Check and saving an application.
function checkApplication(data) {
  const company = String(data.company || '').trim();
  const role = String(data.role || '').trim();
  const status = data.status || 'Applied';
  const appliedDate = data.appliedDate || '';
  const notes = String(data.notes || '').trim();

  const allowedStatuses = ['Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

  if (!company || !role) {
    return { error: 'Company and job title are required.' };
  }

  if (!allowedStatuses.includes(status)) {
    return { error: 'Please choose a valid application status.' };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(appliedDate)) {
    return { error: 'Please enter a valid application date.' };
  }

  return {
    application: {
      company: company,
      role: role,
      status: status,
      appliedDate: appliedDate,
      notes: notes
    }
  };
}

// ADD APPLICATION 
app.post('/api/applications', checkLogin, async (req, res) => {
  try {
    const checked = checkApplication(req.body);

    if (checked.error) {
      return res.status(400).json({ message: checked.error });
    }

    const application = checked.application;

    const [result] = await db.execute(
      `INSERT INTO applications
       (user_id, company, role, status, applied_date, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        application.company,
        application.role,
        application.status,
        application.appliedDate,
        application.notes
      ]
    );

    res.status(201).json({
      success: true,
      application: { id: result.insertId, ...application }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Could not add the application.' });
  }
});

// UPDATE APPLICATION
app.put('/api/applications/:id', checkLogin, async (req, res) => {
  try {
    const checked = checkApplication(req.body);

    if (checked.error) {
      return res.status(400).json({ message: checked.error });
    }

    const application = checked.application;

    const [result] = await db.execute(
      `UPDATE applications
       SET company = ?, role = ?, status = ?, applied_date = ?, notes = ?
       WHERE id = ? AND user_id = ?`,
      [
        application.company,
        application.role,
        application.status,
        application.appliedDate,
        application.notes,
        req.params.id,
        req.user.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.json({
      success: true,
      application: { id: Number(req.params.id), ...application }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Could not update the application.' });
  }
});

// DELETE APPLICATION
app.delete('/api/applications/:id', checkLogin, async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM applications WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.json({ success: true, message: 'Application deleted.' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Could not delete the application.' });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('Job Tracker backend is running on port ' + PORT);
});
