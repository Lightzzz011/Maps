const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// User verification route
router.get('/verify', authController.verifyUser);

module.exports = router;