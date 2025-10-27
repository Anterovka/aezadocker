-- Создание администратора через SQLite
-- ВНИМАНИЕ: Пароль должен быть захеширован с помощью bcrypt!

-- Сначала нужно захешировать пароль 'admin123' с помощью bcrypt
-- Хеш для пароля 'admin123': $2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi

INSERT INTO users (username, email, password, isActive, createdAt) 
VALUES (
  'admin', 
  'admin@aeza.com', 
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 
  true, 
  datetime('now')
);

-- Проверка создания
SELECT id, username, email, isActive, createdAt FROM users WHERE username = 'admin';
