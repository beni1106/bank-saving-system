const express = require('express');
const router = express.Router();

const {
  getAllAccounts,
  getById,        // ✅ tambahkan ini
  create,
  update,
  delete: deleteAccount,
} = require('../controllers/accountController');

const {
  validateBody,
  validateIdParam,
  sanitizeInput
} = require('../middleware/validation');

router.get('/', getAllAccounts);
router.post('/', validateBody, sanitizeInput, create);
router.put('/:id', validateIdParam, validateBody, sanitizeInput, update);
router.delete('/:id', validateIdParam, deleteAccount);
router.get('/:id', validateIdParam, getById);  // ✅ ganti getAccountById → getById

module.exports = router;