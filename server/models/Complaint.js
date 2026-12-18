import mongoose from "mongoose";
export const CATEGORIES = ["Classroom", "Electricity", "Water Supply", "Cleanliness", "Wi-Fi", "Other"];
export const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  category: { type: String, enum: CATEGORIES, required: true },
  location: { type: String, required: true, trim: true },
  status: { type: String, enum: STATUSES, default: "Pending" },
  resolutionNote: { type: String, default: "", trim: true },
}, { timestamps: true });
export default mongoose.model("Complaint", schema);
