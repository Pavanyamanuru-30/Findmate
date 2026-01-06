const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Item = require('../models/Item');
const MatchRecord = require('../models/MatchRecord');
const Notification = require('../models/Notification');
const { runMatching } = require('../services/matching');

/**
 * @route   POST /api/match/:itemId
 * @desc    Manually trigger matching for an item
 * @access  Private
 */
router.post('/:itemId', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.itemId);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Check ownership
        if (item.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to match this item' });
        }

        const result = await runMatching(item._id);

        res.json({
            message: 'Matching completed successfully',
            ...result,
        });
    } catch (error) {
        console.error('Manual matching error:', error);
        res.status(500).json({ message: 'Server error during matching' });
    }
});

/**
 * @route   GET /api/match/results
 * @desc    Get match results for current user's items
 * @access  Private
 */
router.get('/results', protect, async (req, res) => {
    try {
        // Get user's items
        const userItems = await Item.find({ userId: req.user._id });
        const userItemIds = userItems.map(item => item._id);

        // Find matches for user's items
        const matches = await MatchRecord.find({
            $or: [
                { lostItemId: { $in: userItemIds } },
                { foundItemId: { $in: userItemIds } },
            ],
        })
            .populate({
                path: 'lostItemId',
                populate: { path: 'userId', select: 'name email phone' }
            })
            .populate({
                path: 'foundItemId',
                populate: { path: 'userId', select: 'name email phone' }
            })
            .sort({ score: -1, createdAt: -1 });

        res.json(matches);
    } catch (error) {
        console.error('Get match results error:', error);
        res.status(500).json({ message: 'Server error fetching match results' });
    }
});

/**
 * @route   GET /api/match/item/:itemId
 * @desc    Get matches for a specific item
 * @access  Private
 */
router.get('/item/:itemId', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.itemId);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Find matches based on item type
        const query = item.type === 'lost'
            ? { lostItemId: item._id }
            : { foundItemId: item._id };

        const matches = await MatchRecord.find(query)
            .populate('lostItemId')
            .populate('foundItemId')
            .sort({ score: -1 });

        res.json(matches);
    } catch (error) {
        console.error('Get item matches error:', error);
        res.status(500).json({ message: 'Server error fetching item matches' });
    }
});

/**
 * @route   PATCH /api/match/:id/status
 * @desc    Update match status (accept/reject)
 * @access  Private
 */
router.patch('/:id/status', protect, async (req, res) => {
    try {
        const { status } = req.body;
        const match = await MatchRecord.findById(req.params.id)
            .populate('lostItemId')
            .populate('foundItemId');

        if (!match) {
            return res.status(404).json({ message: 'Match not found' });
        }

        // Check if items still exist
        if (!match.lostItemId || !match.foundItemId) {
            console.log('One or both items deleted. Auto-rejecting match.');
            match.status = 'rejected';
            await match.save();
            return res.json(match);
        }

        // Verify ownership (user must own one of the items)
        const userId = req.user._id.toString();
        const lostOwnerId = match.lostItemId.userId.toString();
        const foundOwnerId = match.foundItemId.userId.toString();

        if (userId !== lostOwnerId && userId !== foundOwnerId) {
            return res.status(403).json({ message: 'Not authorized to update this match' });
        }

        // Validate status
        if (!['confirmed', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        match.status = status;

        // If confirmed, update item statuses
        if (status === 'confirmed') {
            console.log('Confirming match. Updating items:', match.lostItemId._id, match.foundItemId._id);
            try {
                await Item.findByIdAndUpdate(match.lostItemId._id, { status: 'claimed' });
                await Item.findByIdAndUpdate(match.foundItemId._id, { status: 'claimed' });
                console.log('Items updated to claimed');

                // 🔔 Create Notification for the OTHER party
                const notificationRecipientId = (userId === lostOwnerId) ? foundOwnerId : lostOwnerId;
                const senderName = (userId === lostOwnerId) ? match.lostItemId.userId.name : match.foundItemId.userId.name; // Requires populate in finding match, which we did. Wait, userId is ObjectId, we need to populate generic user details? 
                // match.lostItemId is populated, but we just need ID.
                // Actually, let's just say "A user confirmed..." or handle name fetching if needed. 
                // The match object above populates 'lostItemId' and 'foundItemId' but NOT their 'userId' fields deeply. 
                // We should rely on standard notification message or do a deeper populate if we want names.
                // The previous get match route did deep populate. This one does: .populate('lostItemId').populate('foundItemId');
                // So lostItemId.userId is just an ID string/object.

                await Notification.create({
                    recipientId: notificationRecipientId,
                    senderId: userId,
                    type: 'match_confirmed',
                    message: `Great news! The match for your item "${(userId === lostOwnerId) ? match.foundItemId.title : match.lostItemId.title}" has been confirmed. View details in your Matches.`,
                    relatedItemId: (userId === lostOwnerId) ? match.foundItemId._id : match.lostItemId._id,
                    relatedMatchId: match._id
                });
                console.log('Notification sent to:', notificationRecipientId);

            } catch (err) {
                console.error('Error updating items/notifications:', err);
                // Don't throw, just log. The match is already confirmed.
            }
        }

        await match.save();
        console.log('Match saved:', match._id);

        res.json(match);
    } catch (error) {
        console.error('Update match status error:', error);
        res.status(500).json({ message: 'Server error updating match status: ' + error.message });
    }
});

module.exports = router;
