const { GoogleGenerativeAI } = require("@google/generative-ai");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash"; // recommended free model

if (!GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY missing in .env");
}

async function summarizeWithLLM(content) {
  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    // Load model
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
    });

    // Generate summary
    const prompt = `Summarize the following text in 5 concise sentences:\n\n${content}`;

    const result = await model.generateContent(prompt);

    const summary = result.response.text();

    return summary;
  } catch (err) {
    console.error("❌ Gemini summarization error:", err);
    throw new Error(err.message);
  }
}

module.exports = { summarizeWithLLM };
