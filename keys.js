import express from "express";

const router = express.Router();

// This just exposes which providers are configured (no secrets)
router.get("/", (req, res) => {
  res.json({
    deepai: !!process.env.DEEPAI_API_KEY,
    huggingface: !!process.env.HF_API_KEY,
    openrouter: !!process.env.OPENROUTER_API_KEY
  });
});

export default router;