import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import {
  createOrderHandler,
  verifyPaymentHandler,
} from "../controllers/razorpayController.js";
import {
  getRazorpayCredentials,
  RazorpayConfigurationError,
  validateDonation,
} from "../services/razorpayService.js";

const donationInput = {
  amount: 100,
  cause: "Education",
  frequency: "One-Time",
  donorName: "Test Donor",
  receiptName: "Test Donor",
  email: "donor@example.com",
  phone: "9876543210",
  message: "",
};

const testCredentials = {
  keyId: "rzp_test_public",
  keySecret: "server-only-test-secret",
};

function makeResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function makeDonationModel() {
  const records = [];
  return {
    records,
    async create(record) {
      const donation = { ...record, _id: `mongo-${records.length + 1}` };
      records.push(donation);
      return donation;
    },
    async findOne(query) {
      return records.find((record) =>
        Object.entries(query).every(([key, value]) => record[key] === value),
      ) || null;
    },
    async findOneAndUpdate(query, update) {
      const donation = records.find((record) =>
        Object.entries(query).every(([key, value]) => record[key] === value),
      );
      if (!donation) return null;
      Object.assign(donation, update.$set);
      return donation;
    },
  };
}

function signature(orderId, paymentId) {
  return createHmac("sha256", testCredentials.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

test("keeps Test Mode as the default and requires an explicit matching Live Mode configuration", () => {
  const testCredentials = getRazorpayCredentials({
    RAZORPAY_KEY_ID: "rzp_test_example",
    RAZORPAY_KEY_SECRET: "test-secret",
  });
  assert.equal(testCredentials.mode, "test");

  const liveCredentials = getRazorpayCredentials({
    RAZORPAY_MODE: "live",
    RAZORPAY_KEY_ID: "rzp_live_example",
    RAZORPAY_KEY_SECRET: "live-secret",
  });
  assert.equal(liveCredentials.mode, "live");

  assert.throws(
    () => getRazorpayCredentials({
      RAZORPAY_MODE: "live",
      RAZORPAY_KEY_ID: "rzp_test_example",
      RAZORPAY_KEY_SECRET: "test-secret",
    }),
    RazorpayConfigurationError,
  );
});

test("creates a pending order using an integer paise amount", async () => {
  const DonationModel = makeDonationModel();
  let orderOptions;
  const handler = createOrderHandler({
    DonationModel,
    CampaignModel: {
      findOne: async () => ({ id: "campaign_1", status: "Active", donateCause: "Education" }),
    },
    getCredentials: () => ({
      ...testCredentials,
      client: {
        orders: {
          create: async (options) => {
            orderOptions = options;
            return { id: "order_test_1", amount: options.amount, currency: options.currency };
          },
        },
      },
    }),
  });
  const response = makeResponse();

  await handler({ body: { ...donationInput, campaignId: "campaign_1" } }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(orderOptions.amount, 10000);
  assert.equal(orderOptions.currency, "INR");
  assert.equal(orderOptions.notes.campaign_id, "campaign_1");
  assert.equal(DonationModel.records[0].status, "Pending");
  assert.equal(DonationModel.records[0].campaignId, "campaign_1");
  assert.equal(DonationModel.records[0].paymentStatus, "Pending");
  assert.equal(response.body.keyId, testCredentials.keyId);
  assert.equal(JSON.stringify(response.body).includes(testCredentials.keySecret), false);
});

test("rejects a campaign that does not match the selected donation cause", async () => {
  let credentialsRequested = false;
  const handler = createOrderHandler({
    CampaignModel: {
      findOne: async () => ({ id: "campaign_1", status: "Active", donateCause: "Food" }),
    },
    getCredentials: () => {
      credentialsRequested = true;
      return {};
    },
  });
  const response = makeResponse();

  await handler({ body: { ...donationInput, campaignId: "campaign_1" } }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(credentialsRequested, false);
});

test("rejects invalid donation amounts before contacting Razorpay", async () => {
  let credentialsRequested = false;
  const handler = createOrderHandler({
    getCredentials: () => {
      credentialsRequested = true;
      return {};
    },
  });
  const response = makeResponse();

  await handler({ body: { ...donationInput, amount: 0.999 } }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(credentialsRequested, false);
});

test("returns a safe service-unavailable response when test credentials are missing", async () => {
  const handler = createOrderHandler({
    getCredentials: () => {
      throw new RazorpayConfigurationError("missing credentials");
    },
  });
  const response = makeResponse();

  await handler({ body: donationInput }, response);

  assert.equal(response.statusCode, 503);
  assert.match(response.body.message, /not configured/i);
  assert.equal(JSON.stringify(response.body).includes("secret"), false);
});

test("rejects an invalid signature without marking the donation successful", async () => {
  const DonationModel = makeDonationModel();
  const donation = await DonationModel.create({
    id: "order_test_2",
    razorpayOrderId: "order_test_2",
    amount: 100,
    status: "Pending",
    paymentStatus: "Pending",
  });
  let fetched = false;
  const handler = verifyPaymentHandler({
    DonationModel,
    CampaignModel: {},
    getCredentials: () => ({
      ...testCredentials,
      client: { payments: { fetch: async () => { fetched = true; } } },
    }),
  });
  const response = makeResponse();

  await handler({
    body: {
      razorpay_order_id: donation.razorpayOrderId,
      razorpay_payment_id: "pay_test_invalid",
      razorpay_signature: "0".repeat(64),
    },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(fetched, false);
  assert.equal(donation.status, "Pending");
  assert.equal(donation.paymentStatus, "Pending");
});

test("captures authorized test payments and verifies donation idempotently", async () => {
  const DonationModel = makeDonationModel();
  const donation = await DonationModel.create({
    id: "order_test_3",
    razorpayOrderId: "order_test_3",
    amount: 100,
    cause: "Education",
    status: "Pending",
    paymentStatus: "Pending",
  });
  let captureCount = 0;
  let campaignUpdateCount = 0;
  const handler = verifyPaymentHandler({
    DonationModel,
    CampaignModel: {
      findOneAndUpdate: async () => { campaignUpdateCount += 1; },
    },
    getCredentials: () => ({
      ...testCredentials,
      client: {
        payments: {
          fetch: async () => ({
            id: "pay_test_3",
            order_id: donation.razorpayOrderId,
            amount: 10000,
            currency: "INR",
            status: "authorized",
            method: "upi",
          }),
          capture: async () => {
            captureCount += 1;
            return { id: "pay_test_3", status: "captured", method: "upi" };
          },
        },
      },
    }),
  });
  const payload = {
    razorpay_order_id: donation.razorpayOrderId,
    razorpay_payment_id: "pay_test_3",
    razorpay_signature: signature(donation.razorpayOrderId, "pay_test_3"),
  };
  const response = makeResponse();

  await handler({ body: payload }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.donation.status, "Completed");
  assert.equal(response.body.donation.paymentStatus, "Verified");
  assert.equal(donation.paymentId, "pay_test_3");
  assert.equal(captureCount, 1);
  assert.equal(campaignUpdateCount, 1);

  const retryResponse = makeResponse();
  await handler({ body: payload }, retryResponse);
  assert.equal(retryResponse.statusCode, 200);
  assert.equal(captureCount, 1);
  assert.equal(campaignUpdateCount, 1);
  assert.equal(DonationModel.records.length, 1);
});

test("does not complete a payment that Razorpay has not captured", async () => {
  const DonationModel = makeDonationModel();
  const donation = await DonationModel.create({
    id: "order_test_4",
    razorpayOrderId: "order_test_4",
    amount: 100,
    status: "Pending",
    paymentStatus: "Pending",
  });
  const handler = verifyPaymentHandler({
    DonationModel,
    CampaignModel: {},
    getCredentials: () => ({
      ...testCredentials,
      client: {
        payments: {
          fetch: async () => ({
            order_id: donation.razorpayOrderId,
            amount: 10000,
            currency: "INR",
            status: "failed",
          }),
        },
      },
    }),
  });
  const response = makeResponse();

  await handler({
    body: {
      razorpay_order_id: donation.razorpayOrderId,
      razorpay_payment_id: "pay_test_4",
      razorpay_signature: signature(donation.razorpayOrderId, "pay_test_4"),
    },
  }, response);

  assert.equal(response.statusCode, 402);
  assert.equal(donation.status, "Pending");
  assert.equal(donation.paymentStatus, "Pending");
});

test("accepts the optional donation extras and checks 80G details", () => {
  const base = { amount: 1020, cause: "Education", donorName: "Asha", receiptName: "Asha", email: "a@example.com", phone: "9876543210" };
  const ok = validateDonation({
    ...base,
    userId: "u1",
    processingFee: 20,
    dedicationType: "In memory of",
    dedicateTo: "Ramesh Patel",
    taxReceipt: true,
    pan: "abcde1234f",
    address: "12 Station Road, Navrangpura",
    pincode: "380009",
  });
  assert.equal(ok.userId, "u1");
  assert.equal(ok.pan, "ABCDE1234F");
  assert.equal(ok.processingFee, 20);
  assert.equal(ok.dedicateTo, "Ramesh Patel");
  assert.throws(() => validateDonation({ ...base, taxReceipt: true, pan: "BAD", address: "12 Station Road", pincode: "380009" }), /PAN/);
  assert.throws(() => validateDonation({ ...base, dedicationType: "In memory of" }), /dedicated/);
  assert.throws(() => validateDonation({ ...base, dedicationType: "Because" , dedicateTo: "X"}), /dedication/);
  assert.throws(() => validateDonation({ ...base, processingFee: 5000 }), /fee/);
  const plain = validateDonation(base);
  assert.equal(plain.taxReceipt, false);
  assert.equal(plain.pan, "");
});
