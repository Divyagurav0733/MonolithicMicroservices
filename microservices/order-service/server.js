// ORDER SERVICE – owns orders; talks to user & product services over HTTP
const express = require('express');
const app = express(); app.use(express.json());
const USER = process.env.USER_SERVICE_URL || 'http://localhost:4002';
const PRODUCT = process.env.PRODUCT_SERVICE_URL || 'http://localhost:4001';
const orders = [];

app.post('/', async (req, res) => {
  try {
    const { userId, items } = req.body;
    const u = await fetch(`${USER}/${userId}`);
    if (!u.ok) return res.status(404).json({ error: 'User not found' });

    let total = 0;
    for (const it of items) {
      const r = await fetch(`${PRODUCT}/${it.productId}/reserve`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qty: it.qty }),
      });
      const d = await r.json();
      if (!r.ok) return res.status(r.status).json(d);
      total += d.price * it.qty;
    }
    const order = { id: orders.length + 1, userId, items, total, createdAt: new Date() };
    orders.push(order);
    res.status(201).json(order);
  } catch (e) { res.status(503).json({ error: 'Dependent service unavailable' }); }
});
app.get('/', (req, res) => res.json(orders.filter(o => o.userId == req.query.userId)));
app.listen(process.env.PORT || 4003, () => console.log('order-service up'));
