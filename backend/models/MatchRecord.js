const mongoose = require('mongoose');

const matchRecordSchema = new mongoose.Schema({
    lostItemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true,
    },
    foundItemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true,
    },
    score: {
        type: Number,
        required: true,
        min: 0,
        max: 1,
    },
    status: {
        type: String,
        enum: ['pending', 'verified', 'rejected', 'confirmed'],
        default: 'pending',
    },
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    verifiedAt: {
        type: Date,
    },
}, {
    timestamps: true,
});

// Index for faster queries
matchRecordSchema.index({ lostItemId: 1, foundItemId: 1 }, { unique: true });
matchRecordSchema.index({ status: 1 });
matchRecordSchema.index({ score: -1 });

module.exports = mongoose.model('MatchRecord', matchRecordSchema);
