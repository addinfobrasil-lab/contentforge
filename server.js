const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const NODE_ENV = process.env.NODE_ENV || 'development';

const mime = {'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css','.md':'text/markdown','.svg':'image/svg+xml','.ico':'image/x-icon'};

// === STRUCTURED LOGGING ===
const log = {
  info: (msg, meta) => console.log(JSON.stringify({ level: 'info', timestamp: new Date().toISOString(), message: msg, ...meta })),
  warn: (msg, meta) => console.warn(JSON.stringify({ level: 'warn', timestamp: new Date().toISOString(), message: msg, ...meta })),
  error: (msg, meta) => console.error(JSON.stringify({ level: 'error', timestamp: new Date().toISOString(), message: msg, ...meta })),
  debug: (msg, meta) => { if (NODE_ENV === 'development') console.log(JSON.stringify({ level: 'debug', timestamp: new Date().toISOString(), message: msg, ...meta })); },
};

// === RATE LIMITING ===
const rateLimit = new Map();
function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 60000;
  const maxRequests = 30;
  if (!rateLimit.has(ip)) rateLimit.set(ip, []);
  const requests = rateLimit.get(ip).filter(t => now - t < windowMs);
  if (requests.length >= maxRequests) return false;
  requests.push(now);
  rateLimit.set(ip, requests);
  return true;
}

// === CSRF PROTECTION ===
const csrfTokens = new Map();
function generateCSRFToken(sessionId) {
  const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
  csrfTokens.set(sessionId, token);
  return token;
}
function validateCSRFToken(sessionId, token) {
  const stored = csrfTokens.get(sessionId);
  if (!stored || stored !== token) return false;
  csrfTokens.delete(sessionId);
  return true;
}

// === SERVE STATIC ===
function serveStatic(res, filePath) {
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404, {'Content-Type':'text/plain'}); res.end('Not found'); return; }
    res.writeHead(200, {'Content-Type': mime[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff'});
    res.end(data);
  });
}

// === PROXY GEMINI ===
function proxyGemini(req, res) {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const key = req.headers['x-api-key'] || GEMINI_KEY;
    if (!key) { res.writeHead(400, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:'API key missing'})); return; }
    try { JSON.parse(body); } catch (e) { res.writeHead(400, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:'Invalid JSON'})); return; }
    const u = new URL('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + encodeURIComponent(key));
    const opts = { hostname: u.hostname, path: u.pathname + u.search, method: 'POST', headers: {'Content-Type': 'application/json'} };
    const proxy = https.request(opts, pres => {
      let data = '';
      pres.on('data', c => data += c);
      pres.on('end', () => {
        res.writeHead(pres.statusCode, {'Content-Type':'application/json','Access-Control-Allow-Origin':'*','X-Content-Type-Options':'nosniff'});
        res.end(data);
      });
    });
    proxy.on('error', e => { res.writeHead(500, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:e.message})); log.error('Proxy error', { error: e.message }); });
    proxy.write(body);
    proxy.end();
  });
}

// === ERROR TRACKING ===
function trackError(error, context) {
  log.error('ERROR_TRACKED', { error: error.message || error, context: context || {}, stack: error.stack });
}

process.on('uncaughtException', (err) => { trackError(err, { type: 'uncaughtException' }); });
process.on('unhandledRejection', (reason) => { trackError(reason, { type: 'unhandledRejection' }); });

// === GRACEFUL SHUTDOWN ===
let server;
function gracefulShutdown(signal) {
  log.info('Shutting down gracefully', { signal });
  if (server) {
    server.close(() => {
      log.info('Server closed');
      process.exit(0);
    });
    setTimeout(() => { log.warn('Forced shutdown'); process.exit(1); }, 10000);
  } else {
    process.exit(0);
  }
}
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// === HTTP SERVER ===
server = http.createServer((req, res) => {
  const ip = req.socket.remoteAddress;
  if (!checkRateLimit(ip)) { res.writeHead(429, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:'Too many requests'})); return; }
  
  // Security headers
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'");
  
  // HTTPS enforcement (in production)
  if (NODE_ENV === 'production' && req.headers['x-forwarded-proto'] !== 'https' && !req.socket.encrypted) {
    res.writeHead(301, { 'Location': 'https://' + req.headers.host + req.url });
    res.end();
    return;
  }
  
  if (req.method === 'OPTIONS') { res.writeHead(204, {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}); res.end(); return; }
  
  // Health check endpoint
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime(), environment: NODE_ENV }));
    return;
  }
  
  // CSRF token endpoint
  if (req.url === '/api/csrf-token' && req.method === 'GET') {
    const sessionId = req.headers['x-session-id'] || ip;
    const token = generateCSRFToken(sessionId);
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ csrfToken: token }));
    return;
  }
  
  if (req.url === '/api/gemini' && req.method === 'POST') { proxyGemini(req, res); return; }
  
  // Sanitize path to prevent traversal
  const parsedUrl = url.parse(req.url);
  let filePath = path.join(__dirname, parsedUrl.pathname === '/' ? '/index.html' : parsedUrl.pathname);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(__dirname))) { res.writeHead(403); res.end('Forbidden'); return; }
  serveStatic(res, resolved);
});

server.listen(PORT, () => {
  log.info('ContentForge server started', { port: PORT, environment: NODE_ENV });
}).on('error', (err) => {
  log.error('Server failed to start', { error: err.message, port: PORT });
  process.exit(1);
});

log.info('Server configured', { nodeEnv: NODE_ENV, port: PORT });
