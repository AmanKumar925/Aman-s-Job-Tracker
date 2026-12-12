import app from './app.js';

// Fail at startup, not on the first login, if the signing secret is missing.
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy server/.env.example to server/.env and set it.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('Aman's JobTracker API is running on port ' + PORT);
});
