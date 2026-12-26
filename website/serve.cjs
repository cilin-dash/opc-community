'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'dist');
const port = Number(process.env.OPC_DEMO_PORT || 8066);
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.webp':'image/webp', '.png':'image/png',
  '.txt':'text/plain; charset=utf-8',
};
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('OPC_DEMO_PORT 需要是 1024 至 65535 的端口');
if (!fs.existsSync(path.join(root,'index.html'))) throw new Error('请先运行 npm run build 生成 dist/index.html');
const rootPath = fs.realpathSync(root);
const server = http.createServer((req,res) => {
  if (!['GET','HEAD'].includes(req.method)) {
    res.writeHead(405,{Allow:'GET, HEAD'}).end();
    return;
  }
  let route;
  try { route = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname); }
  catch { res.writeHead(400).end(); return; }
  if (route === '/') route = '/index.html';
  if (!/^\/(?:[a-z0-9-]+\.html|(?:assets|data)\/[a-zA-Z0-9_.-]+\.[a-z0-9]+)$/.test(route)) {
    res.writeHead(404).end('Not found');
    return;
  }
  let file;
  try {
    file = fs.realpathSync(path.join(rootPath, route.slice(1)));
    if (!file.startsWith(rootPath + path.sep) || !fs.statSync(file).isFile()) throw new Error('not a site file');
  } catch { res.writeHead(404).end('Not found'); return; }
  res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream',
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
});
server.on('error', error => {
  if (error.code === 'EADDRINUSE') console.error('端口已被占用。请停止现有服务，或设置 OPC_DEMO_PORT 再启动。');
  else console.error(error.message);
  process.exitCode = 1;
});
server.listen(port,'127.0.0.1',() => console.log('本机预览 http://127.0.0.1:' + port + '/'));
