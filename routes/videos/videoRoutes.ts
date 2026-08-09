import express from "express";
const router = express.Router();
import {
  getAllVideos,
  getVideoById,
  getAllThemes,
  seedThemes,
} from "../../controllers/videos/getVideos";
import { deleteVideo } from "../../controllers/videos/deleteVideo";
import { updateVideoTheme } from "../../controllers/videos/updateVideoTheme";

router.get("/getAllVideos", getAllVideos);
router.delete("/deleteVideo/:id", deleteVideo);
router.put("/updateTheme", updateVideoTheme);
router.get("/themes", getAllThemes);
router.post("/themes/seed", seedThemes);

router.get("/:id", getVideoById);

export default router;
