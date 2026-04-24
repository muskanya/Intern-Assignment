# Agile Management Tool

A full-stack web application for managing projects, user stories, and tasks for small teams using an agile workflow.

## 📋 Project Overview

This is a production-ready agile project management tool that allows teams to organize work hierarchically:

- **Projects** → **User Stories** → **Tasks**

The application provides real-time project tracking, background job processing for notifications, and a clean, responsive UI.

### Key Features

✅ User authentication (register/login)  
✅ Project creation and management  
✅ User story tracking with status management  
✅ Task organization with priority levels  
✅ Async background workflows (notifications & summaries)  
✅ Real-time loaders and error handling  
✅ Test users for demo purposes  
✅ Material-UI based responsive design

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v14+)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:

```env
PORT=5000
JWT_SECRET=supersecretkey123456789
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

Start server:

```bash
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000

---

## 🔐 Test Accounts

| Name          | Email               | Password    |
| ------------- | ------------------- | ----------- |
| Alice Johnson | alice@example.com   | password123 |
| Bob Smith     | bob@example.com     | password123 |
| Charlie Brown | charlie@example.com | password123 |

---

## 🏗️ Architecture

**Backend:**

- Express.js, Better-SQLite3, JWT, Node-Cron, Helmet

**Frontend:**

- React, Material-UI, Axios, React Router

### Data Model

- Users → Projects → User Stories → Tasks
- Notifications table for async workflows

---

## 🔄 Async Workflow

**Hourly Task Notifications:**

- Checks for high-priority tasks due within 3 days
- Creates notifications for project owners

**Daily Project Summary:**

- Runs at 9:00 AM
- Summarizes project progress per owner

---

## 🔒 Security

- JWT tokens (24-hour expiration)
- Bcryptjs password hashing
- Parameterized SQL queries
- Helmet.js security headers
- Input validation

---

## 📖 Design Decisions

| Decision       | Reason                                                 |
| -------------- | ------------------------------------------------------ |
| SQLite         | Simple, no external deps, suitable for 3-10 users      |
| Better-SQLite3 | Synchronous API, faster execution                      |
| JWT            | Stateless, scalable, mobile-friendly                   |
| Node-Cron      | No dependencies, sufficient for internal notifications |
| Material-UI    | Professional UI, great components                      |

---

## 🔮 Future Improvements

- [ ] Task assignment to team members
- [ ] Notification retrieval endpoints
- [ ] Audit logs for updates
- [ ] Real-time updates (WebSocket)
- [ ] File attachments
- [ ] Comments system
- [ ] User roles & permissions
- [ ] Sprint planning
- [ ] Reports & analytics

---

## 📝 AI Usage

This project was developed with GitHub Copilot assistance for:

- Code scaffolding
- Component structure
- Documentation
- Error handling

All code has been manually reviewed and tested.

---

## 📄 License

Provided as-is for evaluation purposes.

---

**Version:** 1.0.0 | **Last Updated:** April 2026
