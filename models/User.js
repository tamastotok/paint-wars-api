const mongoose = require('mongoose');

// User document in the database
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  stats: {
    gamesPlayed: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    draws: { type: Number, default: 0 },
    percentSum: { type: Number, default: 0 }, // average painted area
  },
});

// Two users can not have the same name (case insensitive)
userSchema.index(
  { username: 1 },
  { unique: true, collation: { locale: 'hu', strength: 2 } },
);

const User = mongoose.model('User', userSchema);

module.exports = User;
