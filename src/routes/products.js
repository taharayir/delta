const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const ctrl = require('../controllers/productController');

router.get('/', ctrl.getProducts);
router.get('/categories/stats', protect, admin, ctrl.getCategoryStats);
router.get('/:id', ctrl.getProduct);
router.post('/', protect, admin, ctrl.createProduct);
router.put('/:id', protect, admin, ctrl.updateProduct);
router.delete('/:id', protect, admin, ctrl.deleteProduct);
router.post('/:id/reviews', protect, ctrl.addReview);

module.exports = router;
