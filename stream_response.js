const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.argv[2];

// Зберігаємо правильний шлях до поточної папки, де тестер створить файли
const baseDir = process.cwd();

const server = http.createServer((req, res) => {
  // Створюємо об'єкт URL для зручного парсингу параметрів запиту
  // (Використовуємо фіктивний домен, бо нас цікавить лише шлях та параметри)
  const reqUrl = new URL(req.url, `http://localhost:${port}`);

  // Перевіряємо метод та маршрут
  if (req.method === 'GET' && reqUrl.pathname === '/file') {
    // Отримуємо значення параметра fileName (?fileName=...)
    const fileName = reqUrl.searchParams.get('fileName');

    // Якщо параметр відсутній - повертаємо 400
    if (!fileName) {
      res.writeHead(400);
      return res.end();
    }

    // Формуємо абсолютний шлях до файлу
    const filePath = path.join(baseDir, fileName);

    // Перевіряємо, чи існує файл на диску. Якщо ні - повертаємо 400
    if (!fs.existsSync(filePath)) {
      res.writeHead(400);
      return res.end();
    }

    // Встановлюємо статус 200 та необхідні заголовки
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8'
    });

    // Створюємо потік читання з файлу
    const readStream = fs.createReadStream(filePath);

    // Обробка помилок читання (на всякий випадок, щоб сервер не "впав")
    readStream.on('error', () => {
      res.end();
    });

    // Направляємо (pipe) потік з файлу прямо у HTTP-відповідь
    readStream.pipe(res);

  } else {
    // Якщо маршрут інший - 404
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);