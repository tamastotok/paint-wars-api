const mongoose = require('mongoose');

// One player of a saved match
const matchPlayerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    }, // null = guest
    name: { type: String, required: true },
    percent: { type: Number, required: true },
    result: { type: String, enum: ['win', 'loss', 'draw'], required: true },
  },
  { _id: false }, // the players inside a match do not need their own id
);

// What a saved match looks like in the database
const matchSchema = new mongoose.Schema({
  players: [matchPlayerSchema],
  reason: { type: String, enum: ['time', 'disconnect'], required: true },
  playedAt: { type: Date, default: Date.now },
});

// The stats ask for "the latest matches of this player", this index makes it fast
matchSchema.index({ 'players.userId': 1, playedAt: -1 });

const Match = mongoose.model('Match', matchSchema);

module.exports = Match;
