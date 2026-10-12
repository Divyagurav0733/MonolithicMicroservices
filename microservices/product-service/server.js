// PRODUCT SERVICE – owns the product catalogue & stock
const express = require('express');
const app = express(); app.use(express.json());
const products = [
  { id: 1, name: 'Laptop', price: 55000, stock: 10, emoji: '💻' },
  { id: 2, name: 'Headphones', price: 2500, stock: 25, emoji: '🎧' },
  { id: 3, name: 'Smartphone', price: 20000, stock: 15, emoji: '📱' },
  { id: 4, name: 'Smart Watch', price: 6000, stock: 20, emoji: '⌚' },
  { id: 5, name: 'Backpack', price: 1800, stock: 30, emoji: '🎒' },
  { id: 6, name: 'Keyboard', price: 1500, stock: 40, emoji: '⌨️' },
];
app.get('/', (_, res) => res.json(products));
app.post('/:id/reserve', (req, res) => {       // called by order-service
  const p = products.find(x => x.id == req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  if (p.stock < req.body.qty) return res.status(400).json({ error: `Not enough stock for ${p.name}` });
  p.stock -= req.body.qty;
  res.json({ id: p.id, price: p.price, stock: p.stock });
});
app.listen(process.env.PORT || 4001, () => console.log('product-service up'));
