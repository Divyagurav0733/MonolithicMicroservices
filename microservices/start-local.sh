#!/bin/bash
# Run all microservices without Docker (needs Node 18+). Open http://localhost:3000
run(){ (cd $1 && npm install --silent && PORT=$2 node server.js) & }
run product-service 4001
run user-service 4002
run order-service 4003
run api-gateway 3000
wait
