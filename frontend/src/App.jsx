
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { readSheet } from "read-excel-file/browser";
import "./App.css";

const API_URL = "https://bulk-mail-app-one-woad.vercel.app/api/emails";

function App() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipients, setRecipients] = useState("");

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState("");

  const fileInputRef = useRef(null);

  // Fetch Email History
  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error("History error:", error.message);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Read Excel File
  const handleFile = async (file) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      setMessage("Please upload an .xlsx Excel file.");
      setMessageType("error");
      return;
    }

    try {
      const rows = await readSheet(file);

      const emailList = rows
        .map((row) => row[0])
        .filter((value) => value !== null && value !== undefined)
        .map((value) => String(value).trim().toLowerCase())
        .filter((value) => value !== "");

      const cleanedEmails = emailList.filter(
        (email) =>
          !["email", "email address", "e-mail", "email id"].includes(email)
      );

      const uniqueEmails = [...new Set(cleanedEmails)];

      const validEmails = uniqueEmails.filter((email) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      );

      const invalidCount = uniqueEmails.length - validEmails.length;

      if (validEmails.length === 0) {
        setMessage("No valid email addresses found in Column A.");
        setMessageType("error");
        return;
      }

      if (validEmails.length > 50) {
        setMessage("Maximum 50 recipients allowed.");
        setMessageType("error");
        return;
      }

      setRecipients(validEmails.join("\n"));
      setFileName(file.name);

      setMessage(
        `Successfully imported ${validEmails.length} email(s).` +
        (invalidCount > 0 ? ` Skipped ${invalidCount} invalid entry(s).` : "")
      );

      setMessageType(invalidCount > 0 ? "warning" : "success");

    } catch (error) {
      console.error("Excel error:", error);
      setMessage("Unable to read Excel file. Please check the file.");
      setMessageType("error");
    }
  };

  // File Selection
  const handleFileChange = (e) => {
    handleFile(e.target.files[0]);
    e.target.value = "";
  };

  // Drag and Drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files[0]);
  };

  // Send Email
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const emailList = recipients
      .split(/[\s,;]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);

    const uniqueEmails = [...new Set(emailList)];

    if (!subject.trim() || !body.trim() || uniqueEmails.length === 0) {
      setMessage("Please fill all fields!");
      setMessageType("error");
      return;
    }

    const invalidEmails = uniqueEmails.filter(
      (email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );

    if (invalidEmails.length > 0) {
      setMessage("Please enter valid email addresses.");
      setMessageType("error");
      return;
    }

    if (uniqueEmails.length > 50) {
      setMessage("Maximum 50 recipients allowed.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/send`, {
        subject,
        body,
        recipients: uniqueEmails
      });

      const { sentCount, failedCount, status } = response.data;

      setMessage(
        `Completed! Sent: ${sentCount}, Failed: ${failedCount}`
      );

      setMessageType(
        status === "sent"
          ? "success"
          : status === "partial"
          ? "warning"
          : "error"
      );

      setSubject("");
      setBody("");
      setRecipients("");
      setFileName("");

      fetchHistory();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to send emails. Please try again."
      );

      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">

      <header className="header">
        <div className="logo">✉ BulkMail</div>
        <span className="header-text">
          Bulk Email Management
        </span>
      </header>

      <main className="container">

        <section className="welcome">
          <h1>Bulk Mail Application</h1>
          <p>
            Send emails to multiple recipients easily.
          </p>
        </section>

        <section className="mail-card">

          <h2>Compose New Email</h2>

          <form onSubmit={handleSubmit}>

            <label>Email Subject</label>

            <input
              type="text"
              placeholder="Enter email subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />

            <label>Upload Excel File</label>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              style={{
                border: dragActive
                  ? "2px dashed #2563eb"
                  : "2px dashed #999",
                background: dragActive ? "#eff6ff" : "#f9fafb",
                borderRadius: "10px",
                padding: "30px 15px",
                textAlign: "center",
                cursor: "pointer",
                marginBottom: "15px"
              }}
            >
              <div style={{ fontSize: "32px" }}>📂</div>

              <h3 style={{ margin: "10px 0" }}>
                Drag and Drop File Here
              </h3>

              <p>or click to upload Excel file</p>

              <small>Supported format: .xlsx</small>

              {fileName && (
                <p style={{ color: "green", marginTop: "10px" }}>
                  Selected: {fileName}
                </p>
              )}
            </div>

            <input
              type="file"
              accept=".xlsx"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: "none" }}
            />

            <label>Recipient Emails</label>

            <textarea
              placeholder="Upload Excel or enter email addresses manually"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              rows="4"
              required
            />

            <small>
              Maximum 50 recipients. Separate emails using commas or new lines.
            </small>

            <label>Email Message</label>

            <textarea
              placeholder="Write your email message..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows="7"
              required
            />

            {message && (
              <div className={`message ${messageType}`}>
                {message}
              </div>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Sending Emails..." : "✉ Send Bulk Email"}
            </button>

          </form>

        </section>

        <section className="history-section">

          <div className="history-heading">
            <h2>Email History</h2>

            <button
              className="refresh-btn"
              onClick={fetchHistory}
            >
              ↻ Refresh
            </button>
          </div>

          {history.length === 0 ? (
            <p className="empty">
              No email history available.
            </p>
          ) : (

            <div className="history-list">

              {history.map((email) => (

                <div className="history-card" key={email._id}>

                  <h3>{email.subject}</h3>

                  <p>{email.body}</p>

                  <p>
                    Recipients: {email.recipients.length}
                  </p>

                  <p>
                    Sent: {email.sentCount} |
                    Failed: {email.failedCount}
                  </p>

                  <span className={`status ${email.status}`}>
                    {email.status.toUpperCase()}
                  </span>

                  <small>
                    {new Date(email.createdAt).toLocaleString()}
                  </small>

                </div>

              ))}

            </div>
          )}

        </section>

      </main>

      <footer>
        <p>BulkMail Application | MERN Stack Project</p>
      </footer>

    </div>
  );
}

export default App;
