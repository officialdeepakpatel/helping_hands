import express from "express";
import { getSettings, saveSettings } from "../controllers/settingsController.js";

// /api/settings
const router = express.Router();

router.get("/", getSettings);
router.put("/", saveSettings);

export default router;
