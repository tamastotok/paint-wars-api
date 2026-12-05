const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const { PORT, MONGO_URL, CLIENT_URL } = require('./config');
const authRoutes = require('./routes/auth');
const matchRoutes = require('./routes/matches');
const statsRoutes = require('./routes/stats');

// Server setup
const app = express();
app.use(cors({ origin: CLIENT_URL === '*' ? '*' : CLIENT_URL.split(',') }));
app.use(express.json()); // reads JSON request bodies into req.body

app.get('/', (req, res) => {
  res.send('Festő párbaj felhasználó-szolgáltatás fut!');
});

// Routes
app.use('/api', authRoutes); // register, login, me
app.use('/api', matchRoutes); // saving match results (game server only)
app.use('/api', statsRoutes); // stats, leaderboard

// Any error thrown inside a route ends up here
app.use((err, req, res, next) => {
  // errors with a 4xx status are the client's fault (e.g. broken JSON in the request)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Hibás kérés.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Szerverhiba történt.' });
});

// Connect to the database
mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log('Connected to MongoDB:', MONGO_URL);
    app.listen(PORT, () => {
      console.log('User service is running at: http://localhost:' + PORT);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
