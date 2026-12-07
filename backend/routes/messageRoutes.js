import express from "express";
import Message from "../models/Message.js";
import { getAll, replaceAll, createOne, updateOne, deleteOne } from "../controllers/crudController.js";

// /api/messages
const router = express.Router();

router.get("/", getAll(Message));
router.put("/", replaceAll(Message));
router.post("/", createOne(Message));
router.put("/:id", updateOne(Message));
router.delete("/:id", deleteOne(Message));

export default router;
