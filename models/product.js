
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    sku: {
        type: String,
        required: true,
        unique: true
    },

    name: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    stock: {
        type: Number,
        required: true,
        min: 0
    },

    isActive: {
        type: Boolean,
        default: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.models.Product || mongoose.model('Product', productSchema);
