const depositoModel = require('../models/depositoModel');

// CREATE DEPOSITO TYPE
exports.create = async (req, res) => {
  try {
    const { name, yearly_return } = req.body;

    if (!name || !yearly_return) {
      return res.status(400).json({
        success: false,
        message: "name and yearly_return are required"
      });
    }

    if (Number(yearly_return) < 0) {
      return res.status(400).json({
        success: false,
        message: "yearly_return must be >= 0"
      });
    }

    const result = await depositoModel.create(name, yearly_return);

    return res.status(201).json({
      success: true,
      message: "Deposito type created",
      data: {
        id: result.insertId,
        name,
        yearly_return
      }
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// GET ALL DEPOSITO TYPES
exports.getAll = async (req, res) => {
  try {
    const data = await depositoModel.getAll();

    return res.json({
      success: true,
      data
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// UPDATE DEPOSITO TYPE
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, yearly_return } = req.body;

    if (!name || yearly_return === undefined) {
      return res.status(400).json({
        success: false,
        message: "name and yearly_return are required"
      });
    }

    const deposito = await depositoModel.getById(id);

    if (!deposito) {
      return res.status(404).json({
        success: false,
        message: "Deposito type not found"
      });
    }

    await depositoModel.update(id, name, yearly_return);

    return res.json({
      success: true,
      message: "Deposito type updated"
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// DELETE DEPOSITO TYPE
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const deposito = await depositoModel.getById(id);

    if (!deposito) {
      return res.status(404).json({
        success: false,
        message: "Deposito type not found"
      });
    }

    await depositoModel.delete(id);

    return res.json({
      success: true,
      message: "Deposito type deleted"
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};