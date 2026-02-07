import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    type: String, // image | video
    prompt: String,
    result: String
  },
  { timestamps: true }
);

const Media = mongoose.model("Media", mediaSchema);
export default Media;