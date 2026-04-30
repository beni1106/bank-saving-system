const accountModel = require('../models/accountModel');
const customerModel = require('../models/customerModel');
const depositoModel = require('../models/depositoModel');
const transactionModel = require('../models/transactionModel');

// GET ALL ACCOUNTS
exports.getAllAccounts = async (req, res) => {
  try {
    const { customer_id } = req.query;

    let accounts = customer_id
      ? await accountModel.getByCustomerId(customer_id)
      : await accountModel.getAll();

    const enriched = await Promise.all(accounts.map(async (acc) => {
      const customer = await customerModel.getById(acc.customer_id);
      const deposito = await depositoModel.getById(acc.deposito_type_id);

      return {
        ...acc,
        customer_name: customer?.name || '',
        deposito_name: deposito?.name || '',
        yearly_return: deposito?.yearly_return || 0,
      };
    }));

    return res.json({
      success: true,
      data: enriched
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.getById = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await accountModel.getById(id);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found"
      });
    }

    return res.json({
      success: true,
      data: account
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// CREATE ACCOUNT
exports.create = async (req, res) => {
  try {
    const { customer_id, deposito_type_id } = req.body;

    if (!customer_id || !deposito_type_id) {
      return res.status(400).json({
        success: false,
        message: "customer_id and deposito_type_id are required"
      });
    }

    const customer = await customerModel.getById(customer_id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const deposito = await depositoModel.getById(deposito_type_id);
    if (!deposito) {
      return res.status(404).json({
        success: false,
        message: "Deposito type not found"
      });
    }

    const result = await accountModel.create(customer_id, deposito_type_id);

    return res.status(201).json({
      success: true,
      message: "Account created",
      data: {
        id: result.insertId
      }
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// UPDATE ACCOUNT
exports.update = async (req, res) => {
  try {
    const { deposito_type_id } = req.body;
    const { id } = req.params;

    if (!deposito_type_id) {
      return res.status(400).json({
        success: false,
        message: "deposito_type_id is required"
      });
    }

    const account = await accountModel.getById(id);
    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found"
      });
    }

    const deposito = await depositoModel.getById(deposito_type_id);
    if (!deposito) {
      return res.status(404).json({
        success: false,
        message: "Deposito type not found"
      });
    }

    await accountModel.update(id, deposito_type_id);

    return res.json({
      success: true,
      message: "Account updated"
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// DELETE ACCOUNT
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const account = await accountModel.getById(id);
    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found"
      });
    }

    const transactions = await transactionModel.getByAccount(id);

    if (transactions.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Account still has transactions"
      });
    }

    await accountModel.delete(id);

    return res.json({
      success: true,
      message: "Account deleted"
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};