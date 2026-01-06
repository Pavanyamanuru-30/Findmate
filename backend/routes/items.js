const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const Item = require('../models/Item');
const MatchRecord = require('../models/MatchRecord');
const { generateEmbedding } = require('../services/embedding');
const { runMatching } = require('../services/matching');

/**
 * @route   POST /api/items
 * @desc    Create a new item (lost or found)
 * @access  Private
 */
router.post('/', protect, upload.single('image'), async (req, res) => {
    console.log('🔍 REQUEST START');
    console.log('📦 BODY:', req.body);
    console.log('🖼 FILE:', req.file);

    // 🔐 BACKEND SAFETY CHECK (MANDATORY)
    if (req.body.type === 'found' && !req.file) {
        return res.status(400).json({
            message: 'Image is required for found items'
        });
    }




    try {
        console.log('📦 BODY:', req.body);
        console.log('🖼 FILE:', req.file);
        console.log('👤 USER:', req.user); // Debug user

        if (!req.user) {
            return res.status(401).json({ message: 'User not authenticated in request' });
        }

        // Combine title and description for embedding
        const textToEmbed = `${req.body.title} ${req.body.description}`;
        const embedding = generateEmbedding(textToEmbed);

        const newItem = new Item({
            type: req.body.type,
            title: req.body.title,
            description: req.body.description,
            category: req.body.category,
            location: req.body.location,
            date: req.body.date,
            imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
            userId: req.user.id,
            embedding: embedding // Save embedding
        });

        const savedItem = await newItem.save();

        console.log('✅ ITEM SAVED:', savedItem._id);

        // Run matching asynchronously
        runMatching(savedItem._id).then(matchResult => {
            console.log(`Matched ${matchResult.matchCount} items for ${savedItem._id}`);
        }).catch(err => {
            console.error('Matching error:', err);
        });

        res.status(201).json(savedItem);

    } catch (error) {
        console.error('❌ ERROR SAVING ITEM FULL:', error);
        res.status(500).json({
            message: error.message,
            errors: error.errors || null
        });
    }
});


/**
 * @route   GET /api/items/lost
 * @desc    Get all lost items
 * @access  Public
 */
router.get('/lost', async (req, res) => {
    try {
        const items = await Item.find({ type: 'lost', status: 'active' })
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .limit(50);

        res.json(items);
    } catch (error) {
        console.error('Get lost items error:', error);
        res.status(500).json({ message: 'Server error fetching lost items' });
    }
});

/**
 * @route   GET /api/items/found
 * @desc    Get all found items
 * @access  Public
 */
router.get('/found', async (req, res) => {
    try {
        const items = await Item.find({ type: 'found', status: 'active' })
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .limit(50);

        res.json(items);
    } catch (error) {
        console.error('Get found items error:', error);
        res.status(500).json({ message: 'Server error fetching found items' });
    }
});

/**
 * @route   GET /api/items/user/my-items
 * @desc    Get current user's items
 * @access  Private
 */
router.get('/user/my-items', protect, async (req, res) => {
    try {
        console.log(`🔍 FETCH MY ITEMS: Request by ${req.user._id} (${req.user.name})`);
        const items = await Item.find({ userId: req.user._id })
            .sort({ createdAt: -1 });

        res.json(items);
    } catch (error) {
        console.error('Get user items error:', error);
        res.status(500).json({ message: 'Server error fetching user items' });
    }
});

/**
 * @route   GET /api/items/:id
 * @desc    Get single item by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate('userId', 'name email');

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.json(item);
    } catch (error) {
        console.error('Get item error:', error);
        res.status(500).json({ message: 'Server error fetching item' });
    }
});

/**
 * @route   DELETE /api/items/:id
 * @desc    Delete an item
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Check ownership
        console.log(`🗑 DELETE ATTEMPT: User ${req.user._id} trying to delete Item ${item._id} (Owner: ${item.userId})`);

        if (item.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            console.log('⛔ ACCESS DENIED: IDs do not match');
            return res.status(403).json({ message: `Not authorized. You are ${req.user._id} but item is owned by ${item.userId}` });
        }

        // Auto-reject any matches associated with this item
        console.log(`❌ Rejecting matches for deleted item ${item._id}`);
        await MatchRecord.updateMany(
            { $or: [{ lostItemId: item._id }, { foundItemId: item._id }] },
            { status: 'rejected' }
        );

        await item.deleteOne();
        res.json({ message: 'Item deleted successfully' });
    } catch (error) {
        console.error('Delete item error:', error);
        res.status(500).json({ message: 'Server error deleting item' });
    }
});

module.exports = router;
