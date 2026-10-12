// USER SERVICE – owns user accounts
const express = require('express');
const app = express(); app.use(express.json());
const users = [];
app.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'name, email, password required' });
  if (users.find(u => u.email === email)) return res.status(409).json({ error: 'Email already registered' });
  const u = { id: users.length + 1, name, email, password }; users.push(u);
  res.status(201).json({ user: { id: u.id, name, email } });
});
app.post('/login', (req, res) => {
  const u = users.find(x => x.email === req.body.email && x.password === req.body.password);
  if (!u) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ user: { id: u.id, name: u.name, email: u.email } });
});
app.get('/:id', (req, res) => {
  const u = users.find(x => x.id == req.params.id);
  if (!u) return res.status(404).json({ error: 'User not found' });
  res.json({ id: u.id, name: u.name, email: u.email });
});
app.listen(process.env.PORT || 4002, () => console.log('user-service up'));
