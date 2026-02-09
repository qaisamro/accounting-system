// server/routes/suppliers.js
const router = require('express').Router();
const controller = require('../controllers/supplierController');
const auth = require('../middleware/auth'); // assuming auth middleware exists

router.get('/', auth, controller.getAll);
router.post('/', auth, controller.create);
router.put('/:id', auth, controller.update);
router.delete('/:id', auth, controller.delete);

module.exports = router;
