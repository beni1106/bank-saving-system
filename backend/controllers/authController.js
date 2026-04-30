const customerModel = require("../models/customerModel");
 
// Data admin hardcoded (karena tidak ada tabel admin di DB)
const ADMIN_CREDENTIALS = {
  name: "admin",
  id: "admin123",
};
 
const adminLogin = async (req, res) => {
  try {
    const { name, id } = req.body;
 
    // FIX LINE 8-12: Validasi input dengan edge case handling
    if (!name || !id) {
      return res.status(400).json({ message: "Name dan ID wajib diisi" });
    }
    if (typeof name !== 'string' || typeof id !== 'string') {
      return res.status(400).json({ message: "Name dan ID harus berupa string" });
    }
    if (name.length > 100 || id.length > 100) {
      return res.status(400).json({ message: "Name atau ID terlalu panjang (maks 100 char)" });
    }

    // FIX LINE 24-25: Validasi credentials admin
    if (
      name.toLowerCase() !== ADMIN_CREDENTIALS.name ||
      id !== ADMIN_CREDENTIALS.id
    ) {
      return res.status(401).json({ message: "Name atau ID salah" });
    }
 
    res.status(200).json({
      message: "Login admin berhasil",
      user: { name: ADMIN_CREDENTIALS.name, role: "admin" },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
 
const customerLogin = async (req, res) => {
  try {
    const { name, id } = req.body;

    if (!name || !id) {
      return res.status(400).json({ message: 'Name dan ID wajib diisi' });
    }
    if (typeof name !== 'string' || typeof id !== 'string') {
      return res.status(400).json({ message: 'Name dan ID harus berupa string' });
    }
    if (name.length > 100 || id.length > 100) {
      return res.status(400).json({ message: 'Name atau ID terlalu panjang (maks 100 char)' });
    }

    // ✅ FIX: getById return object langsung, bukan array
    const customer = await customerModel.getById(id);

    if (!customer) {
      return res.status(401).json({ message: 'ID tidak ditemukan' });
    }

    if (customer.name.toLowerCase() !== name.toLowerCase()) {
      return res.status(401).json({ message: 'Name atau ID salah' });
    }

    res.status(200).json({
      message: 'Login customer berhasil',
      user: {
        id: customer.id,
        name: customer.name,
        role: 'customer',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
 
module.exports = { adminLogin, customerLogin };