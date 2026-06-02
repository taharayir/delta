const Product = require('../models/Product');

// @GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const { category, brand, minPrice, maxPrice, rating, search, sort, page = 1, limit = 12, badge } = req.query;
    const query = { isActive: true };

    if (category) query.category = category;
    if (brand) query.brand = { $regex: brand, $options: 'i' };
    if (badge) query.badge = badge;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (rating) query.rating = { $gte: Number(rating) };
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];

    const sortMap = {
      newest: '-createdAt',
      oldest: 'createdAt',
      cheapest: 'price',
      expensive: '-price',
      popular: '-numReviews',
      rating: '-rating',
    };
    const sortBy = sortMap[sort] || '-createdAt';

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / limit),
      page: Number(page),
      data: products,
    });
  } catch (err) { next(err); }
};

// @GET /api/products/:id
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive)
      return res.status(404).json({ success: false, message: 'محصول یافت نشد' });
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};

// @POST /api/products  [ADMIN]
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) { next(err); }
};

// @PUT /api/products/:id  [ADMIN]
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'محصول یافت نشد' });
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};

// @DELETE /api/products/:id  [ADMIN]
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'محصول یافت نشد' });
    res.json({ success: true, message: 'محصول حذف شد' });
  } catch (err) { next(err); }
};

// @POST /api/products/:id/reviews
exports.addReview = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'محصول یافت نشد' });

    const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed)
      return res.status(400).json({ success: false, message: 'قبلاً نظر ثبت کرده‌اید' });

    product.reviews.push({ user: req.user._id, name: req.user.name, rating: req.body.rating, comment: req.body.comment });
    product.updateRating();
    await product.save();
    res.status(201).json({ success: true, data: product.reviews });
  } catch (err) { next(err); }
};

// @GET /api/products/categories/stats  [ADMIN]
exports.getCategoryStats = async (req, res, next) => {
  try {
    const stats = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ success: true, data: stats });
  } catch (err) { next(err); }
};
