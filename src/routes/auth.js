const express = require('express');
const jwt = require('jsonwebtoken');
const { hash, compare } = require('../utils/hash');
const User = require('../models/User');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, phone, password, upiPin } = req.body;
    if (!name || !phone || !password || !upiPin) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ error: 'Phone must be 10 digits' });
    }
    if (!/^\d{4,6}$/.test(upiPin)) {
      return res.status(400).json({ error: 'UPI PIN must be 4-6 digits' });
    }
    const exists = await User.findOne({ phone });
    if (exists) return res.status(409).json({ error: 'Phone already registered' });
    const passwordHash = await hash(password);
    const upiPinHash = await hash(upiPin);
    const user = await User.create({ name, phone, passwordHash, upiPinHash, balance: 2000 });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, phone: user.phone, balance: user.balance }});
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, phone: user.phone, balance: user.balance }});
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
