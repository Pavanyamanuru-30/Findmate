const mongoose = require('mongoose');
require('dotenv').config();
const Item = require('./models/Item');

async function checkItems() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to DB');

        const items = await Item.find({});
        console.log(`📊 Total Items in DB: ${items.length}`);

        if (items.length > 0) {
            console.log('Last 3 items:');
            items.slice(-3).forEach(i => console.log(`- [${i.type}] ${i.title} (ID: ${i._id})`));
        } else {
            console.log('⚠️ Database is empty!');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

checkItems();
