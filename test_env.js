console.log("Key length:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0);
console.log("Key matches AIza:", process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.startsWith("AIza") : false);
