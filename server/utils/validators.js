import { HttpError } from './HttpError.js';

// Maximum lengths. These match the database columns (see database/schema.sql)
// and the maxLength attributes on the client forms.
export const LIMITS = {
  name: 100,
  email: 255,
  company: 150,
  role: 150,
  notes: 5000,
  passwordMin: 8,
  passwordMaxBytes: 72 // bcrypt silently ignores anything after 72 bytes
};

export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

const EARLIEST_YEAR = 1970;

// Read a text field. Rejects objects, arrays and numbers instead of
// turning them into "[object Object]".
export function readText(value, label, { required = false, min = 0, max } = {}) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') {
    throw new HttpError(400, `${label} must be text.`);
  }

  const text = value.trim();

  if (required && text.length === 0) {
    throw new HttpError(400, `${label} is required.`);
  }
  if (text.length < min) {
    throw new HttpError(400, `${label} must be at least ${min} characters.`);
  }
  if (max !== undefined && text.length > max) {
    throw new HttpError(400, `${label} must be ${max} characters or fewer.`);
  }
  return text;
}

export function readEmail(value) {
  const email = readText(value, 'Email', { required: true, max: LIMITS.email }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Please enter a valid email.');
  }
  return email;
}

export function readPassword(value) {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Password must be text.');
  }
  if (value.length < LIMITS.passwordMin) {
    throw new HttpError(400, `Password must be at least ${LIMITS.passwordMin} characters.`);
  }
  if (Buffer.byteLength(value, 'utf8') > LIMITS.passwordMaxBytes) {
    throw new HttpError(400, `Password is too long (maximum ${LIMITS.passwordMaxBytes} bytes).`);
  }
  return value;
}

// "2024-02-30" looks right but is not a real day. Build the date and check
// that it comes back unchanged. Also refuses dates in the future.
export function readDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, 'Please enter a valid application date (YYYY-MM-DD).');
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDay =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!isRealDay || year < EARLIEST_YEAR) {
    throw new HttpError(400, 'Please enter a valid application date.');
  }

  // Allow one day of slack so users ahead of UTC (e.g. India) can pick "today".
  const latestAllowed = Date.now() + 24 * 60 * 60 * 1000;
  if (date.getTime() > latestAllowed) {
    throw new HttpError(400, 'Application date cannot be in the future.');
  }

  return value;
}

export function readStatus(value) {
  const status = value === undefined || value === '' ? 'Applied' : value;
  if (!STATUSES.includes(status)) {
    throw new HttpError(400, 'Please choose a valid application status.');
  }
  return status;
}

// Route ids must be positive whole numbers.
export function readId(value) {
  if (!/^\d{1,15}$/.test(String(value)) || Number(value) < 1) {
    throw new HttpError(400, 'Invalid application id.');
  }
  return Number(value);
}

export function readApplication(body) {
  return {
    company: readText(body.company, 'Company', { required: true, max: LIMITS.company }),
    role: readText(body.role, 'Job title', { required: true, max: LIMITS.role }),
    status: readStatus(body.status),
    appliedDate: readDate(body.appliedDate),
    notes: readText(body.notes, 'Notes', { max: LIMITS.notes })
  };
}
