const express = require('express');
const router = express.Router();
const c = require('../controllers/customerController');
// FIX LINE 4-5: Import middleware validation
const { validateBody, validateIdParam, sanitizeInput } = require('../middleware/validation');

// FIX LINE 7-10: Tambah middleware ke setiap route
router.post('/', validateBody, sanitizeInput, c.create);
router.get('/', c.getAll);
router.put('/:id', validateIdParam, validateBody, sanitizeInput, c.update);
router.delete('/:id', validateIdParam, c.delete);

module.exports = router;