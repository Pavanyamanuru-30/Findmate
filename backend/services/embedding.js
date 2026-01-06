require('dotenv').config();

// =====================
// DEFAULT: LOCAL EMBEDDING (STABLE)
// =====================
function generateEmbedding(text) {
    return generateFallbackEmbedding(text);
}

// =====================
// FALLBACK / LOCAL MODEL
// =====================
function generateFallbackEmbedding(text) {
    const words = text.toLowerCase().split(/\W+/);
    const vector = new Array(100).fill(0);

    for (const word of words) {
        let hash = 0;
        for (let i = 0; i < word.length; i++) {
            hash = (hash << 5) - hash + word.charCodeAt(i);
            hash |= 0;
        }
        vector[Math.abs(hash) % 100]++;
    }

    return vector;
}

module.exports = { generateEmbedding };
