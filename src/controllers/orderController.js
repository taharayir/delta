const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// @POST /api/orders
exports.createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, couponCode } = req.body;

    if (!orderItems || orderItems.length === 0)
      return res.status(400).json({ success: false, message: 'سبد خرید خالی است' });

    // Validate products & calculate total
    let itemsPrice = 0;
    const validatedItems = [];

    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive)
        return res.status(400).json({ success: false, message: `محصول ${item.product} یافت نشد` });
      if (product.countInStock < item.qty)
        return res.status(400).json({ success: false, message: `موجودی ${product.name} کافی نیست` });

      validatedItems.push({
        product: product._id,
        name: product.name,
        emoji: product.emoji,
        price: product.price,
        qty: item.qty,
      });
      itemsPrice += product.price * item.qty;
    }

    // Coupon
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
      if (!coupon) return res.status(400).json({ success: false, message: 'کد تخفیف معتبر نیست' });
      const validity = coupon.isValid(itemsPrice, req.user._id);
      if (!validity.valid) return res.status(400).json({ success: false, message: validity.message });
      discountAmount = coupon.calcDiscount(itemsPrice);
    }

    const shippingPrice = itemsPrice > 500000 ? 0 : 30000; // free shipping over 500k
    const totalPrice = itemsPrice - discountAmount + shippingPrice;

    const order = await Order.create({
      user: req.user._id,
      orderItems: validatedItems,
      shippingAddress,
      itemsPrice,
      shippingPrice,
      discountAmount,
      totalPrice,
      couponCode: couponCode || null,
    });

    // Decrease stock
    for (const item of validatedItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { countInStock: -item.qty } });
    }

    // Mark coupon as used
    if (couponCode) {
      await Coupon.findOneAndUpdate(
        { code: couponCode.toUpperCase() },
        { $inc: { usedCount: 1 }, $push: { usedBy: req.user._id } }
      );
    }

    res.status(201).json({ success: true, data: order });
  } catch (err) { next(err); }
};

// @GET /api/orders/my
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, data: orders });
  } catch (err) { next(err); }
};

// @GET /api/orders/:id
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) return res.status(404).json({ success: false, message: 'سفارش یافت نشد' });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'دسترسی ندارید' });
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

// @GET /api/orders  [ADMIN]
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, total, data: orders });
  } catch (err) { next(err); }
};

// @PUT /api/orders/:id/status  [ADMIN]
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingCode } = req.body;
    const update = { status };
    if (trackingCode) update.trackingCode = trackingCode;
    if (status === 'delivered') { update.isDelivered = true; update.deliveredAt = new Date(); }
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'سفارش یافت نشد' });
    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

// @GET /api/orders/stats  [ADMIN]
exports.getStats = async (req, res, next) => {
  try {
    const [totalOrders, totalRevenue, pendingOrders, todayOrders] = await Promise.all([
      Order.countDocuments({ isPaid: true }),
      Order.aggregate([{ $match: { isPaid: true } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
    ]);
    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        pendingOrders,
        todayOrders,
      },
    });
  } catch (err) { next(err); }
};
