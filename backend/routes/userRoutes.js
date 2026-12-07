import express from "express";
import User from "../models/User.js";
import { getAll, replaceAll, createOne, updateOne, deleteOne } from "../controllers/crudController.js";

// /api/users
const router = express.Router();

router.get("/", getAll(User));
router.put("/", replaceAll(User));
router.post("/", createOne(User));
router.put("/:id", updateOne(User));
router.delete("/:id", deleteOne(User));

export default router;
