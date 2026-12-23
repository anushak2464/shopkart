import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    orderNo: {
        type: Number,
        required: true,
        unique: true,
        min: 1
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },
    items: {
        type: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true
                },
                sku: {
                    type: String,
                    required: true
                },
                name: {
                    type: String,
                    required: true
                },
                price: {
                    type: Number,
                    min: 0,
                    required: true
                },
                qty: {
                    type: Number,
                    min: 1,
                    required: true
                }
            }
        ],
        required: true,
        validate: {
            validator: items => items.length > 0,
            message: 'Order must contain at least one item'
        }
    },
    total: {
        type: Number,
        min: 0,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.models.Order ||
    mongoose.model('Order', orderSchema);