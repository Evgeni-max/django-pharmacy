const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  medication: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medication',
    required: [true, 'Лекарство обязательно'],
    unique: true
  },
  quantity: {
    type: Number,
    required: [true, 'Количество обязательно'],
    min: [0, 'Количество не может быть отрицательным']
  },
  minThreshold: {
    type: Number,
    required: [true, 'Минимальный порог обязателен'],
    min: [0, 'Минимальный порог не может быть отрицательным'],
    default: 10
  },
  maxThreshold: {
    type: Number,
    required: [true, 'Максимальный порог обязателен'],
    min: [0, 'Максимальный порог не может быть отрицательным'],
    default: 1000
  },
  location: {
    type: String,
    required: [true, 'Местоположение обязательно'],
    maxlength: [100, 'Местоположение не должно превышать 100 символов']
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  },
  lastChecked: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: [500, 'Заметки не должны превышать 500 символов']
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
inventorySchema.index({ medication: 1 });
inventorySchema.index({ quantity: 1 });

// Виртуальное поле для статуса запасов
inventorySchema.virtual('status').get(function() {
  if (this.quantity === 0) return 'out_of_stock';
  if (this.quantity <= this.minThreshold) return 'low_stock';
  if (this.quantity >= this.maxThreshold) return 'overstock';
  return 'normal';
});

module.exports = mongoose.model('Inventory', inventorySchema);

