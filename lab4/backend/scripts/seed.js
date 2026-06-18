const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Medication = require('../models/Medication');
const Inventory = require('../models/Inventory');

dotenv.config();

const medications = [
  {
    name: 'Парацетамол',
    description: 'Жаропонижающее и обезболивающее средство',
    category: 'painkiller',
    price: 15.50,
    prescriptionRequired: false,
    manufacturer: 'Белмедпрепараты',
    expiryDate: new Date('2025-12-31'),
    stockQuantity: 150
  },
  {
    name: 'Ибупрофен',
    description: 'Противовоспалительное и обезболивающее средство',
    category: 'painkiller',
    price: 22.30,
    prescriptionRequired: false,
    manufacturer: 'Белмедпрепараты',
    expiryDate: new Date('2025-11-30'),
    stockQuantity: 120
  },
  {
    name: 'Амоксициллин',
    description: 'Антибиотик широкого спектра действия',
    category: 'antibiotic',
    price: 45.80,
    prescriptionRequired: true,
    manufacturer: 'Синтез',
    expiryDate: new Date('2026-01-15'),
    stockQuantity: 80
  },
  {
    name: 'Азитромицин',
    description: 'Антибиотик-макролид',
    category: 'antibiotic',
    price: 52.40,
    prescriptionRequired: true,
    manufacturer: 'Тева',
    expiryDate: new Date('2025-10-20'),
    stockQuantity: 65
  },
  {
    name: 'Витамин D3',
    description: 'Витамин для укрепления костей и иммунитета',
    category: 'vitamin',
    price: 18.90,
    prescriptionRequired: false,
    manufacturer: 'Солгар',
    expiryDate: new Date('2026-03-31'),
    stockQuantity: 200
  },
  {
    name: 'Аскорбиновая кислота',
    description: 'Витамин C для поддержки иммунитета',
    category: 'vitamin',
    price: 12.50,
    prescriptionRequired: false,
    manufacturer: 'Белмедпрепараты',
    expiryDate: new Date('2025-12-31'),
    stockQuantity: 300
  },
  {
    name: 'Арбидол',
    description: 'Противовирусное средство',
    category: 'antiviral',
    price: 38.70,
    prescriptionRequired: false,
    manufacturer: 'Фармстандарт',
    expiryDate: new Date('2025-09-30'),
    stockQuantity: 95
  },
  {
    name: 'Ингавирин',
    description: 'Противовирусный препарат',
    category: 'antiviral',
    price: 42.60,
    prescriptionRequired: false,
    manufacturer: 'Валента Фарм',
    expiryDate: new Date('2025-11-15'),
    stockQuantity: 75
  },
  {
    name: 'Супрастин',
    description: 'Антигистаминное средство',
    category: 'antihistamine',
    price: 28.40,
    prescriptionRequired: false,
    manufacturer: 'Эгис',
    expiryDate: new Date('2026-02-28'),
    stockQuantity: 110
  },
  {
    name: 'Цетрин',
    description: 'Антигистаминный препарат второго поколения',
    category: 'antihistamine',
    price: 35.20,
    prescriptionRequired: false,
    manufacturer: 'Д-р Реддис',
    expiryDate: new Date('2025-12-31'),
    stockQuantity: 130
  },
  {
    name: 'Нурофен',
    description: 'Обезболивающее и жаропонижающее',
    category: 'painkiller',
    price: 31.50,
    prescriptionRequired: false,
    manufacturer: 'Рекитт Бенкизер',
    expiryDate: new Date('2026-01-20'),
    stockQuantity: 140
  },
  {
    name: 'Аспирин',
    description: 'Жаропонижающее, обезболивающее, противовоспалительное',
    category: 'painkiller',
    price: 14.80,
    prescriptionRequired: false,
    manufacturer: 'Байер',
    expiryDate: new Date('2025-12-31'),
    stockQuantity: 180
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmacy_lab4');
    console.log('Подключено к MongoDB');

    // Очистка существующих данных
    await Medication.deleteMany({});
    await Inventory.deleteMany({});
    console.log('Существующие данные удалены');

    // Создание лекарств
    const createdMedications = await Medication.insertMany(medications);
    console.log(`Создано ${createdMedications.length} лекарств`);

    // Создание инвентаря
    const inventoryItems = createdMedications.map(med => ({
      medication: med._id,
      quantity: med.stockQuantity,
      minThreshold: 10,
      maxThreshold: 1000,
      location: `Склад-${Math.floor(Math.random() * 3) + 1}`
    }));

    await Inventory.insertMany(inventoryItems);
    console.log(`Создано ${inventoryItems.length} элементов инвентаря`);

    console.log('База данных заполнена!');
    process.exit(0);
  } catch (error) {
    console.error('Ошибка заполнения базы данных:', error);
    process.exit(1);
  }
}

seed();

