// Простой скрипт для создания администратора через API
const https = require('http');

const data = JSON.stringify({
  password: 'admin123'
});

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/setup/create-admin',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = https.request(options, (res) => {
  console.log(`Статус: ${res.statusCode}`);
  
  let responseData = '';
  
  res.on('data', (chunk) => {
    responseData += chunk;
  });
  
  res.on('end', () => {
    console.log('Ответ сервера:', responseData);
    
    if (res.statusCode === 200 || res.statusCode === 201) {
      console.log('\n✅ Администратор создан успешно!');
      console.log('📧 Email: admin@aeza.com');
      console.log('🔑 Пароль: admin123');
      console.log('👤 Имя пользователя: admin');
    } else {
      console.log('\n❌ Ошибка при создании администратора');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Ошибка подключения:', error.message);
  console.log('\n💡 Убедитесь, что backend запущен на порту 3001');
  console.log('   Запустите: npm run start:dev');
});

req.write(data);
req.end();
