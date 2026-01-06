const { generateEmbedding } = require('./services/embedding');
const { cosineSimilarity } = require('./services/matching');

console.log('Testing ML Service...');

// Test 1: Embedding Generation
const text1 = "Lost black leather wallet with ID card";
const text2 = "Found black wallet near library";
const text3 = "Blue running shoes size 10";

const vec1 = generateEmbedding(text1);
const vec2 = generateEmbedding(text2);
const vec3 = generateEmbedding(text3);

console.log('Vector 1 length:', vec1.length);

if (vec1.length !== 100) {
    console.error('❌ Embedding length incorrect');
    process.exit(1);
}

// Test 2: Cosine Similarity
const sim12 = cosineSimilarity(vec1, vec2);
const sim13 = cosineSimilarity(vec1, vec3);

console.log(`Similarity (Wallet vs Wallet): ${sim12.toFixed(4)}`);
console.log(`Similarity (Wallet vs Shoes): ${sim13.toFixed(4)}`);

if (sim12 > sim13) {
    console.log('✅ Logic Valid: Similar items have higher score');
} else {
    console.error('❌ Logic Invalid: dissimilar items have higher score');
}
