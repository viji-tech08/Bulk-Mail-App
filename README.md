# Bulk Mail Application

## Project Overview
The Bulk Mail Application is a full-stack web application that allows users to send emails to multiple recipients from a single interface. It also stores email records and displays email sending history.

## Technologies Used
- Frontend: React.js, CSS
- Backend: Node.js, Express.js
- Database: MongoDB
- Email Service: Nodemailer
- Email Provider: Gmail SMTP

## Features
- Send emails to multiple recipients.
- Validate email addresses.
- Validate required fields.
- Display sent and failed email counts.
- Store email records in MongoDB.
- View email sending history.
- Display success and failure messages.

## Project Structure
- frontend – React application
- backend – Express API and MongoDB integration
- README.md – Project documentation

## Installation and Setup

### 1. Clone the Repository
```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bulkMailDB
EMAIL_USER=yourgmail@gmail.com
EMAIL_PASS=your_app_password
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm install axios
npm run dev
```

Open the application at:

http://localhost:5173

## Database
Database Name: bulkMailDB

Collection Name: emails

## Testing
- Single recipient email testing
- Multiple recipient email testing
- Invalid email validation
- Empty field validation
- MongoDB email history verification

## Security
- Gmail App Password is stored in the backend environment file.
- The `.env` file must not be uploaded to GitHub.

## Author
G Viji