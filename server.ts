import dotenv from "dotenv";
dotenv.config(); // Load environment variables FIRST, before any other imports

import app from "./index";
import mongoose from "mongoose";
mongoose
  .connect(process.env.MONGODB_URL as string)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log(err);
  });

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});
