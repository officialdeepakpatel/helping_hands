import mongoose from "mongoose";
import { baseOptions } from "./baseOptions.js";

// One donation made on the website.
const donationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    transactionId: String,
    razorpayOrderId: { type: String, unique: true, sparse: true },
    paymentId: { type: String, unique: true, sparse: true },
    paymentStatus: { type: String }, // Pending, Verified
    paymentGateway: String,
    donorName: String,
    receiptName: String,
    email: String,
    phone: String,
    city: String,
    amount: { type: Number, required: true },
    cause: String,
    campaignId: String,
    frequency: String, // One-Time, Monthly
    paymentMethod: String, // UPI, Card, Net Banking
    upiApp: String,
    bank: String,
    message: String,
    status: { type: String, default: "Completed" }, // Completed, Pending, Refunded
    paymentDate: String,
    userId: String, // the registered user who donated (empty for guests)
    // Optional extras from the "Make it personal" step
    processingFee: Number, // part of amount the donor added to cover payment costs
    dedicationType: String, // "In honour of" / "In memory of"
    dedicateTo: String,
    notifyEmail: String,
    taxReceipt: Boolean, // wants an 80G receipt
    pan: String,
    address: String,
    pincode: String,
    heardFrom: String,
    sample: Boolean, // true for demo records
  },
  baseOptions,
);

export default mongoose.model("Donation", donationSchema);
