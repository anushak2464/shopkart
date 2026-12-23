import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    city: String,
    state: String,
    phone: String,
    tags: [String],
    joinedAt: {
        type: Date,
        default: Date.now
    },
    isPremium: {
        type: Boolean,
        default: false
    }
});

export default mongoose.models.Customer ||
    mongoose.model('Customer', customerSchema);