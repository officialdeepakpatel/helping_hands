import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// A volunteer application from the Volunteer page.
const volunteerSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: String,
    phone: String,
    city: String,
    interest: String,
    availability: String,
    skills: String,
    message: String,
    status: { type: String, default: "Pending" }, // Pending, Approved, Rejected
    eventId: String, // event the volunteer is assigned to
    submittedAt: String,
    sample: Boolean,
  },
  baseOptions,
);

export default mongoose.model("Volunteer", volunteerSchema);
