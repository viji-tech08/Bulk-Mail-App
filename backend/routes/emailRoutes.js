
import express from "express";
import nodemailer from "nodemailer";
import Email from "../models/Email.js";

const router = express.Router();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Send Bulk Email
router.post("/send", async (req, res) => {
  try {
    const { subject, body, recipients } = req.body;

    // Validation
    if (
      !subject?.trim() ||
      !body?.trim() ||
      !Array.isArray(recipients) ||
      recipients.length === 0
    ) {
      return res.status(400).json({
        message: "Please fill all fields."
      });
    }

    // Remove duplicates
    const uniqueRecipients = [
      ...new Set(
        recipients.map(email =>
          String(email).trim().toLowerCase()
        )
      )
    ];

    if (uniqueRecipients.length > 50) {
      return res.status(400).json({
        message: "Maximum 50 recipients allowed per request."
      });
    }

    if (!uniqueRecipients.every(email => emailRegex.test(email))) {
      return res.status(400).json({
        message: "Please enter valid email addresses."
      });
    }

    // Nodemailer configuration
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const results = [];

    // Send emails one by one
    for (const recipient of uniqueRecipients) {
      try {
        const info = await transporter.sendMail({
          from: `"Bulk Mail App" <${process.env.EMAIL_USER}>`,
          to: recipient,
          subject: subject.trim(),
          text: body.trim()
        });

        if (!info.accepted || info.accepted.length === 0) {
          throw new Error("Email was not accepted by the mail server.");
        }

        results.push({
          email: recipient,
          status: "sent",
          error: ""
        });

      } catch (error) {
        console.error("Email error:", recipient, error.message);

        results.push({
          email: recipient,
          status: "failed",
          error: error.message
        });
      }
    }

    const sentCount = results.filter(
      item => item.status === "sent"
    ).length;

    const failedCount = results.length - sentCount;

    const status =
      failedCount === 0
        ? "sent"
        : sentCount === 0
        ? "failed"
        : "partial";

    // Save history in MongoDB
    const emailRecord = await Email.create({
      subject: subject.trim(),
      body: body.trim(),
      recipients: uniqueRecipients,
      sentCount,
      failedCount,
      status,
      results
    });

    return res.status(200).json({
      message: "Email sending process completed.",
      sentCount,
      failedCount,
      status,
      record: emailRecord
    });

  } catch (error) {
    console.error("Server error:", error.message);

    return res.status(500).json({
      message: "Something went wrong on the server."
    });
  }
});

// Get Email History
router.get("/history", async (req, res) => {
  try {
    const history = await Email.find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json(history);

  } catch (error) {
    console.error("History error:", error.message);

    res.status(500).json({
      message: "Unable to fetch email history."
    });
  }
});

export default router;
