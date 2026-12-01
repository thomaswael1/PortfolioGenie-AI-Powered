import express from "express";
import { enhanceProjectDescription, generateAboutMe } from "../services/aiService.js";

const router = express.Router();

router.post("/enhance-project", async (req, res) => {
  try {
    const { title, description, stack } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: "Title and description are required" });
    }

    const optimizedText = await enhanceProjectDescription({ title, description, stack });
    res.json({ optimizedDescription: optimizedText });
  } catch (err) {
    console.error("AI Project Error:", err.message);
    res.status(500).json({ error: "Failed to optimize project description" });
  }
});

router.post("/generate-bio", async (req, res) => {
  try {
    const { name, role, languages } = req.body;
    if (!name || !role) {
      return res.status(400).json({ error: "Name and role are required" });
    }

    const bio = await generateAboutMe({ name, role, languages });
    res.json({ bio });
  } catch (err) {
    console.error("AI Bio Error:", err.message);
    res.status(500).json({ error: "Failed to generate bio" });
  }
});

export default router;
