const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId, // Optional: who triggered it (e.g., the person verifying)
        ref: 'User',
    },
    type: {
        type: String,
        enum: ['match_confirmed', 'match_found'],
        required: true
    },
    message: {
        type: String,
        required: true
    },
    relatedItemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item'
    },
    relatedMatchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MatchRecord'
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
