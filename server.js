
console.log('SERVER.JS FILE LOADED');

import express from 'express';
import 'dotenv/config';

import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

import { connectDB } from './config/db.js';

import productRoutes from './routes/productRoutes.js';
import orderRouter from './routes/orderRoutes.js';
import customerRouter from './routes/customerRoutes.js';
import reportRouter from './routes/reportRoutes.js';
const app = express();

// Middleware
app.use(express.json());

// Handle unknown routes
app.use(notFound);

// Common error handler 
app.use(errorHandler);

// Product routes
app.use('/products', productRoutes);
console.log('Product routes registered');

// Order routes
app.use('/api', orderRouter);
console.log('Order routes registered');

// Customer routes
app.use('/api/customers', customerRouter);
console.log('Customer routes registered');

app.use('/api/reports', reportRouter);

// Home route
app.get('/', (req, res) => {
    res.json({
        message: 'ShopKart API is running'
    });
});

// Not found middleware
app.use((req, res) => {
    res.status(404).json({
        error: `${req.method} ${req.originalUrl} not found`
    });
});

// Connect MongoDB
connectDB();

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

export default app;
