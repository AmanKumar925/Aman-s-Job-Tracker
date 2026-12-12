import express from 'express';
import db from '../db.js';
import { checkLogin } from '../middleware/auth.js';

const router = express.Router();

// Every route below needs a logged-in user.
router.use(checkLogin);

// GET APPLICATIONS 
router.get('/', async (req, res) => {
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
router.get('/:id', async (req, res) => {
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
router.post('/', async (req, res) => {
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
router.put('/:id', async (req, res) => {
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
router.delete('/:id', async (req, res) => {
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

export default router;
