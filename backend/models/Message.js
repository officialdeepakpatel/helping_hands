import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// A message sent through a contact form.
const messageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: String,
    email: String,
    subject: String,
    message: String,
    status: { type: String, default: "Unread" }, // Unread, Read, Replied, Archived
    reply: String, // the latest admin reply (kept for older screens)
    repliedAt: String,
    userId: String, // the logged-in user who wrote it (empty for guests)
    phone: String,
    // The whole conversation: [{ id, from: "user" | "admin", text, at }]
    thread: { type: Array, default: undefined },
    lastAt: String, // time of the latest line in the conversation
    unreadForUser: { type: Number, default: 0 }, // admin replies the user has not opened yet
    seenByUser: Boolean,
    createdAt: String,
    sample: Boolean,
  },
  baseOptions,
);

export default mongoose.model("Message", messageSchema);
