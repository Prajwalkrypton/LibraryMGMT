const path = require('path');
require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const app = express();
const http = require('http');
const httpProxy = require('http-proxy');
const cors = require('cors');

const proxy = httpProxy.createProxyServer({ changeOrigin: true, preserveHeaderKeyCase: true });

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-demo-role'],
}));
app.options('*', cors());

// NOTE: Do NOT use express.json() globally as it consumes the request body stream and breaks proxying!

const verifyToken = require('../shared/middleware/verifyToken');
const authorizeRole = require('../shared/middleware/authorizeRole');

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:5001';
const BOOK_SERVICE_URL = process.env.BOOK_SERVICE_URL || 'http://localhost:5002';
const BORROW_SERVICE_URL = process.env.BORROW_SERVICE_URL || 'http://localhost:5003';

// Prevent gateway from crashing on proxy errors
proxy.on('error', (err, req, res) => {
  console.error('Proxy error:', err.message);
  if (!res.headersSent) {
    res.status(502).json({ message: 'Service unavailable' });
  }
});

// Live health check aggregating all microservices
app.get('/health', async (req, res) => {
  const checkService = async (name, url) => {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2000);
      const r = await fetch(`${url}/health`, { signal: controller.signal });
      clearTimeout(timer);
      const data = await r.json().catch(() => ({}));
      return { name, status: r.ok ? 'online' : 'degraded', latencyMs: Date.now() - start, ...data };
    } catch (err) {
      return { name, status: 'offline', latencyMs: null, error: err?.cause?.code || err?.message || 'unreachable' };
    }
  };

  const [auth, book, borrow] = await Promise.all([
    checkService('Auth Service', AUTH_SERVICE_URL),
    checkService('Book Service', BOOK_SERVICE_URL),
    checkService('Borrow Service', BORROW_SERVICE_URL),
  ]);

  res.json({
    gateway: { name: 'API Gateway', status: 'online', port: process.env.PORT || 4000 },
    services: [auth, book, borrow],
  });
});

function relayAuth(req, res) {
  const targetUrl = new URL(AUTH_SERVICE_URL);
  const chunks = [];

  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const payload = Buffer.concat(chunks);
    const forwardHeaders = { ...req.headers };
    delete forwardHeaders.host;
    delete forwardHeaders.connection;
    forwardHeaders['content-length'] = payload.length;

    const options = {
      hostname: targetUrl.hostname,
      port: targetUrl.port || 3000,
      path: req.originalUrl.replace(/^\/auth/, '') || '/',
      method: req.method,
      headers: forwardHeaders,
    };

    const upstream = http.request(options, (response) => {
      res.writeHead(response.statusCode || 502, response.headers);
      response.pipe(res);
    });

    upstream.on('error', (err) => {
      console.error('Upstream error:', err);
      if (!res.headersSent) {
        res.status(502).json({ message: 'Auth service unavailable' });
      }
    });

    if (payload.length > 0) {
      upstream.write(payload);
    }

    upstream.end();
  });
}

// Auth routes — no token needed
app.use('/auth', relayAuth);

// Get all books — member + librarian
app.get('/books', verifyToken, authorizeRole('member', 'librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

// Search books — member + librarian
app.get('/books/search', verifyToken, authorizeRole('member', 'librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

// Get one book — member + librarian
app.get('/books/:bookId', verifyToken, authorizeRole('member', 'librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

// Add book — librarian only
app.post('/books', verifyToken, authorizeRole('librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

// Edit book — librarian only
app.patch('/books/:bookId', verifyToken, authorizeRole('librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

// Delete book — librarian only
app.delete('/books/:bookId', verifyToken, authorizeRole('librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

// Increase/decrease copies — librarian only
app.patch('/books/:bookId/increase', verifyToken, authorizeRole('librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

app.patch('/books/:bookId/decrease', verifyToken, authorizeRole('librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BOOK_SERVICE_URL });
});

// Borrow a book — member + librarian
app.use('/borrow/borrow', verifyToken, authorizeRole('member', 'librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BORROW_SERVICE_URL });
});

// Return a book — member + librarian
app.use('/borrow/return', verifyToken, authorizeRole('member', 'librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BORROW_SERVICE_URL });
});

// Own borrow history — member + librarian
app.use('/borrow/history', verifyToken, authorizeRole('member', 'librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BORROW_SERVICE_URL });
});

// All borrowings — librarian only
app.use('/borrow/all', verifyToken, authorizeRole('librarian'), (req, res) => {
  req.url = req.originalUrl;
  proxy.web(req, res, { target: BORROW_SERVICE_URL });
});

// Overdue books — librarian only
app.use('/borrow/overdue', verifyToken, authorizeRole('librarian'), (req, res) => {
  req.url = req.originalUrl;
  console.log(`API Gateway → Borrow Service: ${req.method} ${req.originalUrl}`);
  proxy.web(req, res, { target: BORROW_SERVICE_URL });
});

app.listen(process.env.PORT || 4000, () => {
  console.log(`API Gateway running on port ${process.env.PORT || 4000}`);
});
