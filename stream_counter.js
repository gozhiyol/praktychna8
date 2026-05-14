const http = require('http');

const port = process.argv[2];

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/count') {
    
    let bytes = 0;
    let chunks = 0;

    // Подія 'data' спрацьовує щоразу, коли приходить нова порція даних
    req.on('data', (chunk) => {
      chunks += 1;             // Збільшуємо лічильник чанків
      bytes += chunk.length;   // Додаємо кількість байтів у цьому чанку
    });

    // Подія 'end' спрацьовує, коли весь потік даних успішно отримано
    req.on('end', () => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      
      // Відправляємо зібрану статистику у вигляді JSON
      res.end(JSON.stringify({
        bytes: bytes,
        chunks: chunks
      }));
    });

    // На випадок переривання з'єднання або помилки
    req.on('error', () => {
      res.writeHead(500);
      res.end();
    });

  } else {
    // Якщо прийшов запит на інший шлях або метод
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);