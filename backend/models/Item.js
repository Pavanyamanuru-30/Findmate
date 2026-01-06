const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['lost', 'found'],
        required: [true, 'Please specify if this is a lost or found item'],
    },
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
        type: String,
        required: [true, 'Please add a description'],
        maxlength: [1000, 'Description cannot be more than 1000 characters'],
    },
    category: {
        type: String,
        required: [true, 'Please select a category'],
        enum: [
            'Electronics',
            'Bags',
            'Clothing',
            'Jewelry',
            'Documents',
            'Keys',
            'Pets',
            'Sports Equipment',
            'Books',
            'Accessories',
            'Other',
        ],
    },
    location: {
        type: String,
        required: [true, 'Please add a location'],
        trim: true,
    },
    imageUrl: {
        type: String,
        default: '',
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    date: {
        type: Date,
        required: [true, 'Please specify when this item was lost/found'],
    },
    embedding: {
        type: [Number],
        default: [],
    },
    status: {
        type: String,
        enum: ['active', 'claimed', 'expired'],
        default: 'active',
    },
}, {
    timestamps: true,
});

// Index for faster searches
itemSchema.index({ type: 1, status: 1 });
itemSchema.index({ userId: 1 });

module.exports = mongoose.model('Item', itemSchema);
