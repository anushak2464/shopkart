# ShopKart API

A REST API built using Node.js, Express.js, MongoDB, and Mongoose for managing products, customers, and orders.

## Requirements

- Node.js 20 or later
- MongoDB Server 8.0 or later
- npm
- Postman for API testing

## Installation

Clone the repository:

```bash
git  https://github.com/anushak2464/shopkart.git
```

Navigate to the project:

```bash
cd shopkart
```

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/shopkart?replicaSet=rs0
```

MongoDB must be running as a replica set (`rs0`) because the API uses transactions.

## Database Seeding

The project includes Day 1 scripts to prepare the database and seed sample data.

Run the scripts from the project root using Node.js.

Example:

```bash
node scripts/seed.js
```

If the project has separate scripts for customers, products, and orders, run them in the required order.

Seeding creates sample customers and products for API testing.

**Note:** Replace `scripts/seed.js` with the actual seed script filename in this project.

## Running Day 1 Scripts

Run the Day 1 scripts from the project root.

Example:

```bash
node scripts/day1.js
```

These scripts are used for database setup, sample data insertion, and practicing MongoDB operations.

Replace the filename with the actual Day 1 script name.

## Starting the API

Start the Express server:

```bash
npm start
```

If the project does not have a start script in `package.json`, use:

```bash
node server.js
```

The API runs at:

http://localhost:3000

## API Endpoints

### Products

- GET `/products`
- GET `/products/:id`

### Customers and Orders

- GET `/api/customers/:id/orders`
- POST `/api/orders`
- PATCH `/api/orders/:id/status`

### Reports

- GET `/api/reports/top-products`

## Features

- Product category and price filtering
- Pagination
- Customer order history
- Order creation with MongoDB transactions
- Product stock validation and atomic stock updates
- Automatic order number generation
- Order status transition validation
- Stock restoration on order cancellation
- Top-selling products report using aggregation

## Error Handling

The API returns JSON error responses for invalid requests, missing resources, insufficient stock, and unexpected server errors.

## Testing

Use Postman to test the API endpoints.

Verify successful responses, validation errors, missing resources, stock conflicts, and order status transitions.
