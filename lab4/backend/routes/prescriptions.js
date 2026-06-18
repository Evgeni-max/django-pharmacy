const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Prescription = require('../models/Prescription');
const Medication = require('../models/Medication');
const { protect } = require('../middleware/auth');

// Получить все рецепты (только для авторизованных)
router.get('/', protect, async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ createdBy: req.user._id })
      .populate('medications.medication')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: prescriptions.length,
      data: prescriptions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Получить один рецепт (только для авторизованных)
router.get('/:id', protect, async (req, res) => {
  try {
    const prescription = await Prescription.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    }).populate('medications.medication');

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Рецепт не найден'
      });
    }

    res.json({
      success: true,
      data: prescription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Создать рецепт (только для авторизованных)
router.post('/', protect, [
  body('patientName')
    .trim()
    .notEmpty()
    .withMessage('Имя пациента обязательно')
    .isLength({ max: 100 })
    .withMessage('Имя не должно превышать 100 символов'),
  body('doctorName')
    .trim()
    .notEmpty()
    .withMessage('Имя врача обязательно')
    .isLength({ max: 100 })
    .withMessage('Имя врача не должно превышать 100 символов'),
  body('medications')
    .isArray({ min: 1 })
    .withMessage('Должен быть указан хотя бы один препарат'),
  body('medications.*.medication')
    .notEmpty()
    .withMessage('ID лекарства обязателен'),
  body('medications.*.dosage')
    .trim()
    .notEmpty()
    .withMessage('Дозировка обязательна'),
  body('medications.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Количество должно быть минимум 1'),
  body('expiryDate')
    .isISO8601()
    .withMessage('Некорректная дата')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    // Преобразование названий лекарств в ID
    const medicationsWithIds = [];
    for (const med of req.body.medications) {
      // Если передан ID (ObjectId формат), используем его
      // Если передан текст (название), ищем лекарство по названию
      let medicationId = med.medication;
      
      // Проверяем, является ли это ObjectId
      if (!mongoose.Types.ObjectId.isValid(medicationId)) {
        // Ищем лекарство по названию
        const medication = await Medication.findOne({ 
          name: { $regex: new RegExp(medicationId, 'i') } 
        });
        
        if (!medication) {
          return res.status(400).json({
            success: false,
            message: `Лекарство "${medicationId}" не найдено. Проверьте название.`
          });
        }
        
        medicationId = medication._id;
      }

      medicationsWithIds.push({
        medication: medicationId,
        dosage: med.dosage,
        quantity: med.quantity
      });
    }

    const prescriptionData = {
      patientName: req.body.patientName,
      doctorName: req.body.doctorName,
      medications: medicationsWithIds,
      expiryDate: req.body.expiryDate,
      createdBy: req.user._id
    };

    const prescription = await Prescription.create(prescriptionData);

    res.status(201).json({
      success: true,
      data: prescription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Обновить рецепт (только для авторизованных)
router.put('/:id', protect, [
  body('status')
    .optional()
    .isIn(['pending', 'verified', 'rejected', 'fulfilled'])
    .withMessage('Некорректный статус'),
  body('patientName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Имя не должно превышать 100 символов'),
  body('doctorName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Имя врача не должно превышать 100 символов'),
  body('medications')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Должен быть указан хотя бы один препарат')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const updateData = { ...req.body };

    // Если обновляются medications, преобразуем названия в ID
    if (req.body.medications && Array.isArray(req.body.medications)) {
      const medicationsWithIds = [];
      for (const med of req.body.medications) {
        // Если передан ID (ObjectId формат), используем его
        // Если передан текст (название), ищем лекарство по названию
        let medicationId = med.medication;
        
        // Проверяем, является ли это ObjectId
        if (!mongoose.Types.ObjectId.isValid(medicationId)) {
          // Ищем лекарство по названию
          const medication = await Medication.findOne({ 
            name: { $regex: new RegExp(medicationId, 'i') } 
          });
          
          if (!medication) {
            return res.status(400).json({
              success: false,
              message: `Лекарство "${medicationId}" не найдено. Проверьте название.`
            });
          }
          
          medicationId = medication._id;
        }

        medicationsWithIds.push({
          medication: medicationId,
          dosage: med.dosage,
          quantity: med.quantity
        });
      }
      updateData.medications = medicationsWithIds;
    }

    const prescription = await Prescription.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      updateData,
      { new: true, runValidators: true }
    ).populate('medications.medication');

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Рецепт не найден'
      });
    }

    res.json({
      success: true,
      data: prescription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Удалить рецепт (только для авторизованных)
router.delete('/:id', protect, async (req, res) => {
  try {
    const prescription = await Prescription.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Рецепт не найден'
      });
    }

    res.json({
      success: true,
      message: 'Рецепт удален'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
