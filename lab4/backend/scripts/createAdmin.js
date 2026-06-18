const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmacy_lab4');
    console.log('Подключено к MongoDB');

    const adminData = {
      username: 'admin',
      email: 'admin@pharmacy.com',
      password: 'admin123',
      role: 'admin'
    };

    // Проверка существования админа
    const existingAdmin = await User.findOne({ 
      $or: [{ username: adminData.username }, { email: adminData.email }] 
    });

    if (existingAdmin) {
      // Обновление роли существующего пользователя
      existingAdmin.role = 'admin';
      existingAdmin.password = adminData.password;
      await existingAdmin.save();
      console.log('Роль администратора установлена для существующего пользователя');
    } else {
      // Создание нового админа
      const admin = await User.create(adminData);
      console.log('Администратор создан:');
      console.log(`  Username: ${admin.username}`);
      console.log(`  Email: ${admin.email}`);
      console.log(`  Password: ${adminData.password}`);
      console.log(`  Role: ${admin.role}`);
    }

    console.log('\nВы можете войти с этими данными:');
    console.log('Email: admin@pharmacy.com');
    console.log('Password: admin123');

    process.exit(0);
  } catch (error) {
    console.error('Ошибка создания администратора:', error);
    process.exit(1);
  }
}

createAdmin();

