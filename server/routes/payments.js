// server/routes/payments.js
const router = require('express').Router();
const controller = require('../controllers/paymentController');
const auth = require('../middleware/auth');

router.get('/', auth, controller.getAll);
router.post('/', auth, controller.create);
router.delete('/:id', auth, controller.delete);

module.exports = router;
