
import mongoose from 'mongoose';

import Customer from '../models/customer.js';
import Product from '../models/product.js';
import Order from '../models/order.js';
import Counter from '../models/counter.js';

// GET customer's orders
export const getCustomerOrders = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid customer ID'
            });
        }

        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).json({
                error: 'Customer not found'
            });
        }

        const orders = await Order.find({ customerId: id })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            data: orders
        });
    } catch (error) {
        next(error);
    }
};


// POST create order
export const createOrder = async (req, res, next) => {
    let session;

    try {
        session = await mongoose.startSession();

        const { customerId, items } = req.body;

        // Validate customer ID
        if (!mongoose.Types.ObjectId.isValid(customerId)) {
            return res.status(400).json({
                error: 'Invalid customer ID'
            });
        }

        // Validate order items
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                error: 'Order items are required'
            });
        }

        // Validate product IDs and quantities
        for (const item of items) {
            if (!mongoose.Types.ObjectId.isValid(item.productId)) {
                return res.status(400).json({
                    error: 'Invalid product ID'
                });
            }

            if (!Number.isInteger(item.qty) || item.qty < 1) {
                return res.status(400).json({
                    error: 'Quantity must be an integer greater than or equal to 1'
                });
            }
        }

        // Reject duplicate product IDs
        const productIds = items.map(item => item.productId.toString());

        if (new Set(productIds).size !== productIds.length) {
            return res.status(400).json({
                error: 'Duplicate products are not allowed in an order'
            });
        }

        let createdOrder;

        // Start transaction
        await session.withTransaction(async () => {

            // Check customer exists
            const customer = await Customer.findById(customerId)
                .session(session);

            if (!customer) {
                const error = new Error('Customer not found');
                error.statusCode = 400;
                throw error;
            }

            const orderItems = [];
            let total = 0;

            // Check products and reduce stock atomically
            for (const item of items) {

                const product = await Product.findById(item.productId)
                    .session(session);

                if (!product || !product.isActive) {
                    const error = new Error(
                        `Product ${item.productId} not found or inactive`
                    );
                    error.statusCode = 400;
                    throw error;
                }

                // Conditional stock update prevents negative stock
                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: item.productId,
                        isActive: true,
                        stock: { $gte: item.qty }
                    },
                    {
                        $inc: { stock: -item.qty }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedProduct) {
                    const error = new Error(
                        `Insufficient stock for ${product.name}`
                    );
                    error.statusCode = 409;
                    throw error;
                }

                // Take product details from database
                orderItems.push({
                    productId: product._id,
                    sku: product.sku,
                    name: product.name,
                    price: product.price,
                    qty: item.qty
                });

                // Calculate total on server
                total += product.price * item.qty;
            }

            // Generate next order number
            const counter = await Counter.findOneAndUpdate(
                { _id: 'orderNo' },
                { $inc: { seq: 1 } },
                {
                    new: true,
                    upsert: true,
                    session
                }
            );

            // Create order
            const orders = await Order.create(
                [
                    {
                        orderNo: counter.seq,
                        customerId: customer._id,
                        items: orderItems,
                        total,
                        status: 'pending',
                        createdAt: new Date()
                    }
                ],
                { session }
            );

            createdOrder = orders[0];
        });

        return res.status(201).json({
            message: 'Order created successfully',
            data: createdOrder
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                error: error.message
            });
        }

        next(error);

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


// PATCH update order status
export const updateOrderStatus = async (req, res, next) => {
    let session;

    try {
        session = await mongoose.startSession();

        const { id } = req.params;
        const { status } = req.body;

        // Validate order ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                error: 'Invalid order ID'
            });
        }

        // Validate status
        const allowedStatuses = [
            'pending',
            'shipped',
            'delivered',
            'cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                error: 'Invalid status'
            });
        }

        let updatedOrder;

        // Start transaction
        await session.withTransaction(async () => {

            const order = await Order.findById(id).session(session);

            if (!order) {
                const error = new Error('Order not found');
                error.statusCode = 404;
                throw error;
            }

            // Allowed status transitions
            const allowedTransitions = {
                pending: ['shipped', 'cancelled'],
                shipped: ['delivered'],
                delivered: [],
                cancelled: []
            };

            if (!allowedTransitions[order.status].includes(status)) {
                const error = new Error(
                    `Cannot change status from ${order.status} to ${status}`
                );
                error.statusCode = 409;
                throw error;
            }

            // Restore stock when order is cancelled
            if (status === 'cancelled') {
                for (const item of order.items) {
                    await Product.updateOne(
                        { _id: item.productId },
                        {
                            $inc: { stock: item.qty }
                        },
                        { session }
                    );
                }
            }

            // Update order status
            order.status = status;

            await order.save({ session });

            updatedOrder = order;
        });

        return res.status(200).json({
            message: 'Order status updated successfully',
            data: updatedOrder
        });

    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                error: error.message
            });
        }

        next(error);

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};
