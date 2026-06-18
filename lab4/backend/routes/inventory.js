const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Inventory = require('../models/Inventory');
const Medication = require('../models/Medication');
const { protect, authorize } = require('../middleware/auth');

// Получить весь инвентарь (только для авторизованных сотрудников)
router.get('/', protect, authorize('employee', 'admin'), async (req, res) => {
  try {
    const inventories = await Inventory.find()
      .populate('medication')
      .sort({ quantity: 1 });

    res.json({
      success: true,
      count: inventories.length,
      data: inventories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Получить один элемент инвентаря
router.get('/:id', protect, authorize('employee', 'admin'), async (req, res) => {
  try {
    const inventory = await Inventory.findById(req.params.id)
      .populate('medication');

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Элемент инвентаря не найден'
      });
    }

    res.json({
      success: true,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Создать элемент инвентаря
router.post('/', protect, authorize('employee', 'admin'), [
  body('medication')
    .notEmpty()
    .withMessage('Лекарство обязательно'),
  body('quantity')
    .isInt({ min: 0 })
    .withMessage('Количество должно быть неотрицательным целым числом'),
  body('minThreshold')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Минимальный порог должен быть неотрицательным'),
  body('maxThreshold')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Максимальный порог должен быть неотрицательным'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Местоположение обязательно')
    .isLength({ max: 100 })
    .withMessage('Местоположение не должно превышать 100 символов')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const inventory = await Inventory.create(req.body);
    await inventory.populate('medication');

    res.status(201).json({
      success: true,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Обновить элемент инвентаря
router.put('/:id', protect, authorize('employee', 'admin'), [
  body('quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Количество должно быть неотрицательным целым числом')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    if (req.body.quantity !== undefined) {
      req.body.lastChecked = new Date();
    }

    const inventory = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('medication');

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Элемент инвентаря не найден'
      });
    }

    res.json({
      success: true,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Удалить элемент инвентаря
router.delete('/:id', protect, authorize('employee', 'admin'), async (req, res) => {
  try {
    const inventory = await Inventory.findByIdAndDelete(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Элемент инвентаря не найден'
      });
    }

    res.json({
      success: true,
      message: 'Элемент инвентаря удален'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

