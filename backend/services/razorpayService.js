import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";

export const VALID_CAUSES = new Set(["Education", "Food", "Healthcare", "Shelter"]);
export const MAX_DONATION_RUPEES = 1_000_000;

export class RazorpayConfigurationError extends Error {}

export function getRazorpayCredentials(environment = process.env) {
  const mode = environment.RAZORPAY_MODE?.trim().toLowerCase() || "test";
  const keyId = environment.RAZORPAY_KEY_ID?.trim();
  const keySecret = environment.RAZORPAY_KEY_SECRET?.trim();
  const expectedPrefix = mode === "test" ? "rzp_test_" : mode === "live" ? "rzp_live_" : "";

  if (!expectedPrefix || !keyId || !keySecret || !keyId.startsWith(expectedPrefix)) {
    throw new RazorpayConfigurationError(`Razorpay ${mode} credentials are not configured correctly.`);
  }

  return {
    keyId,
    keySecret,
    mode,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
}

export function amountToPaise(amount) {
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount < 1 ||
    amount > MAX_DONATION_RUPEES ||
    !Number.isSafeInteger(Math.round(amount * 100)) ||
    Number(amount.toFixed(2)) !== amount
  ) {
    throw new Error(`Amount must be between ₹1 and ₹${MAX_DONATION_RUPEES}, with at most two decimal places.`);
  }

  return Math.round(amount * 100);
}

export function validateDonation(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Donation details are required.");
  }

  const amountPaise = amountToPaise(body.amount);
  const donorName = typeof body.donorName === "string" ? body.donorName.trim() : "";
  const receiptName = typeof body.receiptName === "string" ? body.receiptName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const cause = typeof body.cause === "string" ? body.cause.trim() : "";
  const campaignId = typeof body.campaignId === "string" ? body.campaignId.trim() : "";
  const frequency = typeof body.frequency === "string" ? body.frequency : "One-Time";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!donorName || donorName.length > 100 || !receiptName || receiptName.length > 100) {
    throw new Error("A valid donor and receipt name are required.");
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("A valid email address is required.");
  }
  if (!/^\d{10}$/.test(phone)) {
    throw new Error("A valid 10-digit mobile number is required.");
  }
  if (!VALID_CAUSES.has(cause)) {
    throw new Error("Choose a valid donation cause.");
  }
  if (body.campaignId != null && (typeof body.campaignId !== "string" || campaignId.length > 100)) {
    throw new Error("Choose a valid campaign.");
  }
  if (!["One-Time", "Monthly"].includes(frequency)) {
    throw new Error("Choose a valid donation frequency.");
  }
  if (message.length > 500) {
    throw new Error("The donation message must be 500 characters or fewer.");
  }

  // Optional extras from the "Make it personal" step.
  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  const userId = text(body.userId, 100);
  const dedicationType = text(body.dedicationType, 20);
  const dedicateTo = text(body.dedicateTo, 80);
  const notifyEmail = text(body.notifyEmail, 254).toLowerCase();
  const taxReceipt = body.taxReceipt === true;
  const pan = text(body.pan, 10).toUpperCase();
  const address = text(body.address, 200);
  const city = text(body.city, 60);
  const pincode = text(body.pincode, 6);
  const heardFrom = text(body.heardFrom, 40);
  const processingFee = Math.max(0, Math.round(Number(body.processingFee) || 0));

  if (dedicationType && !["In honour of", "In memory of"].includes(dedicationType)) {
    throw new Error("Choose a valid dedication.");
  }
  if (dedicationType && !dedicateTo) {
    throw new Error("Enter the name of the person the donation is dedicated to.");
  }
  if (notifyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notifyEmail)) {
    throw new Error("The email to notify is not valid.");
  }
  if (taxReceipt) {
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) throw new Error("A valid PAN is required for an 80G receipt.");
    if (address.length < 8) throw new Error("An address is required for an 80G receipt.");
    if (!/^[1-9][0-9]{5}$/.test(pincode)) throw new Error("A valid 6-digit PIN code is required for an 80G receipt.");
  }
  if (processingFee * 100 > amountPaise) {
    throw new Error("The processing fee cannot be larger than the donation.");
  }

  return {
    amount: amountPaise / 100,
    amountPaise,
    donorName,
    receiptName,
    email,
    phone,
    cause,
    campaignId,
    frequency,
    message,
    userId,
    dedicationType,
    dedicateTo: dedicationType ? dedicateTo : "",
    notifyEmail: dedicationType ? notifyEmail : "",
    taxReceipt,
    pan: taxReceipt ? pan : "",
    address: taxReceipt ? address : "",
    city,
    pincode: taxReceipt ? pincode : "",
    heardFrom,
    processingFee,
  };
}

export function isValidPaymentSignature(orderId, paymentId, signature, secret) {
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string" ||
    !/^[a-f\d]{64}$/i.test(signature)
  ) {
    return false;
  }

  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(expected, received);
}

export function serializeDonation(donation) {
  return {
    id: donation.id,
    transactionId: donation.transactionId,
    razorpayOrderId: donation.razorpayOrderId,
    paymentId: donation.paymentId,
    paymentStatus: donation.paymentStatus,
    paymentGateway: donation.paymentGateway,
    donorName: donation.donorName,
    receiptName: donation.receiptName,
    email: donation.email,
    phone: donation.phone,
    city: donation.city,
    amount: donation.amount,
    cause: donation.cause,
    campaignId: donation.campaignId,
    frequency: donation.frequency,
    paymentMethod: donation.paymentMethod,
    message: donation.message,
    status: donation.status,
    paymentDate: donation.paymentDate,
    userId: donation.userId,
  };
}
