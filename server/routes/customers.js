// server/routes/customers.js
const router = require('express').Router();
const controller = require('../controllers/customerController');
const auth = require('../middleware/auth'); // حماية المسارات

router.post('/', auth, controller.createCustomer); // فقط المستخدمين المسجلين يمكنهم الإنشاء
router.get('/', auth, controller.getCustomers);
router.get('/:id', auth, controller.getCustomerById);
router.put('/:id', auth, controller.updateCustomer);
router.delete('/:id', auth, controller.deleteCustomer);

module.exports = router;