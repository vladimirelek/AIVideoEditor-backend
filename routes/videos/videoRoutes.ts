import express from "express";
const router = express.Router();
import { getAllVideos, getVideoById } from "../../controllers/videos/getVideos";
import { deleteVideo } from "../../controllers/videos/deleteVideo";

router.get("/getAllVideos", getAllVideos);
router.get("/:id", getVideoById);
router.delete("/deleteVideo/:id", deleteVideo);

export default router;
