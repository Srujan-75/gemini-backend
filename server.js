require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json());

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY not set");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

let DAILY_LIMIT = 20;
let used = 0;

app.post("/generate", async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) {
      return res.status(400).json({ error: "Topic is required" });
    }

    if (used >= DAILY_LIMIT) {
      return res.status(429).json({ error: "Daily AI limit reached" });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-pro",
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const prompt = `Create 5 MCQs on "${topic}" strictly in JSON format.`;

    const result = await model.generateContent(prompt);
    const json = JSON.parse(result.response.text());

    used++;
    res.json(json);

  } catch (err) {
    console.error("GENERATION ERROR:", err);
    res.status(500).json({
      error: "AI generation failed",
      details: err.message
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
