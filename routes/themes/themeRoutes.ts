import express from "express";
import {
  getAllThemes,
  seedThemes,
} from "../../controllers/themes/themesController";

const router = express.Router();
router.get("/", getAllThemes);
router.post("/seed", seedThemes);

export default router;
