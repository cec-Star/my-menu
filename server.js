// 本地预览：node server.js，默认仅监听本机 127.0.0.1:4173。
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
async function serve(req, res) {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const requested = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(__dirname, requested);
    if (!['index.html', 'styles.css', 'data.js', 'core.js', 'app.js'].includes(requested) && !/^assets\/dishes\/dish-\d+\.(jpg|png)$/.test(requested)) { res.writeHead(404); res.end('Not found'); return; }
    const data = await fs.readFile(file); res.writeHead(200, { 'Content-Type': types[path.extname(file)], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
}
if (require.main === module) http.createServer(serve).listen(4173, '127.0.0.1', () => console.log('Menu preview: http://127.0.0.1:4173'));
module.exports = serve;
