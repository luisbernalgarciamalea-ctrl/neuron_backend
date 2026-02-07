import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const router = express.Router();

let users = []; // TEMPORARY — in-memory

function createToken(user) {
  return jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/signup", async (req, res) => {
  const { name, email, password, devcode } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  const user = {
    name,
    email,
    password: hashed,
    plan: devcode === "123456aA" ? "premium" : "free",
    isDeveloper: devcode === "123456aA"
  };

  users.push(user);

  const token = createToken(user);
  res.cookie("token", token, { httpOnly: true });

  res.json(user);
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: "Invalid credentials" });

  const token = createToken(user);
  res.cookie("token", token, { httpOnly: true });

  res.json(user);
});

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

router.get("/me", (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.json(null);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = users.find(u => u.email === decoded.email);
    res.json(user || null);
  } catch {
    res.json(null);
  }
});

export default router;