// routes/auth.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/authController');

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.get('/me', protect, ctrl.getMe);
router.put('/update-profile', protect, ctrl.updateProfile);
router.put('/change-password', protect, ctrl.changePassword);
router.post('/addresses', protect, ctrl.addAddress);
router.delete('/addresses/:id', protect, ctrl.deleteAddress);
router.post('/wishlist/:productId', protect, ctrl.toggleWishlist);

module.exports = router;
