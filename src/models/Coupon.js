const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code:        { type: String, required: true, unique: true, uppercase: true },
  type:        { type: String, enum: ['percent', 'fixed'], required: true },
  value:       { type: Number, required: true },
  minOrder:    { type: Number, default: 0 },
  maxUses:     { type: Number, default: 100 },
  usedCount:   { type: Number, default: 0 },
  expiresAt:   { type: Date, required: true },
  isActive:    { type: Boolean, default: true },
  usedBy:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

CouponSchema.methods.isValid = function (orderTotal, userId) {
  if (!this.isActive) return { valid: false, message: 'کد تخفیف غیرفعال است' };
  if (new Date() > this.expiresAt) return { valid: false, message: 'کد تخفیف منقضی شده' };
  if (this.usedCount >= this.maxUses) return { valid: false, message: 'ظرفیت کد تخفیف تمام شده' };
  if (orderTotal < this.minOrder) return { valid: false, message: `حداقل مبلغ سفارش ${this.minOrder.toLocaleString()} تومان است` };
  if (userId && this.usedBy.includes(userId)) return { valid: false, message: 'شما قبلاً از این کد استفاده کرده‌اید' };
  return { valid: true };
};

CouponSchema.methods.calcDiscount = function (total) {
  if (this.type === 'percent') return Math.round((total * this.value) / 100);
  return Math.min(this.value, total);
};

module.exports = mongoose.model('Coupon', CouponSchema);
