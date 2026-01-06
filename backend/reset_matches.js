const mongoose = require('mongoose');
require('dotenv').config();
const MatchRecord = require('./models/MatchRecord');

async function resetMatches() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to DB');

        const result = await MatchRecord.deleteMany({});
        console.log(`🗑️ Deleted ${result.deletedCount} old match records.`);
        console.log('✨ System is ready for new matching with updated logic.');

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

resetMatches();
