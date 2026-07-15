const http = require('http');
const fs   = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data', 'state.json');
const PORT      = 3001;

// Garante que a pasta data existe
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

// Inicializa arquivo se não existir
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, '{}', 'utf8');
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const server = http.createServer((req, res) => {
  const headers = CORS_HEADERS;

  // Preflight CORS
  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  // GET /state — devolve o estado salvo
  if (req.method === 'GET' && req.url === '/state') {
    try {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      res.writeHead(200, { ...headers, 'Content-Type': 'application/json' });
      res.end(data);
    } catch (e) {
      res.writeHead(500, headers);
      res.end(JSON.stringify({ error: 'read error' }));
    }
    return;
  }

  // POST /state — salva o estado recebido
  if (req.method === 'POST' && req.url === '/state') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        // Valida que é um JSON válido antes de salvar
        const parsed = JSON.parse(body);
        if (typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('invalid');
        fs.writeFileSync(DATA_FILE, JSON.stringify(parsed), 'utf8');
        res.writeHead(200, { ...headers, 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(400, headers);
        res.end(JSON.stringify({ error: 'invalid JSON' }));
      }
    });
    return;
  }

  // Qualquer outra rota
  res.writeHead(404, headers);
  res.end(JSON.stringify({ error: 'not found' }));
});

server.listen(PORT, () => {
  console.log(`[figurinhas-api] Rodando na porta ${PORT}`);
});
