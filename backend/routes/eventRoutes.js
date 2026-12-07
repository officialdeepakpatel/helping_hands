import express from "express";
import Event from "../models/Event.js";
import { getAll, replaceAll, createOne, updateOne, deleteOne } from "../controllers/crudController.js";

// /api/events
const router = express.Router();

router.get("/", getAll(Event));
router.put("/", replaceAll(Event));
router.post("/", createOne(Event));
router.put("/:id", updateOne(Event));
router.delete("/:id", deleteOne(Event));

export default router;
