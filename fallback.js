import mongoose from "mongoose";

const fallbackSchema = new mongoose.Schema(
  {
    provider: String,
    mode: String,
    success: Boolean,
    error: String
  },
  { timestamps: true }
);

const Fallback = mongoose.model("Fallback", fallbackSchema);
export default Fallback;