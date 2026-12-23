
import express from 'express';

import {
    getCustomerOrders,
    createOrder,
    updateOrderStatus
} from '../controllers/orderController.js';
console.log('ORDER ROUTES FILE LOADED');
const router = express.Router();

router.get('/customers/:id/orders', getCustomerOrders);

router.post('/orders', createOrder);

router.patch('/orders/:id/status', updateOrderStatus);
router.patch('/test', (req, res) => {
    res.json({ message: 'PATCH route is working' });
});

export default router;
