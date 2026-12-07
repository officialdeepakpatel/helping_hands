# Helping Hands – Donation Website (React + Node.js + MongoDB)

A complete donation website with a public site, an admin panel and a backend.

---

## What's new (December 2026 update)

- **My Messages (user ↔ admin chat)** – Users write to the team from *My Profile → My Messages* (or the Contact page).
  When the admin replies in *Admin → Messages*, the user sees a red badge on their name in the header and the reply
  in the same conversation, and can reply back. Guests who used the Contact form see the reply after logging in
  with the same email. Both sides refresh every 15 seconds.
- **Your own campaign photo** – In *Admin → Campaigns → New / Edit*, click **Choose from gallery** under
  "Campaign photo". That one photo is used on the campaign card, the details popup and the home page
  (sample pictures are still available under "Or use one of the sample pictures").
- **Ready-made campaigns** – *Add ready-made campaigns* (Admin → Campaigns) adds 6 campaigns with free HD photos
  from Unsplash (Unsplash License). The photos load from images.unsplash.com, so internet is needed to show them.
  Credits: Nikhita S, freetime Jam, Gautam Arora, Dibakar Roy, Nayan Gavli (all on Unsplash).
- **Start with your own data** – *Remove demo campaigns* (Admin → Campaigns) and *Remove demo events*
  (Admin → Events) delete the sample records so only what you add is shown.
- **5-step donation process** – Cause → Amount → Your details → Make it personal (dedication, 80G receipt with PAN,
  cover payment costs, how you heard about us) → Review & confirm → Razorpay payment. Extra details are validated
  on the server and saved with the verified donation.
- **Events manager (Admin → Events)** – create / edit / duplicate events, event type, description, event lead,
  picture (ready-made or *Choose from gallery*), show or hide on the website, mark completed, cancel / restore,
  delete, and a Registrations panel (see who joined, add people, mark attended, call, remove, export CSV).
- **New pages** – `#/events` (join an event, admin sees who joined), `#/gallery` (filters + full-screen viewer),
  `#/impact` (numbers, stories, where money goes, timeline), `#/faq` (searchable), `#/privacy`, `#/terms`.
- **Readability fix** – The site always uses light colours for text boxes and dropdowns, even if the phone or
  browser is in dark mode (this caused white text on a white background in some browsers).
- **Preview mode** – `VITE_PREVIEW_DEMO=1 npm run build` builds a demo copy without backend; payments are
  simulated there. Never use this flag for the real website.

## 1. Folder structure

```
helping-hands/
├── index.html                ← the one HTML page (React fills it)
├── package.json              ← frontend packages + scripts
├── vite.config.js
├── public/
│   └── images/               ← all pictures (logo, campaigns, reviews …)
│
├── src/                      ← FRONTEND (React)
│   ├── main.jsx              ← starts React
│   ├── App.jsx               ← all page routes (URLs)
│   ├── App.css               ← page fade-in animation
│   ├── index.css             ← global styles (colours, body, logo)
│   │
│   ├── components/
│   │   ├── frontend/         ← WEBSITE pages (each page = .jsx + .css)
│   │   │   ├── Header.jsx        Header.css
│   │   │   ├── Footer.jsx        Footer.css
│   │   │   ├── LoginModal.jsx    AuthModal.css   (login popup)
│   │   │   ├── RegisterModal.jsx AuthModal.css   (register popup)
│   │   │   ├── Home.jsx          Home.css
│   │   │   ├── About.jsx         About.css
│   │   │   ├── Contact.jsx       Contact.css
│   │   │   ├── Campaigns.jsx     Campaigns.css
│   │   │   ├── Volunteer.jsx     Volunteer.css
│   │   │   ├── Donate.jsx        Donate.css
│   │   │   ├── Payment.jsx       Payment.css
│   │   │   ├── PaymentSuccess.jsx PaymentSuccess.css
│   │   │   ├── Certificate.jsx   Certificate.css (PDF download)
│   │   │   ├── Profile.jsx       Profile.css
│   │   │   ├── NotFound.jsx      NotFound.css    (404 page)
│   │   │   └── ErrorBoundary.jsx ErrorBoundary.css
│   │   │
│   │   └── admin/            ← ADMIN PANEL pages (each page = .jsx + .css)
│   │       ├── AdminLogin.jsx      AdminLogin.css
│   │       ├── AdminLayout.jsx     AdminLayout.css  (sidebar, top bar + shared admin styles)
│   │       ├── AdminUI.jsx         (small reusable parts: Card, Badge, Modal, Tabs …)
│   │       ├── Dashboard.jsx       Dashboard.css
│   │       ├── Donations.jsx       Donations.css
│   │       ├── AdminCampaigns.jsx  AdminCampaigns.css
│   │       ├── Donors.jsx          Donors.css
│   │       ├── AdminVolunteers.jsx AdminVolunteers.css
│   │       ├── AdminEvents.jsx     AdminEvents.css
│   │       ├── Messages.jsx        Messages.css
│   │       ├── Reports.jsx         Reports.css
│   │       └── Settings.jsx        Settings.css
│   │
│   ├── data/                 ← JS files for data
│   │   ├── storage.js            (read/save data – the browser "database")
│   │   ├── sampleData.js         (default campaigns, events, settings, demo records)
│   │   └── adminAuth.js          (admin login / logout / password)
│   ├── services/
│   │   └── api.js                (talks to the backend)
│   └── utils/
│       ├── helpers.js            (₹ format, % , days left, file download)
│       └── adminHelpers.js       (admin formats, CSV export, email …)
│
└── backend/                  ← BACKEND (Node.js + Express + MongoDB)
    ├── server.js             ← starts the server
    ├── package.json
    ├── .env.example          ← copy to .env
    ├── config/db.js          ← MongoDB connection
    ├── models/               ← DATABASE tables (Mongoose schemas)
    ├── controllers/          ← what each API does
    └── routes/               ← API addresses (/api/…)
```

**Rule followed everywhere:** a page's code is in `PageName.jsx` and its styles are in
`PageName.css` next to it. The page imports its own CSS at the top:

```jsx
import "./Home.css";
```

---

## 2. Run the website (frontend)

You need **Node.js 18+**.

```bash
npm install
npm run dev
```

Open the address it prints (usually <http://localhost:5173>).

Most pages work without the backend using browser storage. Razorpay donations require
the backend, MongoDB, and backend Test Mode credentials.

---

## 3. Run the backend (required for Razorpay donations)

You need **MongoDB** (install it locally, or create a free cluster on MongoDB Atlas).

```powershell
Set-Location backend
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

You should see:

```
✅ MongoDB connected: helping-hands
🚀 Server running on http://localhost:5000
```

When the backend is running, every donation, volunteer application, message, campaign
and setting is **also saved in MongoDB**, and the website loads the data from MongoDB
when it starts (and again when you come back to the tab). If the backend runs on a
different address, change `API_URL` in `src/services/api.js`.

**Start the backend first**, then the website (two terminals in VS Code):

| Terminal 1 (backend) | Terminal 2 (website) |
| --- | --- |
| `cd backend` → `npm run dev` | `npm run dev` (in the main folder) |

How saving works (`src/data/storage.js`): the browser compares the old list with the new
list and sends **only the record that changed** – `POST` for a new one, `PUT /:id` for a
changed one, `DELETE /:id` for a removed one. So two browsers never delete each other's data.
On the first run the default campaigns, events and settings are uploaded to the empty database.

### API list

| Method | Address | What it does |
| --- | --- | --- |
| GET | `/api/health` | check the server is running |
| GET | `/api/campaigns` | all campaigns |
| PUT | `/api/campaigns` | fill an empty database with a whole list |
| POST | `/api/campaigns` | add one |
| PUT | `/api/campaigns/:id` | change one |
| DELETE | `/api/campaigns/:id` | delete one |
| … | same for `/api/events`, `/api/volunteers`, `/api/users`, `/api/messages`, `/api/activity` | |
| GET / PUT | `/api/settings` | read / save website settings |
| GET | `/api/donations` | list saved donations |
| POST | `/api/donations/razorpay/orders` | validate donation details and create a pending Razorpay order |
| POST | `/api/donations/razorpay/verify` | verify a Razorpay signature and captured payment before completing a donation |
| GET | `/api/donations/razorpay/orders/:orderId` | retrieve a server-verified donation receipt |

---

## Razorpay Test Mode donations

The donation page uses Razorpay Checkout in Test Mode. In `backend/.env`, set
`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` to the Test Mode keys from the
Razorpay Dashboard. The backend `.env` already has these values configured in
this workspace; never put the secret in frontend code or commit `.env`.

Start MongoDB, then run the backend with `cd backend` and `npm run dev`. In a
second terminal, run `npm run dev` from the project root and open
<http://localhost:5173/#/donate>. Use only the payment details in Razorpay's
[current Test Mode payment-method documentation](https://razorpay.com/docs/payments/payments/test-card-upi-details/);
these simulate payments and do not move real money. Run the backend tests with
`cd backend` and `npm test`.

Only a server-verified and captured payment is stored as a completed donation.
This demo has no webhook; if the browser/server stops after payment capture but
before MongoDB saves the donation, its order may remain pending and require
reconciliation in the Razorpay Dashboard. Automatic monthly rebilling is not
configured: the Monthly option is a giving preference and each checkout is a
single payment.

---

## 4. Admin panel

Open <http://localhost:5173/#/admin-login>

| | |
| --- | --- |
| Email | `pateldeepak820918@gmail.com` |
| Password | `123456` |

Change them in **Admin → Settings → Admin account**. The first time the admin panel
opens it adds demo records; remove them in **Settings → Data → Remove samples**.

## User account (login, profile, certificates)

- **Register / Login** from the header (OTP for testing is always `123456`).
- After login the header shows your **name**. Click it for: My Profile, My Donations & Certificates, Donate Now, Logout.
- **Profile page** shows your real details and donations from MongoDB (total donated, number of donations, causes supported).
  You can edit your details and photo – they are saved in the `users` collection.
- Every donation made while logged in is linked to your account (`userId` in `donations`).
  Each one has a **🎓 Certificate** button that opens the certificate (download as PDF).
- Logins are saved too: `lastLogin` in `users`, and a line in Admin → Dashboard → Recent activity.
- `backend/check-db.js` – run `node check-db.js` in the backend folder to test the MongoDB connection.

---

## 5. Test logins on the website

The login / register popups use a test OTP: **123456**.

## 6. Build for hosting

```bash
npm run build
```

The finished website is in the `dist/` folder.
