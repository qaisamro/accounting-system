// server/routes/invoices.js
const router = require('express').Router();
const controller = require('../controllers/invoiceController');
const auth = require('../middleware/auth');

router.get('/', auth, controller.getAll);
router.post('/', auth, controller.create);
router.get('/:id', auth, controller.getById);
router.put('/:id', auth, controller.update); // Full Update
router.put('/:id/status', auth, controller.updateStatus);
router.delete('/:id', auth, controller.delete);

module.exports = router;
