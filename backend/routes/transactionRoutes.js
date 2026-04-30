const express = require('express');
const router = express.Router();
const c = require('../controllers/transactionController');
const { validateBody, sanitizeInput } = require('../middleware/validation');

// GET /transactions → semua jika tidak ada account_id, filter jika ada
router.get('/', (req, res) => {
  if (req.query.account_id) {
    return c.getByAccount(req, res);
  }
  return c.getAll(req, res);
});

router.post('/deposit', validateBody, sanitizeInput, c.deposit);
router.post('/withdraw', validateBody, sanitizeInput, c.withdraw);

module.exports = router;