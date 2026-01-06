const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const MatchRecord = require('../models/MatchRecord');
const Item = require('../models/Item');

/**
 * @route   GET /api/admin/matches
 * @desc    Get all match records
 * @access  Admin
 */
router.get('/matches', protect, admin, async (req, res) => {
    try {
        const { status } = req.query;

        const query = status ? { status } : {};

        const matches = await MatchRecord.find(query)
            .populate('lostItemId')
            .populate('foundItemId')
            .populate('verifiedBy', 'name email')
            .sort({ score: -1, createdAt: -1 });

        res.json(matches);
    } catch (error) {
        console.error('Get all matches error:', error);
        res.status(500).json({ message: 'Server error fetching matches' });
    }
});

/**
 * @route   PUT /api/admin/match/:id/verify
 * @desc    Verify a match
 * @access  Admin
 */
router.put('/match/:id/verify', protect, admin, async (req, res) => {
    try {
        const match = await MatchRecord.findById(req.params.id);

        if (!match) {
            return res.status(404).json({ message: 'Match not found' });
        }

        match.status = 'verified';
        match.verifiedBy = req.user._id;
        match.verifiedAt = new Date();

        await match.save();

        // Optionally update item statuses
        await Item.findByIdAndUpdate(match.lostItemId, { status: 'claimed' });
        await Item.findByIdAndUpdate(match.foundItemId, { status: 'claimed' });

        const updatedMatch = await MatchRecord.findById(match._id)
            .populate('lostItemId')
            .populate('foundItemId')
            .populate('verifiedBy', 'name email');

        res.json(updatedMatch);
    } catch (error) {
        console.error('Verify match error:', error);
        res.status(500).json({ message: 'Server error verifying match' });
    }
});

/**
 * @route   PUT /api/admin/match/:id/reject
 * @desc    Reject a match
 * @access  Admin
 */
router.put('/match/:id/reject', protect, admin, async (req, res) => {
    try {
        const match = await MatchRecord.findById(req.params.id);

        if (!match) {
            return res.status(404).json({ message: 'Match not found' });
        }

        match.status = 'rejected';
        match.verifiedBy = req.user._id;
        match.verifiedAt = new Date();

        await match.save();

        const updatedMatch = await MatchRecord.findById(match._id)
            .populate('lostItemId')
            .populate('foundItemId')
            .populate('verifiedBy', 'name email');

        res.json(updatedMatch);
    } catch (error) {
        console.error('Reject match error:', error);
        res.status(500).json({ message: 'Server error rejecting match' });
    }
});

/**
 * @route   GET /api/admin/stats
 * @desc    Get system statistics
 * @access  Admin
 */
router.get('/stats', protect, admin, async (req, res) => {
    try {
        const [
            totalLostItems,
            totalFoundItems,
            activeLostItems,
            activeFoundItems,
            totalMatches,
            verifiedMatches,
            pendingMatches,
        ] = await Promise.all([
            Item.countDocuments({ type: 'lost' }),
            Item.countDocuments({ type: 'found' }),
            Item.countDocuments({ type: 'lost', status: 'active' }),
            Item.countDocuments({ type: 'found', status: 'active' }),
            MatchRecord.countDocuments(),
            MatchRecord.countDocuments({ status: 'verified' }),
            MatchRecord.countDocuments({ status: 'pending' }),
        ]);

        res.json({
            items: {
                total: totalLostItems + totalFoundItems,
                lost: totalLostItems,
                found: totalFoundItems,
                activeLost: activeLostItems,
                activeFound: activeFoundItems,
            },
            matches: {
                total: totalMatches,
                verified: verifiedMatches,
                pending: pendingMatches,
                rejected: totalMatches - verifiedMatches - pendingMatches,
            },
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ message: 'Server error fetching statistics' });
    }
});

module.exports = router;
