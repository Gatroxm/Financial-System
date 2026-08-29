const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MonthSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  incomeSource: { type: String, required: true, trim: true },
  incomeAmount: { type: Number, required: true, min: 0 }
}, { timestamps: true });

MonthSchema.index({ user: 1, year: -1, month: -1 });

module.exports = mongoose.model('Month', MonthSchema);
