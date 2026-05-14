const http = require('http');
const fs = require('fs');
const path = require('path');
const { Transform } = require('stream'); // Імпортуємо клас Transform

const port = process.argv[2];

// Запам'ятовуємо шлях до тимчасової папки тестера
const baseDir = process.cwd();

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${port}`);

  if (req.method === 'GET' && reqUrl.pathname === '/upper') {
    const fileName = reqUrl.searchParams.get('fileName');

    // Перевірка 1: чи передали параметр
    if (!fileName) {
      res.writeHead(400);
      return res.end();
    }

    const filePath = path.join(baseDir, fileName);

    // Перевірка 2: чи існує файл
    if (!fs.existsSync(filePath)) {
      res.writeHead(400);
      return res.end();
    }

    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });

    // Створюємо наш "трансформатор" тексту
    const upperCaseTransform = new Transform({
      transform(chunk, encoding, callback) {
        // Перетворюємо шматок даних (chunk) у рядок, робимо великими літерами
        // і проштовхуємо далі (this.push)
        this.push(chunk.toString().toUpperCase());
        
        // Сигналізуємо, що обробку цього шматка завершено
        callback();
      }
    });

    const readStream = fs.createReadStream(filePath);

    readStream.on('error', () => {
      res.end();
    });

    // Магія pipe: Файл -> Трансформатор -> Відповідь клієнту
    readStream.pipe(upperCaseTransform).pipe(res);

  } else {
    // Якщо прийшов запит на інший шлях
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);