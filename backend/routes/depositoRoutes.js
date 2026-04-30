const express = require('express');
const router = express.Router();
const c = require('../controllers/depositoController');
const { validateBody, sanitizeInput } = require('../middleware/validation');

router.post('/', validateBody, sanitizeInput, c.create);      // ✅ c.deposit → c.create
router.get('/', c.getAll);
router.put('/:id', validateBody, sanitizeInput, c.update);
router.delete('/:id', c.delete);

module.exports = router;