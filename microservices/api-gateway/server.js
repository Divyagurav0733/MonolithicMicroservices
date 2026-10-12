// API GATEWAY – single entry point; serves the UI and routes /api/* to the right service
const express = require('express');
const path = require('path');
const app = express(); app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const S = {
  products: process.env.PRODUCT_SERVICE_URL || 'http://localhost:4001',
  users: process.env.USER_SERVICE_URL || 'http://localhost:4002',
  orders: process.env.ORDER_SERVICE_URL || 'http://localhost:4003',
};
const proxy = base => async (req, res) => {
  try {
    const r = await fetch(base + req.url, {
      method: req.method, headers: { 'Content-Type': 'application/json' },
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body),
    });
    res.status(r.status).type('json').send(await r.text());
  } catch (e) { res.status(503).json({ error: 'Service unavailable' }); }
};
app.get('/api/info', (_, res) => res.json({ architecture: 'Microservices' }));
app.use('/api/products', proxy(S.products));
app.use('/api/users', proxy(S.users));
app.use('/api/orders', proxy(S.orders));
app.listen(process.env.PORT || 3000, () => console.log('api-gateway on :3000'));
