import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// A visitor who registered an account.
const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: String,
    phone: String,
    city: String,
    createdAt: String,
    lastLogin: String, // time of the last website login
    photo: String, // profile photo (saved as an image data URL)
    sample: Boolean,
  },
  baseOptions,
);

export default mongoose.model("User", userSchema);
