
import mongoose from "mongoose";

const emailSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: true,
      trim: true
    },

    body: {
      type: String,
      required: true
    },

    recipients: {
      type: [String],
      required: true
    },

    sentCount: {
      type: Number,
      default: 0
    },

    failedCount: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      enum: ["sent", "partial", "failed"],
      default: "failed"
    },

    results: [
      {
        email: String,
        status: String,
        error: String
      }
    ]
  },
  {
    timestamps: true
  }
);

const Email = mongoose.model("Email", emailSchema);

export default Email;
