import express from "express";
import { getTransloaditParams } from "../../controllers/uploads/getTransloaditParams";
import { handleTransloaditURL } from "../../controllers/uploads/handleTransloaditURL";
const router = express.Router();

router.get("/getTransloaditParams", getTransloaditParams);
router.post("/handleTransloaditURL", handleTransloaditURL);

export default router;
