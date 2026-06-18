const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  patientName: {
    type: String,
    required: [true, 'Имя пациента обязательно'],
    trim: true,
    maxlength: [100, 'Имя не должно превышать 100 символов']
  },
  doctorName: {
    type: String,
    required: [true, 'Имя врача обязательно'],
    trim: true,
    maxlength: [100, 'Имя врача не должно превышать 100 символов']
  },
  medications: [{
    medication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medication',
      required: true
    },
    dosage: {
      type: String,
      required: true,
      maxlength: [200, 'Дозировка не должна превышать 200 символов']
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Количество должно быть минимум 1']
    }
  }],
  issueDate: {
    type: Date,
    required: [true, 'Дата выписки обязательна'],
    default: Date.now
  },
  expiryDate: {
    type: Date,
    required: [true, 'Срок действия рецепта обязателен']
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'fulfilled'],
    default: 'pending'
  },
  imageUrl: {
    type: String,
    default: ''
  },
  aiAnalysis: {
    type: {
      confidence: Number,
      medications: [String],
      doctorName: String,
      issueDate: Date
    },
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
prescriptionSchema.index({ createdBy: 1 });
prescriptionSchema.index({ status: 1 });
prescriptionSchema.index({ issueDate: -1 });

module.exports = mongoose.model('Prescription', prescriptionSchema);

