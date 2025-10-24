import { transcriptionWorker } from "./transcriptionWorker";

console.log("🚀 Starting BullMQ workers...");

// Keep the process alive
process.on("SIGINT", async () => {
  console.log("🛑 Shutting down workers...");
  await transcriptionWorker.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("🛑 Shutting down workers...");
  await transcriptionWorker.close();
  process.exit(0);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("❌ Uncaught Exception:", error);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

console.log("✅ Workers started successfully");
