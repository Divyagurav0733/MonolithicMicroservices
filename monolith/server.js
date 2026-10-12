// MONOLITH: products, users and orders all live in ONE process with ONE shared data store.
const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ----- In-memory "database" shared by all modules -----
const db = {
  products: [
    { id: 1, name: 'Laptop', price: 55000, stock: 10, emoji: '💻' },
    { id: 2, name: 'Headphones', price: 2500, stock: 25, emoji: '🎧' },
    { id: 3, name: 'Smartphone', price: 20000, stock: 15, emoji: '📱' },
    { id: 4, name: 'Smart Watch', price: 6000, stock: 20, emoji: '⌚' },
    { id: 5, name: 'Backpack', price: 1800, stock: 30, emoji: '🎒' },
    { id: 6, name: 'Keyboard', price: 1500, stock: 40, emoji: '⌨️' },
  ],
  users: [], orders: [],
};

app.get('/api/info', (_, res) => res.json({ architecture: 'Monolithic' }));

// ----- Product module -----
app.get('/api/products', (_, res) => res.json(db.products));

// ----- User module -----
app.post('/api/users/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'name, email, password required' });
  if (db.users.find(u => u.email === email)) return res.status(409).json({ error: 'Email already registered' });
  const u = { id: db.users.length + 1, name, email, password };
  db.users.push(u);
  res.status(201).json({ user: { id: u.id, name, email } });
});
app.post('/api/users/login', (req, res) => {
  const u = db.users.find(x => x.email === req.body.email && x.password === req.body.password);
  if (!u) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ user: { id: u.id, name: u.name, email: u.email } });
});

// ----- Order module (direct in-process access to products & users) -----
app.post('/api/orders', (req, res) => {
  const { userId, items } = req.body;
  if (!db.users.find(u => u.id === userId)) return res.status(404).json({ error: 'User not found' });
  let total = 0;
  for (const it of items) {
    const p = db.products.find(x => x.id === it.productId);
    if (!p) return res.status(404).json({ error: 'Product not found' });
    if (p.stock < it.qty) return res.status(400).json({ error: `Not enough stock for ${p.name}` });
  }
  for (const it of items) {                       // function-call style, same process, same DB
    const p = db.products.find(x => x.id === it.productId);
    p.stock -= it.qty; total += p.price * it.qty;
  }
  const order = { id: db.orders.length + 1, userId, items, total, createdAt: new Date() };
  db.orders.push(order);
  res.status(201).json(order);
});
app.get('/api/orders', (req, res) => res.json(db.orders.filter(o => o.userId == req.query.userId)));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Monolith running on http://localhost:${PORT}`));
