# Helping Hands – Backend

Node.js + Express + MongoDB (Mongoose).

```powershell
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev              # starts on http://localhost:5000
```

- `server.js` – starts Express and connects all routes
- `config/db.js` – MongoDB connection
- `models/` – one file per collection (Campaign, Event, Donation, Volunteer, User, Message, Activity, Setting)
- `controllers/` – the code that runs for each API call
- `routes/` – the API addresses (`/api/campaigns`, `/api/donations` …)

Test it in the browser: <http://localhost:5000/api/health> should show `{"status":"ok"}`.

## Razorpay Test Mode donations

The donation flow creates Razorpay orders on the backend, verifies the Checkout
signature, fetches the payment from Razorpay, captures it if it is authorized,
and records a donation as `Completed` only after Razorpay confirms it is
captured. The backend also blocks direct donation creation, bulk replacement,
and client attempts to set a donation to `Completed`.

The Helping Hands payment screen fills the viewport. Razorpay Checkout is
configured to show a separate UPI Apps payment option alongside the default
Cards, Netbanking, and Wallet options. Razorpay controls which UPI apps are
offered based on account settings, device, and payment flow; confirm UPI is
enabled for the account in the Razorpay Dashboard's Test Mode payment settings.

For development, leave `RAZORPAY_MODE=test` and configure the Test Mode
`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`. Test Mode
supports simulated UPI payments; it does not perform real UPI Intent app
redirects. The backend defaults to Test Mode when `RAZORPAY_MODE` is omitted
and checks that the key ID prefix matches the explicitly configured mode.
The key secret is backend-only. Do not put either credential in frontend code
or commit `.env`.

Razorpay Standard Checkout now preselects UPI without defining a custom display
block or restricting the available payment methods. Test Mode supports UPI
simulation with Razorpay's test UPI IDs, but not real UPI Intent redirects. In
Live Mode, Razorpay Checkout can use its supported UPI Intent flow on compatible
mobile devices and open an installed app. Razorpay determines app availability;
this site does not force-open payment apps from desktop browsers. The payment
success response still goes through the existing server-side signature and
captured-payment verification.

Real UPI Intent app redirection requires Razorpay Live Mode activation,
merchant verification, and UPI/Intent enablement in the Razorpay Dashboard.
Only after completing that setup should you explicitly set `RAZORPAY_MODE=live`
and enter matching `rzp_live_` credentials in the backend `.env`. The app does
not switch to Live Mode automatically; Test Mode remains the default.

Start the backend from `backend/` with `npm run dev`. Start the frontend in a
second terminal from the project root with `npm run dev`, then open
<http://localhost:5173/#/donate>. Use the test card, UPI, and other payment
details listed in Razorpay's current
[Test mode documentation](https://razorpay.com/docs/payments/payments/test-card-upi-details/).
These simulate payments; do not use real payment details.

This integration relies on synchronous Checkout signature verification and a
server-side payment fetch/capture. It does not include a webhook. If the
browser or server is interrupted after Razorpay captures a test payment but
before MongoDB saves the verified donation, the order can remain `Pending`;
check the Razorpay Dashboard and reconcile that order. For a deployed system,
configure a Razorpay webhook with a backend-only webhook secret and use it for
retries/reconciliation.

Monthly is currently a donor preference only. Each checkout creates one
one-time Razorpay order; recurring subscriptions and automatic rebilling are
not configured.

Run backend payment-flow tests with `npm test`.
