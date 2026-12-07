import { randomUUID } from "node:crypto";
import Campaign from "../models/Campaign.js";
import Donation from "../models/Donation.js";
import {
  getRazorpayCredentials,
  isValidPaymentSignature,
  RazorpayConfigurationError,
  serializeDonation,
  validateDonation,
} from "../services/razorpayService.js";

export function createOrderHandler({
  getCredentials = getRazorpayCredentials,
  DonationModel = Donation,
  CampaignModel = Campaign,
} = {}) {
  return async (req, res) => {
    let donationDetails;
    try {
      donationDetails = validateDonation(req.body);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }

    if (donationDetails.campaignId) {
      try {
        const campaign = await CampaignModel.findOne({
          id: donationDetails.campaignId,
          status: "Active",
        });
        if (!campaign || campaign.donateCause !== donationDetails.cause) {
          return res.status(400).json({ message: "Choose an active campaign for the selected cause." });
        }
      } catch (error) {
        console.error("Campaign validation failed during order creation:", error.message);
        return res.status(500).json({ message: "Could not validate the selected campaign." });
      }
    }

    let credentials;
    try {
      credentials = getCredentials();
    } catch (error) {
      if (error instanceof RazorpayConfigurationError) {
        return res.status(503).json({ message: "Online payments are not configured. Please try again later." });
      }
      console.error("Razorpay configuration failed:", error.message);
      return res.status(500).json({ message: "Could not initialize the payment service." });
    }

    try {
      const order = await credentials.client.orders.create({
        amount: donationDetails.amountPaise,
        currency: "INR",
        receipt: `hh_${randomUUID()}`,
        notes: {
          cause: donationDetails.cause,
          frequency: donationDetails.frequency,
          campaign_id: donationDetails.campaignId,
        },
      });

      await DonationModel.create({
        id: order.id,
        razorpayOrderId: order.id,
        amount: donationDetails.amount,
        donorName: donationDetails.donorName,
        receiptName: donationDetails.receiptName,
        email: donationDetails.email,
        phone: donationDetails.phone,
        message: donationDetails.message,
        cause: donationDetails.cause,
        campaignId: donationDetails.campaignId,
        frequency: donationDetails.frequency,
        userId: donationDetails.userId,
        dedicationType: donationDetails.dedicationType,
        dedicateTo: donationDetails.dedicateTo,
        notifyEmail: donationDetails.notifyEmail,
        taxReceipt: donationDetails.taxReceipt,
        pan: donationDetails.pan,
        address: donationDetails.address,
        city: donationDetails.city,
        pincode: donationDetails.pincode,
        heardFrom: donationDetails.heardFrom,
        processingFee: donationDetails.processingFee,
        status: "Pending",
        paymentStatus: "Pending",
        paymentGateway: "Razorpay",
      });

      return res.status(201).json({
        order: {
          id: order.id,
          amount: order.amount,
          currency: order.currency,
        },
        keyId: credentials.keyId,
        mode: credentials.mode,
        prefill: {
          name: donationDetails.receiptName,
          email: donationDetails.email,
          contact: donationDetails.phone,
        },
      });
    } catch (error) {
      console.error("Razorpay order creation failed:", error.message);
      return res.status(502).json({ message: "Could not create a payment order. Please try again." });
    }
  };
}

export function verifyPaymentHandler({
  getCredentials = getRazorpayCredentials,
  DonationModel = Donation,
  CampaignModel = Campaign,
} = {}) {
  return async (req, res) => {
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } =
      req.body || {};
    if (
      typeof orderId !== "string" ||
      typeof paymentId !== "string" ||
      typeof signature !== "string" ||
      orderId.length > 100 ||
      paymentId.length > 100
    ) {
      return res.status(400).json({ message: "Payment verification details are required." });
    }

    let donation;
    try {
      donation = await DonationModel.findOne({ razorpayOrderId: orderId });
    } catch (error) {
      console.error("Donation lookup failed during payment verification:", error.message);
      return res.status(500).json({ message: "Could not verify this payment right now." });
    }
    if (!donation) {
      return res.status(404).json({ message: "Payment order was not found." });
    }

    let credentials;
    try {
      credentials = getCredentials();
    } catch (error) {
      if (error instanceof RazorpayConfigurationError) {
        return res.status(503).json({ message: "Online payments are not configured. Please try again later." });
      }
      console.error("Razorpay configuration failed:", error.message);
      return res.status(500).json({ message: "Could not initialize the payment service." });
    }

    if (!isValidPaymentSignature(orderId, paymentId, signature, credentials.keySecret)) {
      return res.status(400).json({ message: "Payment signature is invalid." });
    }

    if (donation.paymentStatus === "Verified" && donation.paymentId === paymentId) {
      return res.json({ donation: serializeDonation(donation) });
    }
    if (donation.paymentStatus !== "Pending") {
      return res.status(409).json({ message: "This donation order has already been processed." });
    }

    try {
      const existingPayment = await DonationModel.findOne({ paymentId });
      if (existingPayment && existingPayment.id !== donation.id) {
        return res.status(409).json({ message: "This payment is already linked to another donation." });
      }

      let payment = await credentials.client.payments.fetch(paymentId);
      const expectedPaise = Math.round(donation.amount * 100);
      if (
        payment.order_id !== orderId ||
        payment.amount !== expectedPaise ||
        payment.currency !== "INR"
      ) {
        return res.status(400).json({ message: "Payment details do not match this donation." });
      }

      if (payment.status === "authorized") {
        payment = await credentials.client.payments.capture(paymentId, expectedPaise, "INR");
      }
      if (payment.status !== "captured") {
        return res.status(402).json({ message: "The payment has not been captured." });
      }

      const verifiedDonation = await DonationModel.findOneAndUpdate(
        { _id: donation._id, paymentStatus: "Pending" },
        {
          $set: {
            transactionId: paymentId,
            paymentId,
            paymentMethod: payment.method || "Razorpay",
            status: "Completed",
            paymentStatus: "Verified",
            paymentDate: new Date().toISOString(),
          },
        },
        { new: true, runValidators: true },
      );

      if (!verifiedDonation) {
        const latest = await DonationModel.findOne({ razorpayOrderId: orderId });
        if (latest?.paymentStatus === "Verified" && latest.paymentId === paymentId) {
          return res.json({ donation: serializeDonation(latest) });
        }
        return res.status(409).json({ message: "This donation order has already been processed." });
      }

      try {
        await CampaignModel.findOneAndUpdate(
          verifiedDonation.campaignId
            ? { id: verifiedDonation.campaignId, status: "Active" }
            : { status: "Active", donateCause: verifiedDonation.cause },
          { $inc: { raised: verifiedDonation.amount, supporters: 1 } },
          { sort: { createdOn: 1 } },
        );
      } catch (error) {
        console.error("Verified donation saved, but campaign totals could not be updated:", error.message);
      }

      return res.json({ donation: serializeDonation(verifiedDonation) });
    } catch (error) {
      console.error("Razorpay payment verification failed:", error.message);
      return res.status(502).json({ message: "Could not confirm the payment with Razorpay. Please contact support if you were charged." });
    }
  };
}

export function getVerifiedDonationHandler({ DonationModel = Donation } = {}) {
  return async (req, res) => {
    try {
      const donation = await DonationModel.findOne({
        razorpayOrderId: req.params.orderId,
        paymentStatus: "Verified",
        status: "Completed",
      });
      if (!donation) {
        return res.status(404).json({ message: "A verified donation for this order was not found." });
      }
      return res.json({ donation: serializeDonation(donation) });
    } catch (error) {
      console.error("Verified donation lookup failed:", error.message);
      return res.status(500).json({ message: "Could not load this donation receipt." });
    }
  };
}
