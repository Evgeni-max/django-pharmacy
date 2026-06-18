# Лабораторная работа 4: React и Node.js/Express

## Описание
Веб-сайт аптеки с использованием Node.js(Express) для сервера и React для клиента.

## Структура проекта
- `backend/` - Node.js/Express сервер
- `frontend/` - React приложение

## Требования
- Node.js 16+
- MongoDB (локально или MongoDB Atlas)
- npm или yarn

## Установка и запуск

### 1. Настройка Backend

```bash
cd backend
npm install
```

Создайте файл `.env` на основе `.env.example`:
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pharmacy_lab4
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
SESSION_SECRET=your_session_secret
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
POE_API_KEY=your-poe-api-key
POE_API_URL=https://api.poe.com/v1/chat/completions
POE_MODEL=gpt-4-vision-preview
```

### Настройка MongoDB

У вас есть два варианта:

#### Вариант 1: MongoDB Atlas (рекомендуется, бесплатно)

1. Зарегистрируйтесь на https://www.mongodb.com/cloud/atlas/register
2. Создайте бесплатный кластер (M0 Sandbox)
3. Создайте пользователя базы данных (Database Access)
4. Добавьте IP адрес в Network Access (можно добавить `0.0.0.0/0` для всех IP)
5. Получите Connection String:
   - Нажмите "Connect" на кластере
   - Выберите "Connect your application"
   - Скопируйте строку подключения
   - Замените `<password>` на пароль пользователя
6. Обновите `MONGODB_URI` в `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/pharmacy_lab4?retryWrites=true&w=majority
   ```

#### Вариант 2: Локальная MongoDB

1. Установите MongoDB Community Server:
   - Скачайте с https://www.mongodb.com/try/download/community
   - Выберите Windows и установите
   - При установке выберите "Install MongoDB as a Service"

2. Проверьте, что MongoDB запущена:
   ```powershell
   Get-Service -Name MongoDB
   ```

3. Если сервис не запущен, запустите:
   ```powershell
   Start-Service -Name MongoDB
   ```

4. Или запустите MongoDB вручную:
   ```powershell
   # Найдите путь установки MongoDB (обычно C:\Program Files\MongoDB\Server\7.0\bin)
   # Запустите:
   mongod --dbpath "C:\data\db"
   ```

Заполните базу данных тестовыми данными:
```bash
npm run seed
```

Запустите сервер:
```bash
npm start
# или для разработки с автоперезагрузкой:
npm run dev
```

### 2. Настройка Frontend

```bash
cd frontend
npm install
npm start
```

Приложение откроется на `http://localhost:3000`

## Функциональность

### Для всех пользователей:
- Просмотр каталога лекарств
- Поиск и сортировка лекарств
- Просмотр детальной информации о лекарстве
- Регистрация и вход (логин/пароль или Google OAuth)

### Для авторизованных пользователей:
- CRUD операции с рецептами
- Сканирование и анализ рецептов (AI API)
- Создание и отслеживание заказов
- Просмотр профиля

### Для сотрудников:
- Управление инвентарем (классовый компонент DrugInventory)
- Управление заказами

## Модели данных

1. **User** - Пользователи (покупатели, сотрудники, администраторы)
2. **Medication** - Лекарственные препараты
3. **Prescription** - Рецепты
4. **Inventory** - Инвентарь/запасы
5. **Order** - Заказы

## React компоненты

### Функциональные компоненты:
- `Home` - главная страница (декларативная функция)
- `Catalog` - каталог лекарств (декларативная функция)
- `MedicationDetail` - детали лекарства (декларативная функция)
- `Login` - страница входа (декларативная функция)
- `Register` - страница регистрации (декларативная функция)
- `Profile` - профиль пользователя (декларативная функция)
- `Prescriptions` - список рецептов (декларативная функция)
- `Orders` - список заказов (декларативная функция)
- `Navbar` - навигация (стрелочная функция)
- `MedicationConsultant` - чат-консультация по медикаментам (стрелочная функция с useState)
- `DateTimeDisplay` - отображение времени (стрелочная функция с useEffect)
- `ProtectedRoute` - защищенный маршрут (декларативная функция)

### Классовые компоненты:
- `DrugInventory` - управление запасами (классовый компонент)

## Обработчики событий

1. `onClick` - клики по кнопкам и ссылкам
2. `onChange` - изменение полей ввода
3. `onSubmit` - отправка форм
4. `onFocus` - фокус на элементах
5. `onBlur` - потеря фокуса
6. `onMouseEnter/onMouseLeave` - наведение мыши (через CSS :hover)
7. `onKeyDown` - нажатие клавиш (в формах)

## Хуки React

- `useState` - управление состоянием
- `useEffect` - побочные эффекты и жизненный цикл
- `useContext` - контекст авторизации
- `useNavigate` - навигация (React Router)

## Асинхронность

1. **XMLHttpRequest** - отслеживание статуса доставки в компоненте Orders
2. **setTimeout** - автоскрытие уведомлений, имитация AI анализа
3. **Promise/async-await** - все API запросы через axios

## CSS особенности

- Flexbox/Grid layout для адаптивной верстки
- CSS transitions и animations
- Псевдоклассы (:hover, :focus, :active)
- Адаптивный дизайн (media queries)
- CSS variables для темизации
- Семантические классы

## AI API интеграция (POE API)

Компонент `MedicationConsultant` демонстрирует интеграцию с POE API для чат-консультации:
- Чат-интерфейс для консультаций по медикаментам
- Интеграция с POE API через API ключ
- Обработка истории сообщений для контекста
- Детальная обработка ошибок с понятными сообщениями

### Настройка POE API

1. Получите API ключ от POE
2. Добавьте в `.env` файл backend:
   ```
   POE_API_KEY=your-poe-api-key
   POE_API_URL=https://api.poe.com/v1/chat/completions  # опционально
   POE_MODEL=gpt-4  # опционально (можно использовать gpt-3.5-turbo)
   ```
3. Endpoint для чата: `POST /api/ai/chat` (требует авторизации)
4. Проверка ключа: см. `POE_API_CHECK.md`

## Валидация

- Клиентская валидация в React формах
- Серверная валидация через express-validator
- Проверка на обязательные поля, форматы, диапазоны значений

## Отображение времени

Компонент `DateTimeDisplay` показывает:
- Локальное время пользователя (с учетом таймзоны)
- UTC время
- Даты создания и изменения записей в обоих форматах
