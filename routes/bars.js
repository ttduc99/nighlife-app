const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const barsFile = path.join(__dirname, '../data/bars.json');

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.SESSION_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function readBars() {
  return JSON.parse(fs.readFileSync(barsFile, 'utf-8'));
}

function saveBars(data) {
  fs.writeFileSync(barsFile, JSON.stringify(data, null, 2));
}

// Get all bars
router.get('/', (req, res) => {
  const bars = readBars();
  res.json(bars);
});

// Attend a bar
router.post('/:id/attend', authMiddleware, (req, res) => {
  const bars = readBars();
  const bar = bars.find((b) => b.id == req.params.id);
  if (!bar) return res.status(404).json({ error: 'Bar not found' });

  if (!bar.attendees.includes(req.user.id)) {
    bar.attendees.push(req.user.id);
    saveBars(bars);
  }
  res.json(bar);
});

// Leave a bar
router.post('/:id/leave', authMiddleware, (req, res) => {
  const bars = readBars();
  const bar = bars.find((b) => b.id == req.params.id);
  if (!bar) return res.status(404).json({ error: 'Bar not found' });

  bar.attendees = bar.attendees.filter((uid) => uid !== req.user.id);
  saveBars(bars);

  res.json(bar);
});

module.exports = router;
