import express from "express";
import cors from "cors";
import uploadRoute from "./routes/uploads/uploadRoutes";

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

export default app;
