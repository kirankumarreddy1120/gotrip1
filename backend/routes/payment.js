const express = require('express');
const { authenticate, authorizeRoles } = require('../middlewares/auth');
const { attachPaymentContext } = require('../middlewares/paymentMiddleware');
const { createPaymentController, getPaymentsController, getPaymentController, updatePaymentController, deletePaymentController, createPaymentOrderController, paymentSuccessController, paymentFailureController, paymentInvoiceController, refundPaymentController } = require('../controllers/paymentController');

const router = express.Router();

router.use(authenticate, attachPaymentContext);
router.post('/', createPaymentController);
router.post('/create-order', createPaymentOrderController);
router.post('/success', paymentSuccessController);
router.post('/failure', paymentFailureController);
router.get('/', getPaymentsController);
router.get('/:paymentId/invoice', paymentInvoiceController);
router.post('/:paymentId/refund', refundPaymentController);
router.get('/:paymentId', getPaymentController);
router.put('/:paymentId', authorizeRoles('admin'), updatePaymentController);
router.delete('/:paymentId', authorizeRoles('admin'), deletePaymentController);

module.exports = router;
