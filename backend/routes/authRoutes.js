const express = require("express");
const router = express.Router();
const { adminLogin, customerLogin } = require("../controllers/authController");
// FIX LINE 4-5: Import middleware validation
const { validateBody, sanitizeInput } = require('../middleware/validation');
 
// FIX LINE 7-8: Tambah middleware ke setiap route
router.post("/admin-login", validateBody, sanitizeInput, adminLogin);
router.post("/customer-login", validateBody, sanitizeInput, customerLogin);
 
module.exports = router;
 