const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Покупатель обязателен']
  },
  items: [{
    medication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medication',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Количество должно быть минимум 1']
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Цена не может быть отрицательной']
    }
  }],
  totalAmount: {
    type: Number,
    required: [true, 'Общая сумма обязательна'],
    min: [0, 'Сумма не может быть отрицательной']
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  deliveryAddress: {
    type: String,
    required: [true, 'Адрес доставки обязателен'],
    maxlength: [500, 'Адрес не должен превышать 500 символов']
  },
  deliveryMethod: {
    type: String,
    enum: ['pickup', 'courier', 'post'],
    default: 'pickup'
  },
  trackingNumber: {
    type: String,
    default: ''
  },
  deliveryStatus: {
    type: String,
    enum: ['preparing', 'in_transit', 'out_for_delivery', 'delivered', 'failed'],
    default: 'preparing'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Индексы
orderSchema.index({ customer: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);

