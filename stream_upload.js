const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.argv[2];

// Запам'ятовуємо абсолютний шлях для збереження файлу
// поки ми ще знаходимося в правильній (тимчасовій) папці тестера
const targetFile = path.join(process.cwd(), 'upload.txt');

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/upload') {
    
    // Створюємо потік запису (Writable Stream) для файлу
    const writeStream = fs.createWriteStream(targetFile);

    // Направляємо потік даних із HTTP-запиту ПРЯМО у файл
    req.pipe(writeStream);

    // Слухаємо подію 'finish' на потоці запису, щоб дізнатися, коли файл повністю збережено
    writeStream.on('finish', () => {
      res.writeHead(200);
      res.end();
    });

    // На випадок непередбаченої помилки запису
    writeStream.on('error', (err) => {
      res.writeHead(500);
      res.end();
    });

  } else {
    // Для будь-яких інших маршрутів чи методів повертаємо 404
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);