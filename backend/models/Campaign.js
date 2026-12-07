import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// A fundraising campaign shown on the Campaigns and Home pages.
const campaignSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: String, // Education, Food, Healthcare, Children, Community
    donateCause: String, // Education, Food, Healthcare, Shelter
    image: String,
    photo: String,
    description: String,
    raised: { type: Number, default: 0 },
    goal: { type: Number, default: 0 },
    supporters: { type: Number, default: 0 },
    endDate: String, // "2026-10-29"
    status: { type: String, default: "Active" }, // Active, Paused, Draft, Closed
    featured: { type: Boolean, default: false },
  },
  baseOptions,
);

export default mongoose.model("Campaign", campaignSchema);
