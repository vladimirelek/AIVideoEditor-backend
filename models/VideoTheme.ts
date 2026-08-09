import mongoose from "mongoose";

const videoThemeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    subtitleColor: {
      type: String,
      required: true,
    },
    subtitleBackground: {
      type: String,
      required: true,
    },
    subtitleBorder: {
      type: String,
      required: true,
    },
    subtitleShadow: {
      type: String,
      required: true,
    },
    frame: {
      type: String,
      default: null,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("VideoTheme", videoThemeSchema);
