const { createPayment, listPayments, getPaymentById, updatePayment, deletePayment, createPaymentOrder, markPaymentSuccess, markPaymentFailure } = require('../services/paymentService');
const { createPaymentInvoice } = require('../services/paymentInvoiceService');
const { createRefundRequest } = require('../services/paymentRefundService');
const { validatePaymentHistoryQuery } = require('../validators/paymentValidator');

async function createPaymentController(req, res, next) {
  try {
    const payload = {
      ...req.body,
      traveller: req.user?.sub,
      travellerId: req.user?.sub
    };

    const payment = await createPayment(payload);
    return res.status(201).json({ success: true, data: payment });
  } catch (error) {
    return next(error);
  }
}

async function getPaymentsController(req, res, next) {
  try {
    const validation = validatePaymentHistoryQuery(req.query);
    if (!validation.success) {
      return res.status(400).json({ success: false, error: { message: validation.message } });
    }

    const filter = req.user?.role === 'admin' ? {} : { traveller: req.user?.sub };
    const result = await listPayments({
      ...filter,
      ...(validation.filter.paymentStatus ? { paymentStatus: validation.filter.paymentStatus } : {}),
      ...(validation.filter.dateRange?.startDate || validation.filter.dateRange?.endDate ? {
        createdAt: {
          ...(validation.filter.dateRange?.startDate ? { $gte: new Date(validation.filter.dateRange.startDate) } : {}),
          ...(validation.filter.dateRange?.endDate ? { $lte: new Date(validation.filter.dateRange.endDate) } : {})
        }
      } : {})
    }, {
      page: validation.pagination.page,
      limit: validation.pagination.limit,
      sortBy: validation.sort.sortBy,
      sortOrder: validation.sort.sortOrder
    });

    return res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
  } catch (error) {
    return next(error);
  }
}

async function getPaymentController(req, res, next) {
  try {
    const payment = await getPaymentById(req.params.paymentId);
    return res.status(200).json({ success: true, data: payment });
  } catch (error) {
    return next(error);
  }
}

async function updatePaymentController(req, res, next) {
  try {
    const payment = await updatePayment(req.params.paymentId, req.body);
    return res.status(200).json({ success: true, data: payment });
  } catch (error) {
    return next(error);
  }
}

async function deletePaymentController(req, res, next) {
  try {
    const payment = await deletePayment(req.params.paymentId);
    return res.status(200).json({ success: true, data: payment });
  } catch (error) { 
    return next(error);
  }
}

async function createPaymentOrderController(req, res, next) {
  try {
    const result = await createPaymentOrder({
      bookingId: req.body.bookingId,
      travellerId: req.user?.sub,
      paymentMethod: req.body.paymentMethod,
      paymentGateway: req.body.paymentGateway
    });

    return res.status(201).json({ success: true, data: result.summary });
  } catch (error) {
    return next(error);
  }
}

async function paymentSuccessController(req, res, next) {
  try {
    const result = await markPaymentSuccess({
      paymentId: req.body.paymentId,
      transactionId: req.body.transactionId,
      paymentMethod: req.body.paymentMethod,
      paymentGateway: req.body.paymentGateway
    });

    return res.status(200).json({ success: true, data: result.confirmation });
  } catch (error) {
    return next(error);
  }
}

async function paymentFailureController(req, res, next) {
  try {
    const result = await markPaymentFailure({
      paymentId: req.body.paymentId,
      failureReason: req.body.failureReason,
      paymentGateway: req.body.paymentGateway
    });

    return res.status(200).json({ success: true, data: result.confirmation });
  } catch (error) {
    return next(error);
  }
}

async function paymentInvoiceController(req, res, next) {
  try {
    const payment = await getPaymentById(req.params.paymentId);
    const pdfBuffer = createPaymentInvoice({ payment });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${payment.paymentId}.pdf"`);
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    return next(error);
  }
}

async function refundPaymentController(req, res, next) {
  try {
    const result = await createRefundRequest({
      paymentId: req.params.paymentId,
      bookingId: req.body.bookingId
    });

    return res.status(200).json({ success: true, data: result.summary });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createPaymentController,
  getPaymentsController,
  getPaymentController,
  updatePaymentController,
  deletePaymentController,
  createPaymentOrderController,
  paymentSuccessController,
  paymentFailureController,
  paymentInvoiceController,
  refundPaymentController
};
