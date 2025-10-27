# AEZA Backend

Backend для архитектурного инструмента AEZA на базе NestJS.

## Установка

```bash
npm install
```

## Запуск

```bash
# Разработка
npm run start:dev

# Продакшн
npm run build
npm run start:prod
```

## API Endpoints

### Авторизация

#### Регистрация
POST `/auth/register`
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

#### Авторизация
POST `/auth/login`
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Профиль (требует JWT токен)
GET `/auth/profile`
Headers: `Authorization: Bearer <token>`

### Проекты (требует JWT токен)

#### Создать проект
POST `/projects`
Headers: `Authorization: Bearer <token>`
```json
{
  "name": "Мой проект",
  "description": "Описание проекта",
  "schema": "{\"blocks\":[...],\"connections\":[...]}"
}
```

#### Получить все проекты пользователя
GET `/projects`
Headers: `Authorization: Bearer <token>`

#### Получить проект по ID
GET `/projects/:id`
Headers: `Authorization: Bearer <token>`

#### Обновить проект
PATCH `/projects/:id`
Headers: `Authorization: Bearer <token>`
```json
{
  "name": "Обновленное название",
  "schema": "{\"blocks\":[...],\"connections\":[...]}"
}
```

#### Удалить проект
DELETE `/projects/:id`
Headers: `Authorization: Bearer <token>`

## База данных

Используется SQLite. База данных создается автоматически при первом запуске.

## Безопасность

- JWT токены для аутентификации
- bcrypt для хеширования паролей
- Валидация данных через class-validator
- CORS настроен для localhost:3000

## Важно

В продакшене обязательно измените:
- JWT секретный ключ в `auth.module.ts` и `jwt.strategy.ts`
- Настройки базы данных
- CORS настройки

