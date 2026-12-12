// Creates (or resets) the demo account used in the README.
// Run:  npm run seed:demo      (uses the database in server/.env)
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db from '../db.js';

const DEMO = {
  name: 'Demo User',
  email: 'demo@example.com',
  password: 'Demo@12345'
};

const SAMPLE_APPLICATIONS = [
  ['Acme Corp', 'Frontend Developer', 'Applied', '2025-01-08', 'Applied through the careers page.'],
  ['Globex', 'Full Stack Engineer', 'Interview', '2025-01-15', 'Technical round on Friday.'],
  ['Initech', 'Junior Web Developer', 'Offer', '2025-01-20', 'Offer received, reply by end of month.'],
  ['Umbrella Ltd', 'React Developer', 'Rejected', '2025-01-25', ''],
  ['Hooli', 'Backend Developer', 'Withdrawn', '2025-02-02', 'Role moved to another city.']
];

const passwordHash = await bcrypt.hash(DEMO.password, 10);

const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [DEMO.email]);
let userId;

if (existing.length > 0) {
  userId = existing[0].id;
  await db.execute('UPDATE users SET name = ?, password_hash = ? WHERE id = ?', [DEMO.name, passwordHash, userId]);
  await db.execute('DELETE FROM applications WHERE user_id = ?', [userId]);
} else {
  const [result] = await db.execute(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [DEMO.name, DEMO.email, passwordHash]
  );
  userId = result.insertId;
}

for (const [company, role, status, date, notes] of SAMPLE_APPLICATIONS) {
  await db.execute(
    `INSERT INTO applications (user_id, company, role, status, applied_date, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, company, role, status, date, notes]
  );
}

console.log(`Demo account ready: ${DEMO.email} / ${DEMO.password}`);
await db.end();
