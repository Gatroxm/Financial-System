const express = require('express');
const router = express.Router();
const Month = require('../models/Month');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const months = await Month.find({ user: req.user.id }).sort({ year: -1, month: -1 }).lean();
    const monthIds = months.map(month => month._id);
    const transactions = await Transaction.find({ user: req.user.id, monthId: { $in: monthIds } })
      .sort({ date: -1 })
      .lean();
    const transactionsByMonth = transactions.reduce((groups, transaction) => {
      const key = transaction.monthId.toString();
      groups[key] = groups[key] || [];
      groups[key].push(transaction);
      return groups;
    }, {});

    res.json(months.map(month => ({
      ...month,
      transactions: transactionsByMonth[month._id.toString()] || []
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, month, year, incomeSource, incomeAmount } = req.body;
    const existingMonth = await Month.findOne({ user: req.user.id, month, year });
    if (existingMonth) return res.status(409).json({ error: 'Este mes ya existe' });

    const createdMonth = await Month.create({
      user: req.user.id,
      name,
      month,
      year,
      incomeSource,
      incomeAmount
    });
    res.status(201).json({ ...createdMonth.toObject(), transactions: [] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { name, month, year, incomeSource, incomeAmount } = req.body;
    const duplicate = await Month.findOne({
      user: req.user.id,
      month,
      year,
      _id: { $ne: req.params.id }
    });
    if (duplicate) return res.status(409).json({ error: 'Este mes ya existe' });

    const updatedMonth = await Month.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { name, month, year, incomeSource, incomeAmount },
      { new: true, runValidators: true }
    );
    if (!updatedMonth) return res.status(404).json({ error: 'Mes no encontrado' });
    res.json(updatedMonth);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const month = await Month.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!month) return res.status(404).json({ error: 'Mes no encontrado' });
    await Transaction.deleteMany({ monthId: month._id, user: req.user.id });
    res.json({ message: 'Mes eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
