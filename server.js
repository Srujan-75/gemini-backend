app.post("/generate", async (req, res) => {
  try {
    const { topic } = req.body;

    if (!topic) {
      return res.status(400).json({ error: "Topic is required" });
    }

    if (used >= DAILY_LIMIT) {
      return res.status(429).json({ error: "Daily AI limit reached" });
    }

    const prompt = `
Create 5 multiple-choice questions on "${topic}".

Rules:
- Use factual, textbook-level knowledge
- Do NOT invent facts
- Each question must have 4 options
- Return ONLY valid JSON in this format:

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

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("AI did not return valid JSON");
    }

    const json = JSON.parse(jsonMatch[0]);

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
