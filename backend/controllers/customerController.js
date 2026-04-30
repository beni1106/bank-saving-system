const customerModel = require('../models/customerModel');
const accountModel = require('../models/accountModel');

// CREATE CUSTOMER
exports.create = async (req, res) => {
  try {
    const { name } = req.body;

    // Validasi kosong & tipe
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required and must be a valid string"
      });
    }

    const trimmedName = name.trim();

    if (trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name max 100 characters"
      });
    }

    // ✅ EDGE CASE: Duplicate name
    const existing = await customerModel.getByName(trimmedName);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Nama customer sudah terdaftar"
      });
    }

    const result = await customerModel.create(trimmedName);

    return res.status(201).json({
      success: true,
      message: "Customer created",
      data: {
        id: result.insertId,
        name: trimmedName
      }
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan sistem"
    });
  }
};

// GET ALL
exports.getAll = async (req, res) => {
  try {
    const data = await customerModel.getAll();
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Terjadi kesalahan sistem" });
  }
};

// UPDATE
exports.update = async (req, res) => {
  try {
    const { name } = req.body;
    const { id } = req.params;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required"
      });
    }

    const trimmedName = name.trim();

    if (trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name max 100 characters"
      });
    }

    const customer = await customerModel.getById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    // ✅ EDGE CASE: Duplicate name (exclude diri sendiri)
    const existing = await customerModel.getByName(trimmedName);
    if (existing && existing.id !== Number(id)) {
      return res.status(409).json({
        success: false,
        message: "Nama customer sudah terdaftar"
      });
    }

    await customerModel.update(id, trimmedName);
    return res.json({ success: true, message: "Customer updated" });

  } catch (err) {
    return res.status(500).json({ success: false, message: "Terjadi kesalahan sistem" });
  }
};

// DELETE
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await customerModel.getById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    const accounts = await accountModel.getByCustomerId(id);
    if (accounts.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Customer still has accounts"
      });
    }

    await customerModel.delete(id);
    return res.json({ success: true, message: "Customer deleted" });

  } catch (err) {
    return res.status(500).json({ success: false, message: "Terjadi kesalahan sistem" });
  }
};