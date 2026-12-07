import express from "express";
import Volunteer from "../models/Volunteer.js";
import { getAll, replaceAll, createOne, updateOne, deleteOne } from "../controllers/crudController.js";

// /api/volunteers
const router = express.Router();

router.get("/", getAll(Volunteer));
router.put("/", replaceAll(Volunteer));
router.post("/", createOne(Volunteer));
router.put("/:id", updateOne(Volunteer));
router.delete("/:id", deleteOne(Volunteer));

export default router;
