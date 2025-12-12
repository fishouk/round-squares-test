# The Last of Guss - Backend

## Установка

```bash
npm install
```

## Настройка

Создайте файл `.env` на основе `.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/the_last_of_guss?schema=public"
JWT_SECRET="your-secret-key"
ROUND_DURATION=60
COOLDOWN_DURATION=30
PORT=3000
```

## База данных

```bash
# Генерация Prisma Client
npm run prisma:generate

# Применение миграций
npm run prisma:migrate
```

## Запуск

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## API Endpoints

### Аутентификация

- `POST /api/auth/login` - Вход/регистрация пользователя

### Раунды

- `GET /api/rounds` - Получить список раундов
- `POST /api/rounds` - Создать раунд (только для админа)
- `GET /api/rounds/:id` - Получить информацию о раунде

### Тапы

- `POST /api/rounds/:roundId/tap` - Тап по гусю


