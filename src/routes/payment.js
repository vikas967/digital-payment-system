const express = require('express');
const { compare } = require('../utils/hash');
const nanoid = require('nanoid').nanoid;
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  res.json({ id: user._id, name: user.name, phone: user.phone, balance: user.balance });
});

router.post('/pay', auth, async (req, res) => {
  try {
    const { toPhone, amount, upiPin } = req.body;
    if (!toPhone || !amount || !upiPin) return res.status(400).json({ error: 'Missing fields' });
    const amt = Number(amount);
    if (isNaN(amt) || amt <= 0) return res.status(400).json({ error: 'Invalid amount' });
    const sender = await User.findById(req.user.id);
    const recipient = await User.findOne({ phone: toPhone });
    if (!recipient) return res.status(404).json({ error: 'Recipient not found' });
    if (recipient._id.equals(sender._id)) return res.status(400).json({ error: 'Cannot pay yourself' });
    const pinOk = await compare(upiPin, sender.upiPinHash);
    if (!pinOk) return res.status(401).json({ error: 'Invalid UPI PIN' });
    if (sender.balance < amt) return res.status(400).json({ error: 'Insufficient balance (demo wallet)' });
    sender.balance -= amt;
    recipient.balance += amt;
    const ref = 'TXN-' + nanoid(10).toUpperCase();
    const txn = await Transaction.create({
      ref,
      fromUser: sender._id,
      toUser: recipient._id,
      amount: amt,
      status: 'SUCCESS'
    });
    await sender.save();
    await recipient.save();
    res.json({
      receipt: {
        ref,
        from: { name: sender.name, phone: sender.phone },
        to: { name: recipient.name, phone: recipient.phone },
        amount: amt,
        status: txn.status,
        createdAt: txn.createdAt
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a transaction by ref
router.get('/txns/:ref', auth, async (req, res) => {
  const txn = await Transaction.findOne({ ref: req.params.ref }).populate('fromUser toUser', 'name phone').lean();
  if (!txn) return res.status(404).json({ error: 'Not found' });
  res.json({
    receipt: {
      ref: txn.ref,
      from: { name: txn.fromUser.name, phone: txn.fromUser.phone },
      to: { name: txn.toUser.name, phone: txn.toUser.phone },
      amount: txn.amount,
      status: txn.status,
      createdAt: txn.createdAt
    }
  });
});

// List my transactions (latest first)
router.get('/txns', auth, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '50', 10), 200);
    const me = req.user.id;
    const txns = await Transaction.find({
      $or: [{ fromUser: me }, { toUser: me }]
    })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('fromUser toUser', 'name phone')
    .lean();

    res.json({ items: txns.map(t => ({
      ref: t.ref,
      from: { name: t.fromUser.name, phone: t.fromUser.phone },
      to: { name: t.toUser.name, phone: t.toUser.phone },
      amount: t.amount,
      status: t.status,
      createdAt: t.createdAt
    }))});
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
