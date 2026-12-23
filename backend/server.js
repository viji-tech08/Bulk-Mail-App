
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import emailRoutes from "./routes/emailRoutes.js";

dotenv.config();

const app = express();

app.use(helmet());

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://bulk-mail-app-bdbw.vercel.app"
  ]
}));

app.use(express.json({ limit: "100kb" }));

const sendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    message: "Too many requests. Please try again later."
  }
});

// MongoDB connection
let dbConnection;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return;

  if (!dbConnection) {
    dbConnection = mongoose.connect(process.env.MONGO_URI);
  }

  try {
    await dbConnection;
  } catch (error) {
    dbConnection = null;
    throw error;
  }
};

// Connect to MongoDB before handling requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    res.status(500).json({
      message: "Database connection failed."
    });
  }
});

app.get("/", (req, res) => {
  res.send("Bulk Mail API is running!");
});

app.use("/api/emails/send", sendLimiter);
app.use("/api/emails", emailRoutes);

// Export Express app for Vercel
export default app;

// Run local server only outside Vercel
if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
}
