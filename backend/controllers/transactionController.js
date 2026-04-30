const accountModel = require('../models/accountModel');
const transactionModel = require('../models/transactionModel');
const depositoModel = require('../models/depositoModel');

// POST /transactions/deposit
exports.deposit = async (req, res) => {
  try {
    const { account_id, amount, date } = req.body;

    if (!account_id || !amount || isNaN(amount) || Number(amount) <= 0 || !date) {
      return res.status(400).json({ success: false, message: 'Invalid input data' });
    }

    const account = await accountModel.getById(account_id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    const starting_balance = Number(account.balance);
    const depositAmount   = Number(amount);
    const ending_balance  = starting_balance + depositAmount;

    await accountModel.updateBalance(account_id, ending_balance);
    await transactionModel.create(
      account_id, 'deposit', depositAmount, date,
      starting_balance, ending_balance
    );

    return res.json({
      success: true,
      message: 'Deposit successful',
      data: { starting_balance, ending_balance }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /transactions/withdraw
exports.withdraw = async (req, res) => {
  try {
    const { account_id, amount, date, start_date } = req.body;

    if (!account_id || !amount || isNaN(amount) || Number(amount) <= 0 || !date || !start_date) {
      return res.status(400).json({ success: false, message: 'Invalid input data' });
    }

    const start = new Date(start_date);
    const end   = new Date(date);

    if (end < start) {
      return res.status(400).json({
        success: false,
        message: 'date cannot be earlier than start_date'
      });
    }

    const account = await accountModel.getById(account_id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    const deposito = await depositoModel.getById(account.deposito_type_id);
    if (!deposito) {
      return res.status(404).json({ success: false, message: 'Deposito type not found' });
    }

    const starting_balance = Number(account.balance);
    const withdrawAmount   = Number(amount);

    if (withdrawAmount > starting_balance) {
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    let months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      (end.getMonth() - start.getMonth());
    if (months <= 0) months = 1;

    const yearly_return  = Number(deposito.yearly_return) / 100;
    const monthly_return = yearly_return / 12;
    const interest       = starting_balance * months * monthly_return;
    const ending_balance = starting_balance - withdrawAmount + interest;

    await accountModel.updateBalance(account_id, ending_balance);
    await transactionModel.create(
      account_id, 'withdraw', withdrawAmount, date,
      starting_balance, ending_balance
    );

    return res.json({
      success: true,
      message: 'Withdraw successful',
      data: {
        starting_balance,
        interest:        Number(interest.toFixed(2)),
        ending_balance:  Number(ending_balance.toFixed(2)),
        months
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /transactions?account_id=X
exports.getByAccount = async (req, res) => {
  try {
    const { account_id } = req.query;

    if (!account_id || isNaN(account_id)) {
      return res.status(400).json({
        success: false,
        message: 'account_id query param is required and must be a number'
      });
    }

    const data = await transactionModel.getByAccount(account_id);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /transactions  (semua, tanpa filter)
exports.getAll = async (req, res) => {
  try {
    const data = await transactionModel.getAll();
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};