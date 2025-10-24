import express from "express";
import cors from "cors";
import uploadRoute from "./routes/uploads/uploadRoutes";
import videoRoute from "./routes/videos/videoRoutes";
import themeRoute from "./routes/themes/themeRoutes";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use("/api/uploads", uploadRoute);
app.use("/api/videos", videoRoute);
app.use("/api/themes", themeRoute);

export default app;
