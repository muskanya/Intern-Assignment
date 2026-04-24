# Architecture & Design Decisions

## System Overview

The Agile Management Tool is a three-tier web application:

1. **Frontend**: React with Material-UI
2. **Backend**: Express.js REST API
3. **Database**: SQLite3

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Browser / Client                      │
│  ┌───────────────────────────────────────────────────┐  │
│  │  React Application (SPA)                          │  │
│  │  - Login/Register UI                             │  │
│  │  - Dashboard (Projects List)                      │  │
│  │  - Project Detail (Stories + Tasks)               │  │
│  │  - Material-UI Components                         │  │
│  └───────────────────────────────────────────────────┘  │
└───────────────────┬──────────────────────────────────────┘
                    │ HTTP/HTTPS + JSON
                    │ JWT Token Auth
                    ▼
┌─────────────────────────────────────────────────────────┐
│              Express.js REST API Server                  │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Routes                                          │   │
│  │  - /api/auth (register, login)                   │   │
│  │  - /api/projects (CRUD)                          │   │
│  │  - /api/projects/:id/stories (CRUD)              │   │
│  │  - /api/tasks (CRUD)                             │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Middleware                                      │   │
│  │  - Helmet (Security headers)                     │   │
│  │  - CORS (Cross-origin)                           │   │
│  │  - JWT Authentication                            │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Background Jobs (Node-Cron)                     │   │
│  │  - Hourly: Task notifications                    │   │
│  │  - Daily (9 AM): Project summary                 │   │
│  └──────────────────────────────────────────────────┘   │
└───────────────────┬──────────────────────────────────────┘
                    │ SQL Queries
                    │ (Better-SQLite3)
                    ▼
┌─────────────────────────────────────────────────────────┐
│              SQLite Database (database.db)              │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Tables                                          │   │
│  │  - users (authentication)                        │   │
│  │  - projects (project storage)                    │   │
│  │  - user_stories (story tracking)                 │   │
│  │  - tasks (task tracking)                         │   │
│  │  - notifications (background job results)        │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## Technology Choices

### Frontend: React + Material-UI

**Why React?**

- Component-based architecture
- Virtual DOM for performance
- Large ecosystem
- Easy state management

**Why Material-UI?**

- Pre-built professional components
- Responsive design out of the box
- Theming support
- Accessibility features

**Alternatives Considered:**

- Vue.js (lighter, simpler but smaller ecosystem)
- Angular (more opinionated, steeper learning curve)
- Bootstrap (less interactive components)

---

### Backend: Express.js

**Why Express?**

- Lightweight and flexible
- Middleware ecosystem
- Easy to learn and use
- Perfect for REST APIs

**Alternatives Considered:**

- Fastify (faster but smaller ecosystem)
- Nest.js (more opinionated, Enterprise-focused)
- Hapi (more features but heavier)

---

### Database: SQLite3 with Better-SQLite3

**Why SQLite?**

- Zero configuration
- File-based (no server needed)
- Fast for small datasets
- Perfect for small teams (3-10 users)

**Why Better-SQLite3?**

- Synchronous API (simpler code)
- Faster than sqlite3 module
- Accepts parameterized queries (prevents SQL injection)
- Modern JavaScript syntax

**Database Limitations:**

- Not suitable for >100 concurrent users
- Single write at a time (locks)
- No distributed support

**Scalability Path:**

```
SQLite → PostgreSQL (when users > 100)
         ↓
    Add connection pooling (pg-pool)
    ↓
    Add caching layer (Redis)
    ↓
    Add load balancing (NGINX)
```

---

### Authentication: JWT

**Why JWT?**

- Stateless (scalable)
- Mobile-friendly
- RESTful best practice
- Self-contained claims

**How It Works:**

1. User registers/logs in
2. Server creates JWT with user ID and email
3. Client stores JWT in localStorage
4. Client sends JWT in Authorization header
5. Server verifies JWT signature
6. Server extracts user ID from token

**Flow Diagram:**

```
User enters credentials
        ↓
        POST /api/auth/login
        ↓
    ✓ Verify password
        ↓
    Create JWT token
        ↓
  Return token to client
        ↓
 Client stores in localStorage
        ↓
  Client includes in request headers
        ↓
 Server verifies token signature
        ↓
  Grant access to protected routes
```

**Security Considerations:**

- Tokens expire after 24 hours
- Stored in localStorage (vulnerable to XSS)
- No refresh token mechanism (can add later)
- Cannot revoke tokens server-side

---

## Async Workflow Implementation

### Background Job Processing with Node-Cron

The application includes two background jobs:

#### 1. Hourly Task Notification (Every Hour)

**Schedule:** `0 * * * *` (at the start of each hour)

**Purpose:** Alert project owners about high-priority tasks due soon

**Process:**

```
Check database for high-priority tasks
    ↓
Filter: due_date <= today + 3 days AND status != 'Done'
    ↓
For each task found:
    ↓
  Create notification record
    ↓
Insert into notifications table
    ↓
Log completion
```

**SQL Query:**

```sql
SELECT t.id, t.title, p.owner_id, p.id as project_id
FROM tasks t
JOIN user_stories us ON t.story_id = us.id
JOIN projects p ON us.project_id = p.id
WHERE t.priority = 'High'
  AND t.status != 'Done'
  AND date(t.due_date) <= date('now', '+3 days')
```

**Implementation (cron.js):**

```javascript
cron.schedule("0 * * * *", () => {
  // Query database
  // Create notifications
  // Log results
});
```

---

#### 2. Daily Project Summary (9:00 AM)

**Schedule:** `0 9 * * *` (at 9 AM every day)

**Purpose:** Provide daily snapshot of project progress

**Data Gathered:**

- Total stories per project
- Stories in "To Do" status
- Stories in "In Progress" status

**Process:**

```
Get all projects
    ↓
For each project:
    ↓
  Count stories by status
    ↓
  Create summary message
    ↓
  Create notification for project owner
    ↓
Insert into notifications table
```

**SQL Query:**

```sql
SELECT p.id, p.name, p.owner_id,
  COUNT(DISTINCT us.id) as story_count,
  COUNT(DISTINCT CASE WHEN us.status = 'To Do' THEN us.id END) as todo_stories,
  COUNT(DISTINCT CASE WHEN us.status = 'In Progress' THEN us.id END) as in_progress_stories
FROM projects p
LEFT JOIN user_stories us ON p.id = us.project_id
GROUP BY p.id
```

---

### Error Handling in Async Jobs

All background jobs use try-catch blocks:

```javascript
cron.schedule("schedule", () => {
  try {
    // Job logic
    console.log("Success");
  } catch (error) {
    console.error("Job failed:", error.message);
    // Job continues running despite error
  }
});
```

**Error Handling Strategy:**

- ✅ Errors logged to console
- ✅ Job doesn't stop entire server
- ✅ Job continues running on next schedule
- ❌ No email notifications on failure
- ❌ No retry mechanism
- ❌ No exponential backoff

**Future Improvements:**

```javascript
// Retry with exponential backoff
let retries = 0;
const maxRetries = 3;

async function runJob() {
  try {
    await executeJob();
  } catch (error) {
    if (retries < maxRetries) {
      retries++;
      await delay(Math.pow(2, retries) * 1000);
      return runJob();
    }
    notifyAdmin(error);
  }
}
```

---

## Data Flow

### User Registration & Login

```
Client                          Server                Database
  │                              │                      │
  ├─ POST /api/auth/register─→   │                      │
  │  {email, password}           │                      │
  │                         ├─ Hash password           │
  │                         │ with bcryptjs            │
  │                         │                          │
  │                         ├─ INSERT user─────────→   │
  │                         │                     ✓OK  │
  │                         │                    ←─────┤
  │                         │                          │
  │                         ├─ Create JWT token       │
  │                         │                          │
  │  ←──── {token, user} ──────┤                      │
  │                              │                      │
  └─ Store token in localStorage │                      │
```

### Create Project

```
Client                          Server                Database
  │                              │                      │
  ├─ POST /api/projects─→        │                      │
  │ {name, description}          │                      │
  │ Header: Auth: Bearer token   │                      │
  │                         ├─ Verify JWT             │
  │                         ├─ Extract user ID        │
  │                         │                          │
  │                         ├─ INSERT project─────→   │
  │                         │  (name, desc, owner_id) │
  │                         │                     ✓OK  │
  │                         │                    ←─────┤
  │                         │                          │
  │  ←─── {id, name, desc} ─────┤                      │
  │                              │                      │
  └─ Navigate to dashboard       │                      │
```

### Create Story for Project

```
Client                          Server                Database
  │                              │                      │
  ├─ POST /api/projects/1/stories│                      │
  │ {title, description}         │                      │
  │ Header: Auth: Bearer token   │                      │
  │                         ├─ Verify JWT             │
  │                         ├─ Verify ownership       │
  │                         │ (project owner?)         │
  │                         │                          │
  │                         ├─ INSERT story────────→  │
  │                         │ (title, desc, proj_id)   │
  │                         │                     ✓OK  │
  │                         │                    ←─────┤
  │                         │                          │
  │  ←─── {id, title, ...} ─────┤                      │
  │                              │                      │
  └─ Refresh stories list        │                      │
```

---

## Security Architecture

### Authentication & Authorization

```
┌─────────────────────────────────────────┐
│  All API Requests                       │
└──────────────┬──────────────────────────┘
               │
        ┌──────▼───────┐
        │  Check Token │
        │ in Header?   │
        └──────┬───────┘
               │
        ┌──────┴──────┐
      NO│             │YES
        │             │
        ▼             ▼
   401 DENIED   Verify Signature
                │
           ┌────┴────┐
         INVALID     VALID
           │         │
           ▼         ▼
       403 FORBIDDEN  Extract User ID
                      │
                      ▼
                 Grant Access
```

### Password Security

```
User enters password
        ↓
Hash with bcryptjs
- Salt rounds: 10
- Algorithm: bcrypt
        ↓
Store hash in database
        ↓
Never store plain text!
```

### Input Validation

```
API Request
    ↓
├─ Required fields present?
├─ Data type correct?
├─ Length within limits?
├─ Email format valid?
└─ No SQL injection?
    ↓
Valid: Process request
Invalid: Return 400 error
```

### SQL Injection Prevention

```javascript
// ❌ VULNERABLE
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✓ SAFE (Parameterized Query)
const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
const user = stmt.get(email);
```

---

## Performance Considerations

### Database Optimization

**Current State:**

- Direct SQL queries
- No query optimization
- In-memory better-sqlite3

**Bottlenecks (if scaling):**

- Large data sets
- Complex joins
- Concurrent writes

**Solutions:**

```
Cache frequently accessed data (Redis)
    ↓
Optimize slow queries (add indexes)
    ↓
Connection pooling (PgBouncer for PostgreSQL)
    ↓
Read replicas (PostgreSQL setup)
    ↓
Query batching (reduce round trips)
```

### Frontend Performance

**Current State:**

- SPA with React
- Material-UI components
- Async API calls with loaders

**Optimizations Applied:**

- ✅ Loading indicators (prevents confusion)
- ✅ Error boundaries (prevents crashes)
- ✅ Code splitting (can be added)

**Future Optimizations:**

- Lazy loading routes
- Memoization (useMemo, useCallback)
- Virtual scrolling for large lists
- Service workers for offline support

---

## File Structure Philosophy

### Backend Organization

```
backend/
├── routes/          # Endpoint handlers
├── database.js      # DB initialization
├── server.js        # App setup
├── cron.js          # Background jobs
└── package.json
```

**Principles:**

- Single responsibility (each file has one purpose)
- Middleware-based architecture
- No frontend code in backend

### Frontend Organization

```
frontend/src/
├── components/      # React components
├── App.js          # Main app & routing
├── index.js        # Entry point
└── index.css       # Global styles
```

**Principles:**

- Component-based modularity
- Props for data passing
- Hooks for state management

---

## Deployment Strategy

### Development

```bash
Terminal 1: cd backend && npm start
Terminal 2: cd frontend && npm start
```

### Production

```
Backend:
  npm install --production
  NODE_ENV=production node server.js

Frontend:
  npm run build
  Serve 'build' folder with static server

Use .env for sensitive config
Enable HTTPS with reverse proxy (NGINX)
Add monitoring and logging
```

---

## Future Architecture Enhancements

### 1. Microservices

```
Current: Monolithic
  ↓
Future: Separate services
  - Auth Service
  - Project Service
  - Notification Service
  - Reporting Service
```

### 2. Event-Driven Architecture

```
Project created event
  ↓
├─ Send welcome email
├─ Create default project board
├─ Add notification
└─ Log to analytics
```

### 3. Real-Time Updates

```
WebSocket connections
  ↓
Server-side events (story created, task updated)
  ↓
Push updates to all connected clients
```

### 4. Caching Strategy

```
Redis cache
  ├─ User sessions
  ├─ Project data (TTL: 5min)
  ├─ Story data (TTL: 5min)
  └─ Frequently accessed queries
```

---

## Testing Strategy (To Be Implemented)

### Unit Tests

- Authentication logic
- Data validation
- Business logic

### Integration Tests

- API endpoint tests
- Database operations
- Background job tests

### E2E Tests

- User workflows
- UI interactions
- Error scenarios

---

**Last Updated:** April 2026
