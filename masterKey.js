const MASTER_API_KEY = process.env.MASTER_API_KEY;

export function checkMasterKey(req, res, next) {
  const key = req.headers["x-neuron-key"];
  if (!key || key !== MASTER_API_KEY) {
    return res.status(401).json({ error: "Invalid or missing NEURON API key" });
  }
  next();
}