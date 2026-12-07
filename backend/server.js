/* =====================================================
   HELPING HANDS – BACKEND SERVER
   Start it with:  npm run dev   (or  npm start)
   It runs on http://localhost:5000
===================================================== */
import dns from "node:dns";
// Use Google/Cloudflare DNS so the MongoDB Atlas address (mongodb+srv://) can be found
// even on mobile hotspots / networks whose DNS can't resolve it.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import "dotenv/config";


import campaignRoutes from "./routes/campaignRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import donationRoutes from "./routes/donationRoutes.js";
import volunteerRoutes from "./routes/volunteerRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";

// Read values from the .env file


const app = express();
const PORT = process.env.PORT || 5000;

/* ---------- Middleware ---------- */
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json({ limit: "5mb" })); // read JSON bodies

/* ---------- Routes ---------- */
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/campaigns", campaignRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/volunteers", volunteerRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/settings", settingsRoutes);

// Unknown address
app.use((req, res) => res.status(404).json({ message: "Route not found" }));

// Broken JSON, too-large uploads and any other unexpected error -> clear JSON answer
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "That is too large to save. Please use a smaller photo." });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The data sent was not valid JSON." });
  }
  console.error("Server error:", error.message);
  return res.status(500).json({ message: "Something went wrong on the server." });
});

/* ---------- Start ---------- */
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
});