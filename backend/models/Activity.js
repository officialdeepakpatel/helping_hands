import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// One line in the admin "Recent activity" list.
const activitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    text: String,
    type: String, // donation, volunteer, message, campaign, event, info
    at: String,
  },
  baseOptions,
);

export default mongoose.model("Activity", activitySchema);
