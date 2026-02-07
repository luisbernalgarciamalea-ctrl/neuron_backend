import mongoose from "mongoose";

const developerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    apiKey: String,
    usageCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Developer = mongoose.model("Developer", developerSchema);
export default Developer;