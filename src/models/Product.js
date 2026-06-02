const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    { type: String, required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'نام محصول الزامی است'], trim: true },
  slug:        { type: String, unique: true },
  description: { type: String, required: [true, 'توضیحات الزامی است'] },
  brand:       { type: String, required: true },
  category:    { type: String, required: true, enum: ['blender','kettle','toaster','iron','vacuum','coffee','fan','scale','sandwich','hairdryer','shaver','steamer'] },
  price:       { type: Number, required: true, min: 0 },
  oldPrice:    { type: Number, default: null },
  countInStock:{ type: Number, required: true, default: 0 },
  images:      [{ type: String }],
  emoji:       { type: String, default: '📦' },
  features:    [{ type: String }],
  warranty:    { type: String, default: '۱ ساله' },
  badge:       { type: String, enum: ['new', 'sale', 'hot', null], default: null },
  isActive:    { type: Boolean, default: true },
  reviews:     [ReviewSchema],
  rating:      { type: Number, default: 0 },
  numReviews:  { type: Number, default: 0 },
}, { timestamps: true });

// Auto-generate slug
ProductSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.replace(/\s+/g, '-').toLowerCase() + '-' + Date.now();
  }
  next();
});

// Update rating on review change
ProductSchema.methods.updateRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.numReviews = 0;
  } else {
    this.rating = this.reviews.reduce((acc, r) => acc + r.rating, 0) / this.reviews.length;
    this.numReviews = this.reviews.length;
  }
};

module.exports = mongoose.model('Product', ProductSchema);
