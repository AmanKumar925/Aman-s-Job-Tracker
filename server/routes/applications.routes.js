import express from 'express';
import db from '../db.js';
import { checkLogin } from '../middleware/auth.js';
import { HttpError } from '../utils/HttpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

// Every route below needs a logged-in user.
router.use(checkLogin);

// Check an application sent by the client.
function checkApplication(data) {
  const company = String(data.company || '').trim();
  const role = String(data.role || '').trim();
  const status = data.status || 'Applied';
  const appliedDate = data.appliedDate || '';
  const notes = String(data.notes || '').trim();

  const allowedStatuses = ['Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

  if (!company || !role) {
    throw new HttpError(400, 'Company and job title are required.');
  }

  if (!allowedStatuses.includes(status)) {
    throw new HttpError(400, 'Please choose a valid application status.');
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(appliedDate)) {
    throw new HttpError(400, 'Please enter a valid application date.');
  }

  return { company, role, status, appliedDate, notes };
}

const SELECT_APPLICATION = `SELECT id, company, role, status,
        DATE_FORMAT(applied_date, '%Y-%m-%d') AS appliedDate,
        notes, created_at AS createdAt
 FROM applications`;

// GET /api/applications
router.get('/', asyncHandler(async (req, res) => {
  const [applications] = await db.execute(
    `${SELECT_APPLICATION}
     WHERE user_id = ?
     ORDER BY applied_date DESC, id DESC`,
    [req.user.id]
  );

  res.json({ success: true, applications });
}));

// GET /api/applications/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const [applications] = await db.execute(
    `${SELECT_APPLICATION}
     WHERE id = ? AND user_id = ?`,
    [req.params.id, req.user.id]
  );

  if (applications.length === 0) {
    throw new HttpError(404, 'Application not found.');
  }

  res.json({ success: true, application: applications[0] });
}));

// POST /api/applications
router.post('/', asyncHandler(async (req, res) => {
  const application = checkApplication(req.body);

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
}));

// PUT /api/applications/:id
router.put('/:id', asyncHandler(async (req, res) => {
  const application = checkApplication(req.body);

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
    throw new HttpError(404, 'Application not found.');
  }

  res.json({
    success: true,
    application: { id: Number(req.params.id), ...application }
  });
}));

// DELETE /api/applications/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const [result] = await db.execute(
    'DELETE FROM applications WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id]
  );

  if (result.affectedRows === 0) {
    throw new HttpError(404, 'Application not found.');
  }

  res.json({ success: true, message: 'Application deleted.' });
}));

export default router;
