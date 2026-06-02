const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String, required: true },
  emoji:    { type: String },
  price:    { type: Number, required: true },
  qty:      { type: Number, required: true, default: 1 },
});

const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [OrderItemSchema],
  shippingAddress: {
    title:      { type: String },
    province:   { type: String, required: true },
    city:       { type: String, required: true },
    address:    { type: String, required: true },
    postalCode: { type: String },
    phone:      { type: String, required: true },
  },
  paymentMethod: { type: String, default: 'zarinpal' },
  paymentResult: {
    refId:      { type: String },
    authority:  { type: String },
    status:     { type: String },
    paidAt:     { type: Date },
  },
  itemsPrice:    { type: Number, required: true, default: 0 },
  shippingPrice: { type: Number, required: true, default: 0 },
  discountAmount:{ type: Number, default: 0 },
  totalPrice:    { type: Number, required: true, default: 0 },
  couponCode:    { type: String, default: null },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipping', 'delivered', 'cancelled'],
    default: 'pending',
  },
  isPaid:      { type: Boolean, default: false },
  isDelivered: { type: Boolean, default: false },
  deliveredAt: { type: Date },
  trackingCode:{ type: String, default: null },
  notes:       { type: String, default: null },
}, { timestamps: true });

// Auto order number
OrderSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `DLT-${String(count + 1001).padStart(4, '0')}`;
  }
  next();
});

OrderSchema.add({ orderNumber: { type: String, unique: true } });

module.exports = mongoose.model('Order', OrderSchema);
