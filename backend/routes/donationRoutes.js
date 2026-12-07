import express from "express";
import Donation from "../models/Donation.js";
import {
  createOrderHandler,
  getVerifiedDonationHandler,
  verifyPaymentHandler,
} from "../controllers/razorpayController.js";

// /api/donations
const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const donations = await Donation.find({
      $or: [{ paymentStatus: "Verified" }, { paymentStatus: { $exists: false } }],
    }).sort({ createdOn: -1, _id: -1 });
    res.json(donations);
  } catch (error) {
    console.error("Donation list lookup failed:", error.message);
    res.status(500).json({ message: "Could not load donations." });
  }
});

router.post("/razorpay/orders", createOrderHandler());
router.post("/razorpay/verify", verifyPaymentHandler());
router.get("/razorpay/orders/:orderId", getVerifiedDonationHandler());

router.put("/", (_req, res) =>
  res.status(405).json({ message: "Bulk donation updates are not allowed." }),
);
router.post("/", (_req, res) =>
  res.status(405).json({ message: "Donations can only be created through verified payments." }),
);
router.put("/:id", async (req, res) => {
  if (req.body?.status !== "Refunded") {
    return res.status(403).json({ message: "Donation payment status can only be changed by payment verification." });
  }

  try {
    const donation = await Donation.findOneAndUpdate(
      { id: req.params.id, status: "Completed" },
      { $set: { status: "Refunded" } },
      { new: true },
    );
    if (!donation) return res.status(404).json({ message: "Completed donation not found." });
    return res.json(donation);
  } catch (error) {
    console.error("Donation refund status update failed:", error.message);
    return res.status(500).json({ message: "Could not update donation status." });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const donation = await Donation.findOneAndDelete({ id: req.params.id, sample: true });
    if (!donation) {
      return res.status(405).json({ message: "Only sample donations can be deleted." });
    }
    return res.json({ deleted: req.params.id });
  } catch (error) {
    console.error("Sample donation deletion failed:", error.message);
    return res.status(500).json({ message: "Could not delete sample donation." });
  }
});

export default router;
