import express from "express";
const router = express.Router();
import { getAllVideos, getVideoById } from "../../controllers/videos/getVideos";
import { deleteVideo } from "../../controllers/videos/deleteVideo";
import { updateVideoTheme } from "../../controllers/videos/updateVideoTheme";

router.get("/getAllVideos", getAllVideos);
router.get("/:id", getVideoById);
router.delete("/deleteVideo/:id", deleteVideo);
router.put("/updateTheme", updateVideoTheme);

export default router;
