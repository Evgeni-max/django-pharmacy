const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Название лекарства обязательно'],
    trim: true,
    maxlength: [200, 'Название не должно превышать 200 символов']
  },
  description: {
    type: String,
    required: [true, 'Описание обязательно'],
    maxlength: [2000, 'Описание не должно превышать 2000 символов']
  },
  category: {
    type: String,
    required: [true, 'Категория обязательна'],
    enum: ['antibiotic', 'painkiller', 'vitamin', 'antiviral', 'antihistamine', 'other'],
    default: 'other'
  },
  price: {
    type: Number,
    required: [true, 'Цена обязательна'],
    min: [0, 'Цена не может быть отрицательной']
  },
  prescriptionRequired: {
    type: Boolean,
    default: false
  },
  manufacturer: {
    type: String,
    required: [true, 'Производитель обязателен'],
    maxlength: [100, 'Название производителя не должно превышать 100 символов']
  },
  expiryDate: {
    type: Date,
    required: [true, 'Срок годности обязателен']
  },
  stockQuantity: {
    type: Number,
    required: [true, 'Количество на складе обязательно'],
    min: [0, 'Количество не может быть отрицательным']
  },
  imageUrl: {
    type: String,
    default: ''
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

// Индексы для поиска
medicationSchema.index({ name: 'text', description: 'text' });
medicationSchema.index({ category: 1 });
medicationSchema.index({ price: 1 });

module.exports = mongoose.model('Medication', medicationSchema);

