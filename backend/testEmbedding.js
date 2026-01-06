const { generateEmbedding } = require('./services/embedding');

(async () => {
    const text = "Black wallet lost near library with ID card";
    const embedding = await generateEmbedding(text);
    console.log("Embedding length:", embedding.length);
})();
