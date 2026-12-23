
import { useState, useEffect } from "react";
import axios from "axios";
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

  // Fetch Email History
  const fetchHistory = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/history`
      );

      setHistory(response.data);
    } catch (error) {
      console.error("History error:", error.message);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Send Email
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const emailList = recipients
      .split(/[\s,;]+/)
      .map(email => email.trim())
      .filter(Boolean);

    if (!subject.trim() || !body.trim() || emailList.length === 0) {
      setMessage("Please fill all fields!");
      setMessageType("error");
      return;
    }

    if (emailList.length > 50) {
      setMessage("Maximum 50 recipients allowed.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/send`,
        {
          subject,
          body,
          recipients: emailList
        }
      );

      const { sentCount, failedCount, status } = response.data;

      setMessage(
        `Completed! Sent: ${sentCount}, Failed: ${failedCount}`
      );

      setMessageType(
        status === "sent" ? "success" :
        status === "partial" ? "warning" : "error"
      );

      setSubject("");
      setBody("");
      setRecipients("");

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

            <label>Recipient Emails</label>

            <textarea
              placeholder="Enter email addresses separated by commas or new lines"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              rows="4"
              required
            />

            <small>
              Maximum 50 recipients. Separate emails
              using commas or new lines.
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
