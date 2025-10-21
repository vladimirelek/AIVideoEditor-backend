import express from "express";
const router = express.Router();
import { getAllVideos, getVideoById } from "../../controllers/videos/getVideos";

router.get("/getAllVideos", getAllVideos);
router.get("/:id", getVideoById);

export default router;
