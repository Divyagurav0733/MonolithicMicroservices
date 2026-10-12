# E-Commerce Application: Monolithic vs Microservices

Cloud Computing Lab – the same e-commerce app (browse products, register/login, cart, place orders)
built in two architectures. Both expose the same REST API and use the same UI.

## Structure
```
monolith/                 single Node.js/Express app (port 3000)
microservices/
  api-gateway/            entry point + UI (port 3000 locally / 3001 in Docker)
  product-service/        catalogue & stock (4001)
  user-service/           register / login (4002)
  order-service/          orders; calls user + product services via HTTP (4003)
  docker-compose.yml
```

## Run – Monolith
```bash
cd monolith && npm install && npm start      # http://localhost:3000
```

## Run – Microservices
Option A (Docker):
```bash
cd microservices && docker compose up --build   # http://localhost:3001
```
Option B (no Docker, Node 18+):
```bash
cd microservices && ./start-local.sh            # http://localhost:3000
```

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/info | which architecture is running |
| GET | /api/products | list products |
| POST | /api/users/register, /api/users/login | auth |
| POST | /api/orders | place order `{userId, items:[{productId, qty}]}` |
| GET | /api/orders?userId=1 | user's orders |

## Comparison
| Aspect | Monolith | Microservices |
|---|---|---|
| Deployment | One unit | Independent services |
| Communication | In-process function calls | HTTP via gateway / service-to-service |
| Data | One shared store | Each service owns its data |
| Scaling | Whole app | Per service |
| Fault isolation | One bug can bring down everything | A failing service affects only its feature |
| Complexity | Simple | Higher (networking, orchestration) |

*Data is in-memory for lab simplicity; use a database per service in production.*
