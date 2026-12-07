import express from "express";
import Activity from "../models/Activity.js";
import { getAll, replaceAll, createOne, updateOne, deleteOne } from "../controllers/crudController.js";

// /api/activity
const router = express.Router();

router.get("/", getAll(Activity));
router.put("/", replaceAll(Activity));
router.post("/", createOne(Activity));
router.put("/:id", updateOne(Activity));
router.delete("/:id", deleteOne(Activity));

export default router;
