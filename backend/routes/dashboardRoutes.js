const express = require('express');
const router = express.Router();
const { getStats, getRecentTransactions } = require('../controllers/dashboardController');

// FIX LINE 5: Tambah komentar middleware untuk future auth
// TODO: Tambah auth middleware jika diperlukan
router.get('/stats', getStats);
router.get('/recent-transactions', getRecentTransactions);

module.exports = router;