const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Medication = require('../models/Medication');
const Inventory = require('../models/Inventory');
const { protect } = require('../middleware/auth');

// Получить все заказы (только для авторизованных)
router.get('/', protect, async (req, res) => {
  try {
    const query = {};
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const orders = await Order.find(query)
      .populate('customer', 'username email')
      .populate('items.medication')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Получить один заказ
router.get('/:id', protect, async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const order = await Order.findOne(query)
      .populate('customer', 'username email')
      .populate('items.medication');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Заказ не найден'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Создать заказ (только для авторизованных)
router.post('/', protect, [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Должен быть указан хотя бы один товар'),
  body('items.*.medication')
    .notEmpty()
    .withMessage('ID лекарства обязателен'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Количество должно быть минимум 1'),
  body('deliveryAddress')
    .trim()
    .notEmpty()
    .withMessage('Адрес доставки обязателен')
    .isLength({ max: 500 })
    .withMessage('Адрес не должен превышать 500 символов'),
  body('deliveryMethod')
    .optional()
    .isIn(['pickup', 'courier', 'post'])
    .withMessage('Некорректный метод доставки')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { items, deliveryAddress, deliveryMethod } = req.body;

    // Проверка наличия товаров и расчет суммы
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const medication = await Medication.findById(item.medication);
      if (!medication) {
        return res.status(404).json({
          success: false,
          message: `Лекарство с ID ${item.medication} не найдено`
        });
      }

      // Проверка наличия на складе
      const inventory = await Inventory.findOne({ medication: item.medication });
      if (!inventory || inventory.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Недостаточно товара ${medication.name} на складе`
        });
      }

      const itemTotal = medication.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        medication: medication._id,
        quantity: item.quantity,
        price: medication.price
      });
    }

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      deliveryMethod: deliveryMethod || 'pickup'
    });

    // Обновление инвентаря
    for (const item of items) {
      await Inventory.findOneAndUpdate(
        { medication: item.medication },
        { $inc: { quantity: -item.quantity } }
      );
    }

    await order.populate('items.medication');

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Обновить заказ
router.put('/:id', protect, [
  body('status')
    .optional()
    .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Некорректный статус'),
  body('deliveryStatus')
    .optional()
    .isIn(['preparing', 'in_transit', 'out_for_delivery', 'delivered', 'failed'])
    .withMessage('Некорректный статус доставки')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const query = { _id: req.params.id };
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const order = await Order.findOneAndUpdate(
      query,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('customer', 'username email')
      .populate('items.medication');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Заказ не найден'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Удалить заказ
router.delete('/:id', protect, async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const order = await Order.findOneAndDelete(query);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Заказ не найден'
      });
    }

    res.json({
      success: true,
      message: 'Заказ удален'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;

