const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true,
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0,
  },
  minOrderValue: {
    type: Number,
    default: 0,
  },
  maxDiscount: {
    type: Number,
    default: null, // cap for percentage discounts
  },
  usageLimit: {
    type: Number,
    default: null, // null = unlimited
  },
  usedCount: {
    type: Number,
    default: 0,
  },
  validFrom: {
    type: Date,
    default: Date.now,
  },
  validUntil: {
    type: Date,
    default: null,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: { type: Date, default: Date.now },
});

couponSchema.methods.apply = function (subtotal) {
  if (!this.isActive) throw new Error('Coupon is inactive');
  if (this.validUntil && new Date() > this.validUntil) throw new Error('Coupon has expired');
  if (this.usageLimit && this.usedCount >= this.usageLimit) throw new Error('Coupon usage limit reached');
  if (subtotal < this.minOrderValue) throw new Error(`Minimum order value for this coupon is ₹${this.minOrderValue}`);

  let discount = 0;
  if (this.discountType === 'percentage') {
    discount = (subtotal * this.discountValue) / 100;
    if (this.maxDiscount) discount = Math.min(discount, this.maxDiscount);
  } else {
    discount = Math.min(this.discountValue, subtotal);
  }
  return Math.round(discount);
};

module.exports = mongoose.model('Coupon', couponSchema);
