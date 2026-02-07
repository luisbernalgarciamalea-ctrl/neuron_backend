import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    type: String, // docs, author, presentation, designer, etc.
    metadata: Object,
    content: String
  },
  { timestamps: true }
);

const Project = mongoose.model("Project", projectSchema);
export default Project;