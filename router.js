import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/", async (req, res) => {
  const { mode, prompt, plan, chatHistory } = req.body;

  try {
    const response = await axios.post(
      "https://api.deepseek.com/chat/completions",
      {
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "You are Neuron AI." },
          ...chatHistory,
          { role: "user", content: prompt }
        ]
      },
      {
        headers: {
          Authorization: "Bearer " + process.env.DEEPSEEK_KEY,
          "Content-Type": "application/json"
        }
      }
    );

    res.json({ reply: response.data.choices[0].message.content });
  } catch (err) {
    res.json({ reply: "Error: " + err.message });
  }
});

export default router;