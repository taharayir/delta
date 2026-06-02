const axios = require('axios');
const Order = require('../models/Order');

const ZARINPAL_REQUEST_URL = 'https://sandbox.zarinpal.com/pg/v4/payment/request.json';
const ZARINPAL_VERIFY_URL  = 'https://sandbox.zarinpal.com/pg/v4/payment/verify.json';
const ZARINPAL_GATE_URL    = 'https://sandbox.zarinpal.com/pg/StartPay/';

// @POST /api/payments/request
exports.requestPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId).populate('user', 'email phone');

    if (!order) return res.status(404).json({ success: false, message: 'سفارش یافت نشد' });
    if (order.user._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'دسترسی ندارید' });
    if (order.isPaid) return res.status(400).json({ success: false, message: 'این سفارش قبلاً پرداخت شده' });

    const data = {
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: order.totalPrice * 10, // تومان به ریال
      description: `پرداخت سفارش ${order.orderNumber || order._id}`,
      callback_url: process.env.ZARINPAL_CALLBACK_URL + `?orderId=${orderId}`,
      metadata: {
        email: order.user.email,
        mobile: order.user.phone,
      },
    };

    const response = await axios.post(ZARINPAL_REQUEST_URL, data);
    const result = response.data.data;

    if (result.code !== 100)
      return res.status(400).json({ success: false, message: 'خطا در اتصال به درگاه پرداخت', code: result.code });

    // Save authority
    await Order.findByIdAndUpdate(orderId, {
      'paymentResult.authority': result.authority,
      status: 'processing',
    });

    res.json({
      success: true,
      authority: result.authority,
      paymentUrl: ZARINPAL_GATE_URL + result.authority,
    });
  } catch (err) { next(err); }
};

// @GET /api/payments/verify?orderId=...&Authority=...&Status=...
exports.verifyPayment = async (req, res, next) => {
  try {
    const { orderId, Authority, Status } = req.query;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'سفارش یافت نشد' });

    if (Status === 'NOK') {
      await Order.findByIdAndUpdate(orderId, { status: 'pending', 'paymentResult.status': 'failed' });
      return res.redirect(`${process.env.FRONTEND_URL}/payment/failed?orderId=${orderId}`);
    }

    const data = {
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: order.totalPrice * 10,
      authority: Authority,
    };

    const response = await axios.post(ZARINPAL_VERIFY_URL, data);
    const result = response.data.data;

    if (result.code === 100 || result.code === 101) {
      await Order.findByIdAndUpdate(orderId, {
        isPaid: true,
        status: 'processing',
        'paymentResult.refId': String(result.ref_id),
        'paymentResult.authority': Authority,
        'paymentResult.status': 'success',
        'paymentResult.paidAt': new Date(),
      });
      return res.redirect(`${process.env.FRONTEND_URL}/payment/success?orderId=${orderId}&refId=${result.ref_id}`);
    } else {
      await Order.findByIdAndUpdate(orderId, { 'paymentResult.status': 'failed' });
      return res.redirect(`${process.env.FRONTEND_URL}/payment/failed?orderId=${orderId}`);
    }
  } catch (err) { next(err); }
};

// @POST /api/payments/validate-coupon
exports.validateCoupon = async (req, res, next) => {
  try {
    const Coupon = require('../models/Coupon');
    const { code, orderTotal } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'کد تخفیف معتبر نیست' });
    const validity = coupon.isValid(orderTotal, req.user._id);
    if (!validity.valid) return res.status(400).json({ success: false, message: validity.message });
    const discount = coupon.calcDiscount(orderTotal);
    res.json({ success: true, discount, type: coupon.type, value: coupon.value });
  } catch (err) { next(err); }
};
