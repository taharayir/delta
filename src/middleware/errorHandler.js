const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('❌', err.stack);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error.message = 'آیتم مورد نظر یافت نشد';
    return res.status(404).json({ success: false, message: error.message });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const fieldNames = { email: 'ایمیل', phone: 'شماره موبایل', code: 'کد' };
    error.message = `${fieldNames[field] || field} قبلاً ثبت شده است`;
    return res.status(400).json({ success: false, message: error.message });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    error.message = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({ success: false, message: error.message });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: error.message || 'خطای سرور',
  });
};

module.exports = errorHandler;
