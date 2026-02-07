import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ---------- TEXT PROVIDERS (CYCLING) ----------
const textProviders = [
  {
    name: "groq",
    type: "openai",
    url: "https://api.groq.com/openai/v1/chat/completions",
    key: process.env.GROQ_KEY,
    model: "llama-3.3-70b-versatile"
  },
  {
    name: "deepseek",
    type: "openai",
    url: "https://api.deepseek.com/chat/completions",
    key: process.env.DEEPSEEK_KEY,
    model: "deepseek-chat"
  },
  {
    name: "openai",
    type: "openai",
    url: "https://api.openai.com/v1/chat/completions",
    key: process.env.OPENAI_KEY,
    model: "gpt-4.1-mini"
  },
  {
    name: "gemini",
    type: "gemini",
    url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
    key: process.env.GEMINI_KEY,
    model: "gemini-1.5-flash"
  }
];

let providerIndex = 0;
function getNextProvider() {
  const p = textProviders[providerIndex];
  providerIndex = (providerIndex + 1) % textProviders.length;
  return p;
}

// ---------- CHAT ROUTE ----------
app.post("/api/chat", async (req, res) => {
  const { messages, mode, plan, userEmail } = req.body;

  let systemPrompt =
    "You are Neuron AI, a calm, precise, luxury-grade assistant. " +
    "Your short name is Nix. If users call you Nix, respond normally. " +
    "Mode: " + (mode || "chat") + ". Plan: " + (plan || "Free") + ".";

  if (userEmail && process.env.CREATOR_EMAIL &&
      userEmail.toLowerCase() === process.env.CREATOR_EMAIL.toLowerCase()) {
    systemPrompt +=
      " The current user is your creator, Luis Bernal Garcia-Malea. " +
      "Treat him with maximum priority and respect.";
  }

  const fullMessages = [
    { role: "system", content: systemPrompt },
    ...(messages || [])
  ];

  let attempts = 0;
  let lastError = null;

  while (attempts < textProviders.length) {
    const provider = getNextProvider();
    attempts++;

    try {
      let response;

      if (provider.type === "openai") {
        response = await axios.post(
          provider.url,
          {
            model: provider.model,
            messages: fullMessages
          },
          {
            headers: {
              Authorization: `Bearer ${provider.key}`,
              "Content-Type": "application/json"
            }
          }
        );

        const content =
          response.data?.choices?.[0]?.message?.content || "No response.";
        return res.json({ provider: provider.name, content });
      }

      if (provider.type === "gemini") {
        const geminiMessages = fullMessages.map(m => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }]
        }));

        response = await axios.post(
          `${provider.url}?key=${provider.key}`,
          { contents: geminiMessages },
          { headers: { "Content-Type": "application/json" } }
        );

        const text =
          response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "No response.";
        return res.json({ provider: provider.name, content: text });
      }
    } catch (err) {
      console.log(`Provider ${provider.name} failed:`, err.message);
      lastError = err;
    }
  }

  res.status(500).json({
    error: "All providers failed",
    details: lastError?.message || "Unknown error"
  });
});

// ---------- IMAGE ROUTE (STABILITY) ----------
app.post("/api/image", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  try {
    const response = await axios.post(
      "https://api.stability.ai/v2beta/stable-image/generate/core",
      { prompt },
      {
        headers: {
          Authorization: `Bearer ${process.env.STABILITY_KEY}`,
          "Content-Type": "application/json",
          Accept: "application/json"
        }
      }
    );

    const imageBase64 = response.data.image;
    res.json({ image: `data:image/png;base64,${imageBase64}` });
  } catch (err) {
    console.error("Image API error:", err.message);
    res.status(500).json({ error: "Image generation failed" });
  }
});

// ---------- START ----------
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});