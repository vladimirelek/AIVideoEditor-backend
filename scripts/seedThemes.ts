import mongoose from "mongoose";
import VideoTheme from "../models/VideoTheme";
import dotenv from "dotenv";

dotenv.config();

const seedThemes = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/onetake"
    );
    console.log("Connected to MongoDB");

    // Clear existing themes
    await VideoTheme.deleteMany({});
    console.log("Cleared existing themes");

    const defaultThemes = [
      {
        name: "Neon Blue",
        subtitleColor: "#00f5ff",
        subtitleBackground: "rgba(0, 245, 255, 0.15)",
        subtitleBorder: "1px solid rgba(0, 245, 255, 0.4)",
        subtitleShadow: "0 0 20px rgba(0, 245, 255, 0.5)",
        frame:
          "0 0 0 2px rgba(0, 245, 255, 0.3), 0 0 0 4px rgba(0, 245, 255, 0.1)",
        isDefault: true,
      },
      {
        name: "Electric Purple",
        subtitleColor: "#b347d9",
        subtitleBackground: "rgba(179, 71, 217, 0.15)",
        subtitleBorder: "1px solid rgba(179, 71, 217, 0.4)",
        subtitleShadow: "0 0 20px rgba(179, 71, 217, 0.5)",
        frame:
          "0 0 0 3px rgba(179, 71, 217, 0.4), inset 0 0 0 1px rgba(179, 71, 217, 0.2)",
        isDefault: false,
      },
      {
        name: "Cyber Green",
        subtitleColor: "#39ff14",
        subtitleBackground: "rgba(57, 255, 20, 0.15)",
        subtitleBorder: "1px solid rgba(57, 255, 20, 0.4)",
        subtitleShadow: "0 0 20px rgba(57, 255, 20, 0.5)",
        frame:
          "0 0 0 2px rgba(57, 255, 20, 0.5), 0 0 0 5px rgba(57, 255, 20, 0.1)",
        isDefault: false,
      },
      {
        name: "Neon Pink",
        subtitleColor: "#ff10f0",
        subtitleBackground: "rgba(255, 16, 240, 0.15)",
        subtitleBorder: "1px solid rgba(255, 16, 240, 0.4)",
        subtitleShadow: "0 0 20px rgba(255, 16, 240, 0.5)",
        frame:
          "0 0 0 2px rgba(255, 16, 240, 0.6), inset 0 0 0 1px rgba(255, 16, 240, 0.3)",
        isDefault: false,
      },
      {
        name: "Solar Orange",
        subtitleColor: "#ff6b35",
        subtitleBackground: "rgba(255, 107, 53, 0.15)",
        subtitleBorder: "1px solid rgba(255, 107, 53, 0.4)",
        subtitleShadow: "0 0 20px rgba(255, 107, 53, 0.5)",
        frame:
          "0 0 0 3px rgba(255, 107, 53, 0.4), 0 0 0 6px rgba(255, 107, 53, 0.15)",
        isDefault: false,
      },
      {
        name: "Crystal White",
        subtitleColor: "#ffffff",
        subtitleBackground: "rgba(255, 255, 255, 0.1)",
        subtitleBorder: "1px solid rgba(255, 255, 255, 0.3)",
        subtitleShadow: "0 0 15px rgba(255, 255, 255, 0.4)",
        frame:
          "0 0 0 2px rgba(255, 255, 255, 0.4), inset 0 0 0 1px rgba(255, 255, 255, 0.2)",
        isDefault: false,
      },
      {
        name: "Matrix Green",
        subtitleColor: "#00ff00",
        subtitleBackground: "rgba(0, 255, 0, 0.1)",
        subtitleBorder: "1px solid rgba(0, 255, 0, 0.3)",
        subtitleShadow: "0 0 15px rgba(0, 255, 0, 0.4)",
        frame: "0 0 0 2px rgba(0, 255, 0, 0.5), 0 0 0 4px rgba(0, 255, 0, 0.2)",
        isDefault: false,
      },
      {
        name: "Holographic",
        subtitleColor: "#ff0080",
        subtitleBackground:
          "linear-gradient(45deg, rgba(255, 0, 128, 0.2), rgba(0, 255, 255, 0.2))",
        subtitleBorder: "1px solid rgba(255, 0, 128, 0.5)",
        subtitleShadow: "0 0 25px rgba(255, 0, 128, 0.6)",
        frame:
          "0 0 0 2px rgba(255, 0, 128, 0.6), 0 0 0 4px rgba(0, 255, 255, 0.3), inset 0 0 0 1px rgba(255, 0, 128, 0.4)",
        isDefault: false,
      },
    ];

    const createdThemes = await VideoTheme.insertMany(defaultThemes);
    console.log(`Created ${createdThemes.length} themes`);

    // Set the first theme as default
    await VideoTheme.findByIdAndUpdate(createdThemes[0]._id, {
      isDefault: true,
    });
    console.log("Set default theme");

    console.log("Themes seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding themes:", error);
    process.exit(1);
  }
};

seedThemes();
