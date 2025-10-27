# Создание администратора

## Способ 1: Через API (рекомендуется)

1. **Запустите backend**:
   ```bash
   cd backend
   npm run start:dev
   ```

2. **В новом терминале запустите скрипт**:
   ```bash
   node create-admin-api.js
   ```

## Способ 2: Через curl/Postman

**POST запрос**:
- URL: `http://localhost:3001/setup/create-admin`
- Method: `POST`
- Headers: `Content-Type: application/json`
- Body:
  ```json
  {
    "password": "admin123"
  }
  ```

## Способ 3: Через браузер (если есть фронтенд)

Создайте простую HTML страницу для создания администратора.

## Способ 4: Прямо в SQLite

1. Откройте базу данных:
   ```bash
   sqlite3 database.db
   ```

2. Выполните SQL:
   ```sql
   INSERT INTO users (username, email, password, isActive, createdAt) 
   VALUES (
     'admin', 
     'admin@aeza.com', 
     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
     true, 
     datetime('now')
   );
   ```

## Данные для входа

- **Email**: `admin@aeza.com`
- **Пароль**: `admin123`
- **Имя пользователя**: `admin`

## Важно

- Измените пароль после первого входа
- Удалите SetupModule из продакшена
- Используйте сложный пароль в реальном проекте
