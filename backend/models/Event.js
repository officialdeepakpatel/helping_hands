import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// A volunteer event (food drive, health camp ...).
const eventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    date: String, // "2026-10-25"
    time: String,
    place: String,
    volunteersNeeded: { type: Number, default: 0 },
    registered: { type: Number, default: 0 },
    status: { type: String, default: "Upcoming" }, // Upcoming, Cancelled
  },
  baseOptions,
);

export default mongoose.model("Event", eventSchema);
