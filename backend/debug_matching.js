const mongoose = require('mongoose');
const Item = require('./models/Item');
const { runMatching, findMatches } = require('./services/matching');
require('dotenv').config();

async function debugMatching() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to DB');

        // Find the specific item "Brown"
        const targetItem = await Item.findOne({ title: 'Brown' });

        if (!targetItem) {
            console.error('❌ Item "Brown" not found!');
            process.exit(1);
        }

        console.log(`🔎 Target Item: ${targetItem.title} (${targetItem.type})`);
        console.log(`   ID: ${targetItem._id}`);
        console.log(`   Description: ${targetItem.description}`);
        console.log(`   Date: ${targetItem.date}`);
        console.log(`   Embedding Length: ${targetItem.embedding ? targetItem.embedding.length : 0}`);

        // Find opposite items - SPECIFICALLY 'ball'
        const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';
        const candidates = await Item.find({
            type: oppositeType,
            title: { $regex: 'ball', $options: 'i' }
        });

        console.log(`\n📋 Found ${candidates.length} candidates (${oppositeType} items):`);

        for (const cand of candidates) {
            console.log(`   - [${cand.title}] (${cand.description})`);

            // Re-run similarity logic manually
            // Copy logic from service/matching.js
            const vecA = targetItem.embedding;
            const vecB = cand.embedding;

            if (!vecA.length || !vecB.length) {
                console.log(`     ⚠️ Missing embeddings`);
                continue;
            }

            const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
            const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
            const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
            let score = dotProduct / (magnitudeA * magnitudeB);

            console.log(`     📊 Raw Cosine Score: ${score.toFixed(4)}`);

            // Check Date Logic
            const lostItem = targetItem.type === 'lost' ? targetItem : cand;
            const foundItem = targetItem.type === 'found' ? targetItem : cand;
            const lostDate = new Date(lostItem.date);
            const foundDate = new Date(foundItem.date);
            lostDate.setHours(0, 0, 0, 0);
            foundDate.setHours(0, 0, 0, 0);

            if (foundDate < lostDate) {
                console.log(`     ⏰ Date Mismatch Penalty! Found (${foundDate.toISOString()}) < Lost (${lostDate.toISOString()})`);
                score = score * 0.1;
                console.log(`     📉 Penalized Score: ${score.toFixed(4)}`);
            }
        }

        process.exit(0);

    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
}

debugMatching();
