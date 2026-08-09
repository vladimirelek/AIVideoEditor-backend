import express from "express";
import { getTransloaditParams } from "../../controllers/uploads/getTransloaditParams";
import { handleTransloaditWebhook } from "../../controllers/uploads/handleTransloaditWebhook";
const router = express.Router();

router.get("/getTransloaditParams", getTransloaditParams);
router.post("/webhook", handleTransloaditWebhook);

export default router;
