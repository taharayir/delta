const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const AddressSchema = new mongoose.Schema({
  title:    { type: String, required: true },
  province: { type: String, required: true },
  city:     { type: String, required: true },
  address:  { type: String, required: true },
  postalCode: { type: String },
  isDefault: { type: Boolean, default: false },
});

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: [true, 'نام الزامی است'], trim: true },
  email:    { type: String, required: [true, 'ایمیل الزامی است'], unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'ایمیل معتبر نیست'] },
  phone:    { type: String, match: [/^09[0-9]{9}$/, 'شماره موبایل معتبر نیست'] },
  password: { type: String, required: [true, 'رمز عبور الزامی است'], minlength: 6, select: false },
  role:     { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar:   { type: String, default: null },
  addresses: [AddressSchema],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
}, { timestamps: true });

// Hash password before save
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

module.exports = mongoose.model('User', UserSchema);
