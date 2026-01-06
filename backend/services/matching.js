const Item = require('../models/Item');
const MatchRecord = require('../models/MatchRecord');
const Notification = require('../models/Notification');

// Configurable threshold for match scoring
const MATCH_THRESHOLD = 0.2;

/**
 * Calculate cosine similarity between two vectors
 * Formula: cos(θ) = (A · B) / (||A|| × ||B||)
 */
function cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) {
        throw new Error('Vectors must have the same length');
    }

    // Dot product: A · B
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);

    // Magnitude of A: ||A||
    const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));

    // Magnitude of B: ||B||
    const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

    // Avoid division by zero
    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }

    // Cosine similarity
    return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Find matches for a given item
 * @param {Object} item - The item to find matches for
 * @param {string} oppositeType - Type of items to match against
 * @returns {Promise<Array>} - Array of matches with scores
 */
async function findMatches(item, oppositeType = null) {
    try {
        // Determine opposite type
        if (!oppositeType) {
            oppositeType = item.type === 'lost' ? 'found' : 'lost';
        }

        // Get all active items of opposite type
        const oppositeItems = await Item.find({
            type: oppositeType,
            status: 'active',
            _id: { $ne: item._id }, // Exclude the item itself
        });

        if (!item.embedding || item.embedding.length === 0) {
            console.warn(`Item ${item._id} has no embedding`);
            return [];
        }

        const matches = [];

        // Calculate similarity with each opposite item
        for (const oppItem of oppositeItems) {
            if (!oppItem.embedding || oppItem.embedding.length === 0) {
                continue;
            }

            try {
                let score = cosineSimilarity(item.embedding, oppItem.embedding);

                // Date Validation: Found date cannot be before Lost date
                const lostItem = item.type === 'lost' ? item : oppItem;
                const foundItem = item.type === 'found' ? item : oppItem;

                // Parse dates (handling potential string formats)
                const lostDate = new Date(lostItem.date);
                const foundDate = new Date(foundItem.date);

                // Reset time components to compare dates only (optional, but safer)
                lostDate.setHours(0, 0, 0, 0);
                foundDate.setHours(0, 0, 0, 0);

                if (foundDate < lostDate) {
                    // Start penalty: significantly reduce score or ignore
                    console.log(`Date mismatch for mismatch items. Lost: ${lostDate}, Found: ${foundDate}`);
                    score = score * 0.1; // 90% penalty for impossible timeline
                    console.log(`📉 Date penalty applied. New score: ${score}`);
                }

                // Log all scores for debugging
                console.log(`Similarity between ${item.title} and ${oppItem.title}: ${score.toFixed(4)}`);

                // Only include matches above threshold (Lowered to 0.1 for better recall)
                if (score >= 0.1) {
                    matches.push({
                        item: oppItem,
                        score: score,
                    });
                }
            } catch (error) {
                console.error(`Error calculating similarity for item ${oppItem._id}:`, error.message);
            }
        }

        // Sort by score (highest first)
        matches.sort((a, b) => b.score - a.score);

        return matches;
    } catch (error) {
        console.error('Error finding matches:', error);
        throw error;
    }
}



// ... (existing code)

/**
 * Create match records in database
 */
async function createMatchRecords(item, matches) {
    const records = [];

    for (const match of matches) {
        try {
            const lostItemId = item.type === 'lost' ? item._id : match.item._id;
            const foundItemId = item.type === 'found' ? item._id : match.item._id;

            // Check if match record already exists
            const existingMatch = await MatchRecord.findOne({
                lostItemId,
                foundItemId,
            });

            if (!existingMatch) {
                const matchRecord = await MatchRecord.create({
                    lostItemId,
                    foundItemId,
                    score: match.score,
                    status: 'pending',
                });
                records.push(matchRecord);

                // 🔔 AUTOMATED ALERT: High Confidence Match (> 0.5)
                // Always notify the "Lost Item" owner causing the most value
                if (match.score > 0.5) {
                    const lostItem = item.type === 'lost' ? item : match.item;
                    const foundItem = item.type === 'found' ? item : match.item;

                    // If I am the lost item owner (submitting 'lost'), notify me.
                    // If I am the found item reporter (submitting 'found'), notify the lost item owner.
                    // Ideally, notify the LOST item owner. 
                    // Note: match.item is the "other" item. 
                    // If item.type === 'lost', match.item is 'found'.
                    // If item.type === 'found', match.item is 'lost'.

                    // We need the User ID of the Lost Item logic.
                    // Since 'item' is fully loaded, we have item.userId.
                    // For 'match.item', we only have the object from findMatches. 
                    // findMatches (lines 48) uses Item.find(). It does NOT populate userId by default.
                    // We need to fetch userId or rely on populated data?
                    // Item.find() returns documents. userId is present as ObjectId.

                    const recipientId = lostItem.userId;

                    // Check if we already notified for this match? (Optional, but good practice).
                    // For now, just send it.

                    await Notification.create({
                        recipientId: recipientId,
                        // senderId: item.userId, // The person who triggered the match (could be same person if self-match, but typically distinct)
                        type: 'match_found',
                        message: `High confidence match found! A "${foundItem.title}" might be your lost "${lostItem.title}".`,
                        relatedItemId: lostItem._id,
                        relatedMatchId: matchRecord._id,
                        isRead: false
                    });
                    console.log(`🔔 Auto-Notification sent to Lost Item Owner: ${recipientId}`);
                }
            }
        } catch (error) {
            console.error('Error creating match record:', error.message);
        }
    }

    return records;
}

/**
 * Run matching algorithm for an item
 */
async function runMatching(itemId) {
    try {
        const item = await Item.findById(itemId);

        if (!item) {
            throw new Error('Item not found');
        }

        // Find matches
        const matches = await findMatches(item);

        // Create match records
        const records = await createMatchRecords(item, matches);

        console.log(`Created ${records.length} match records for item ${itemId}`);

        return {
            itemId: item._id,
            matchCount: records.length,
            matches: matches.map(m => ({
                itemId: m.item._id,
                score: m.score,
            })),
        };
    } catch (error) {
        console.error('Error running matching:', error);
        throw error;
    }
}

module.exports = {
    cosineSimilarity,
    findMatches,
    createMatchRecords,
    runMatching,
    MATCH_THRESHOLD,
};
