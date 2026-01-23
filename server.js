require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

let DAILY_LIMIT = 20;
let used = 0;

app.post("/generate", async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic) {
      return res.status(400).json({ error: "Topic is required" });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
Create 5 multiple choice questions on "${topic}".

Rules:
- Use ONLY factual, well-known textbook knowledge
- Do NOT invent facts
- Each question must have 4 options
- Return STRICT JSON in this format:

{
  "questions": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correct": 0
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // 🔥 THIS IS CRITICAL
    const json = JSON.parse(text);

    res.json(json);

  } catch (err) {
    console.error("GENERATION ERROR:", err);

    // 🔴 ALWAYS RETURN JSON
    res.status(500).json({
      error: "AI generation failed",
      details: err.message
    });
  }
});
