const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.argv[2];
const baseDir = process.cwd();

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${port}`);

  if (req.method === 'GET' && reqUrl.pathname === '/missing-file') {
    const fileName = reqUrl.searchParams.get('fileName');

    if (!fileName) {
      res.writeHead(400);
      return res.end('Bad Request');
    }

    const filePath = path.join(baseDir, fileName);
    const readStream = fs.createReadStream(filePath);

    // Спрощений обробник помилок
    readStream.on('error', (err) => {
      // Головне - не передавати err.message клієнту!
      res.writeHead(500);
      res.end('Internal Server Error'); 
    });

    readStream.pipe(res);

  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(port);