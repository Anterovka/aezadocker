const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

async function createAdmin() {
  const dbPath = path.join(__dirname, 'database.db');
  
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
        reject(err);
        return;
      }
      console.log('Подключение к SQLite базе данных установлено.');
    });

    // Проверяем, существует ли уже администратор
    db.get(
      "SELECT * FROM users WHERE username = 'admin' OR email = 'admin@aeza.com'",
      (err, row) => {
        if (err) {
          console.error('Ошибка при проверке существующего администратора:', err.message);
          reject(err);
          return;
        }

        if (row) {
          console.log('Администратор уже существует!');
          console.log('Логин:', row.email);
          console.log('Имя пользователя:', row.username);
          db.close();
          resolve();
          return;
        }

        // Хешируем пароль
        const password = 'admin1';
        bcrypt.hash(password, 10, (err, hashedPassword) => {
          if (err) {
            console.error('Ошибка при хешировании пароля:', err.message);
            reject(err);
            return;
          }

          // Создаем администратора
          const sql = `INSERT INTO users (username, email, password, isActive, createdAt) 
                       VALUES (?, ?, ?, ?, ?)`;
          
          const values = [
            'admin1',
            'admin@aeza.com',
            hashedPassword,
            true,
            new Date().toISOString()
          ];

          db.run(sql, values, function(err) {
            if (err) {
              console.error('Ошибка при создании администратора:', err.message);
              reject(err);
              return;
            }

            console.log('Администратор создан успешно!');
            console.log('Логин: admin1@aeza.com');
            console.log('Пароль: admin123');
            console.log('Имя пользователя: admin');
            console.log('ID:', this.lastID);

            db.close();
            resolve();
          });
        });
      }
    );
  });
}

createAdmin()
  .then(() => {
    console.log('Скрипт завершен успешно.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Ошибка выполнения скрипта:', error);
    process.exit(1);
  });