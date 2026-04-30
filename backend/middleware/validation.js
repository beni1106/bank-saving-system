// middleware/validation.js

const MAX_BALANCE = 999999999999999;

// Sanitize input dari SQL injection & XSS
const sanitizeInput = (req, res, next) => {
  const sqlInjectionPattern = /('|--|;|\/\*|\*\/|xp_|UNION|SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC)/gi;

  const sanitize = (value) => {
    if (typeof value === "string") {
      if (sqlInjectionPattern.test(value)) {
        return null; // tandai sebagai berbahaya
      }
      return value.trim();
    }
    return value;
  };

  for (const key in req.body) {
    const sanitized = sanitize(req.body[key]);
    if (sanitized === null) {
      return res.status(400).json({
        error_code: "SYS_002",
        message: "Input tidak valid",
      });
    }
    req.body[key] = sanitized;
  }

  next();
};

// Validasi ID parameter
const validateIdParam = (req, res, next) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({
      error_code: "VAL_001",
      message: "ID tidak valid",
    });
  }
  req.params.id = id;
  next();
};

// Validasi body tidak kosong
const validateBody = (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      error_code: "VAL_002",
      message: "Request body tidak boleh kosong",
    });
  }
  next();
};

// Validasi amount untuk transaksi
const validateAmount = (amount) => {
  // Cek bukan angka
  if (isNaN(amount) || amount === null || amount === undefined) {
    return { valid: false, error_code: "TRX_002", message: "Jumlah harus berupa angka valid" };
  }

  const num = parseFloat(amount);

  // Cek <= 0
  if (num <= 0) {
    return { valid: false, error_code: "TRX_001", message: "Jumlah harus lebih dari 0" };
  }

  // Cek desimal ekstrem (lebih dari 2 angka di belakang koma)
  const decimalStr = num.toString().split(".")[1];
  if (decimalStr && decimalStr.length > 2) {
    return { valid: false, error_code: "TRX_003", message: "Jumlah maksimal 2 angka desimal" };
  }

  // Cek overflow
  if (num > MAX_BALANCE) {
    return { valid: false, error_code: "TRX_010", message: "Jumlah melebihi batas maksimal" };
  }

  return { valid: true, value: num };
};

module.exports = { sanitizeInput, validateIdParam, validateBody, validateAmount };