import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// Website settings. Only ONE settings document is stored (key = "main").
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    orgName: String,
    tagline: String,
    email: String,
    phone: String,
    address: String,
    presetAmounts: [Number],
    minAmount: Number,
    allowMonthly: Boolean,
    upiEnabled: Boolean,
    cardEnabled: Boolean,
    netBankingEnabled: Boolean,
    certificateSigner1: String,
    certificateSigner1Role: String,
    certificateSigner2: String,
    certificateSigner2Role: String,
    notifyNewDonation: Boolean,
    notifyNewVolunteer: Boolean,
    notifyNewMessage: Boolean,
  },
  baseOptions,
);

export default mongoose.model("Setting", settingSchema);
