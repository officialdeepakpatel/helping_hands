import express from "express";
import Campaign from "../models/Campaign.js";
import { getAll, replaceAll, createOne, updateOne, deleteOne } from "../controllers/crudController.js";

// /api/campaigns
const router = express.Router();

router.get("/", getAll(Campaign));
router.put("/", replaceAll(Campaign));
router.post("/", createOne(Campaign));
router.put("/:id", updateOne(Campaign));
router.delete("/:id", deleteOne(Campaign));

export default router;
