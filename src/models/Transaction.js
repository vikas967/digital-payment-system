const mongoose = require('mongoose');
const txnSchema = new mongoose.Schema({
  ref: { type: String, required: true, unique: true },
  fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['SUCCESS', 'FAILED'], default: 'SUCCESS' },
}, { timestamps: true });
module.exports = mongoose.model('Transaction', txnSchema);
