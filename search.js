import express from "express";

const router = express.Router();

router.get("/", async (req, res) => {
  const q = req.query.q;

  res.json({
    results: [
      { title: "Example result", snippet: "This is a placeholder search result.", url: "https://example.com" }
    ]
  });
});

export default router;