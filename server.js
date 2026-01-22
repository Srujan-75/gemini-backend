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
    if (used >= DAILY_LIMIT) {
      return res.status(429).send("Free limit exceeded");
    }

    used++;

    const topic = req.body.topic;

    // Get trusted text from Wikipedia
    const wiki = await axios.get(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`
    );

    const text = wiki.data.extract;

    if (!text) {
      return res.status(400).send("No content found");
    }

    // Gemini (ONLY rephrasing)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Use ONLY the content below.
Do NOT add new facts.
Create 5 MCQs.
Output JSON only.

CONTENT:
${text}
`;

    const result = await model.generateContent(prompt);
    const questions = JSON.parse(result.response.text());

    res.json({ questions });

  } catch (e) {
    res.status(500).send("Error");
  }
});

app.listen(3000, () => {
  console.log("Backend running on http://localhost:3000");
});
