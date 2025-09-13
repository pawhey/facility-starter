const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { validateRegistration } = require('../middleware/validation');

// User Registration
router.post('/register', validateRegistration, register);

// User Login
router.post('/login', login);

module.exports = router;