const express = require('express');
const router = express.Router();
const { body, validationResult, query } = require('express-validator');
const Medication = require('../models/Medication');
const { protect } = require('../middleware/auth');

// Получить все лекарства (доступно всем, но с ограничениями для неавторизованных)
router.get('/', [
  query('search').optional().trim(),
  query('category').optional().isIn(['antibiotic', 'painkiller', 'vitamin', 'antiviral', 'antihistamine', 'other']),
  query('sortBy').optional().isIn(['name', 'price', 'createdAt']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      search,
      category,
      sortBy = 'name',
      sortOrder = 'asc',
      page = 1,
      limit = 10
    } = req.query;

    // Построение запроса
    const query = {};
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (category) {
      query.category = category;
    }

    // Сортировка
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Пагинация
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const medications = await Medication.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Medication.countDocuments(query);

    res.json({
      success: true,
      count: medications.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: medications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Получить одно лекарство (доступно всем)
router.get('/:id', async (req, res) => {
  try {
    const medication = await Medication.findById(req.params.id);
    
    if (!medication) {
      return res.status(404).json({
        success: false,
        message: 'Лекарство не найдено'
      });
    }

    res.json({
      success: true,
      data: medication
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Создать лекарство (только для авторизованных)
router.post('/', protect, [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Название обязательно')
    .isLength({ max: 200 })
    .withMessage('Название не должно превышать 200 символов'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Описание обязательно')
    .isLength({ max: 2000 })
    .withMessage('Описание не должно превышать 2000 символов'),
  body('category')
    .isIn(['antibiotic', 'painkiller', 'vitamin', 'antiviral', 'antihistamine', 'other'])
    .withMessage('Некорректная категория'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Цена должна быть положительным числом'),
  body('manufacturer')
    .trim()
    .notEmpty()
    .withMessage('Производитель обязателен')
    .isLength({ max: 100 })
    .withMessage('Название производителя не должно превышать 100 символов'),
  body('expiryDate')
    .isISO8601()
    .withMessage('Некорректная дата'),
  body('stockQuantity')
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

    const medication = await Medication.create(req.body);

    res.status(201).json({
      success: true,
      data: medication
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Обновить лекарство (только для авторизованных)
router.put('/:id', protect, [
  body('name')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Название не должно превышать 200 символов'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Цена должна быть положительным числом'),
  body('stockQuantity')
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

    const medication = await Medication.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: 'Лекарство не найдено'
      });
    }

    res.json({
      success: true,
      data: medication
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Удалить лекарство (только для авторизованных)
router.delete('/:id', protect, async (req, res) => {
  try {
    const medication = await Medication.findByIdAndDelete(req.params.id);

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: 'Лекарство не найдено'
      });
    }

    res.json({
      success: true,
      message: 'Лекарство удалено'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

