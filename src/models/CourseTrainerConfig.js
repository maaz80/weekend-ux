import mongoose from "mongoose";

const courseTrainerConfigSchema = new mongoose.Schema({
     heading: { type: String, default: "Meet Your Trainer", trim: true },
     subheading: { type: String, default: "", trim: true },
}, { timestamps: true });

export default mongoose.models.CourseTrainerConfig || mongoose.model("CourseTrainerConfig", courseTrainerConfigSchema);
