const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  upiPinHash: { type: String, required: true },
  balance: { type: Number, default: 1000 },
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
