
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import emailRoutes from "./routes/emailRoutes.js";

dotenv.config();

const app = express();

// Security and middleware
app.use(helmet());

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "100kb" }));

// Limit API requests
const sendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    message: "Too many requests. Please try again later."
  }
});

// Test API
app.get("/", (req, res) => {
  res.send("Bulk Mail API is running!");
});

// Email routes
app.use(
  "/api/emails/send",
  sendLimiter
);

app.use("/api/emails", emailRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log(
        `Server running on port ${process.env.PORT || 5000}`
      );
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  });
