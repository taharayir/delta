const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/paymentController');

router.post('/request', protect, ctrl.requestPayment);
router.get('/verify', ctrl.verifyPayment);
router.post('/validate-coupon', protect, ctrl.validateCoupon);

module.exports = router;
