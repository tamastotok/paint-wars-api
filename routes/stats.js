const express = require('express');

const User = require('../models/User');
const Match = require('../models/Match');
const { LEADERBOARD_SIZE, RECENT_MATCHES } = require('../config');

const router = express.Router();

// Rounds to one decimal place
function round1(number) {
  return Math.round(number * 10) / 10;
}

// Turns the stored counters into the numbers the client shows
function summarize(user) {
  const s = user.stats;
  const played = s.gamesPlayed;
  return {
    username: user.username,
    gamesPlayed: played,
    wins: s.wins,
    losses: s.losses,
    draws: s.draws,
    winRate: played > 0 ? Math.round((s.wins / played) * 100) : 0, // percent of matches won
    averagePercent: played > 0 ? round1(s.percentSum / played) : 0, // average painted area
  };
}

// GET /api/stats/:username
// Public: anybody can look at the stats of a player
router.get('/stats/:username', async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).collation({
    locale: 'hu',
    strength: 2,
  });
  if (!user) {
    return res.status(404).json({ error: 'Nincs ilyen játékos.' });
  }

  // the latest matches of the player, newest first
  const matches = await Match.find({ 'players.userId': user._id })
    .sort({ playedAt: -1 })
    .limit(RECENT_MATCHES);

  const recentMatches = matches.map((match) => {
    const me = match.players.find((p) => p.userId && p.userId.equals(user._id));
    const opponent = match.players.find((p) => p !== me);
    return {
      playedAt: match.playedAt,
      result: me.result,
      myPercent: me.percent,
      opponentName: opponent.name,
      opponentGuest: opponent.userId === null,
      opponentPercent: opponent.percent,
      reason: match.reason,
    };
  });

  res.json({ ...summarize(user), recentMatches: recentMatches });
});

// GET /api/leaderboard
// Public: the players with the most wins (fewer games played wins a tie)
router.get('/leaderboard', async (req, res) => {
  const users = await User.find({ 'stats.gamesPlayed': { $gt: 0 } })
    .sort({ 'stats.wins': -1, 'stats.gamesPlayed': 1, username: 1 })
    .limit(LEADERBOARD_SIZE);

  const leaderboard = users.map((user, index) => ({
    rank: index + 1,
    ...summarize(user),
  }));
  res.json(leaderboard);
});

module.exports = router;
