const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { validate, schemas } = require('../middleware/validator');

// Public routes (no authentication required)
router.post('/signup', validate(schemas.signup), authController.signup);
router.post('/login', validate(schemas.login), authController.login);

// Protected routes (authentication required)
router.get('/me', authMiddleware, authController.getCurrentUser);

module.exports = router;
