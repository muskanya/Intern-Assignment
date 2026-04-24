# Database Schema

Complete SQLite database schema for Agile Management Tool.

---

## Tables

### users

Stores user account information.

| Column        | Type     | Constraints               |
| ------------- | -------- | ------------------------- |
| id            | INTEGER  | PRIMARY KEY AUTOINCREMENT |
| email         | TEXT     | UNIQUE NOT NULL           |
| password_hash | TEXT     | NOT NULL                  |
| created_at    | DATETIME | DEFAULT CURRENT_TIMESTAMP |

**Indexes:**

- Primary key on `id`
- Unique constraint on `email`

---

### projects

Stores project information.

| Column      | Type     | Constraints               |
| ----------- | -------- | ------------------------- |
| id          | INTEGER  | PRIMARY KEY AUTOINCREMENT |
| name        | TEXT     | NOT NULL                  |
| description | TEXT     | Optional                  |
| owner_id    | INTEGER  | NOT NULL, FK → users.id   |
| created_at  | DATETIME | DEFAULT CURRENT_TIMESTAMP |

**Relationships:**

- One user can own many projects
- Deleting user should cascade delete projects

---

### user_stories

Stores user story information.

| Column      | Type     | Constraints                |
| ----------- | -------- | -------------------------- |
| id          | INTEGER  | PRIMARY KEY AUTOINCREMENT  |
| title       | TEXT     | NOT NULL                   |
| description | TEXT     | Optional                   |
| status      | TEXT     | DEFAULT 'To Do'            |
| project_id  | INTEGER  | NOT NULL, FK → projects.id |
| created_at  | DATETIME | DEFAULT CURRENT_TIMESTAMP  |

**Valid Status Values:**

- `To Do`
- `In Progress`
- `Done`

**Relationships:**

- One project can have many user stories
- Deleting project cascades delete stories and their tasks

---

### tasks

Stores task information.

| Column      | Type     | Constraints                    |
| ----------- | -------- | ------------------------------ |
| id          | INTEGER  | PRIMARY KEY AUTOINCREMENT      |
| title       | TEXT     | NOT NULL                       |
| description | TEXT     | Optional                       |
| status      | TEXT     | DEFAULT 'To Do'                |
| priority    | TEXT     | DEFAULT 'Medium'               |
| due_date    | DATE     | Optional                       |
| story_id    | INTEGER  | NOT NULL, FK → user_stories.id |
| created_at  | DATETIME | DEFAULT CURRENT_TIMESTAMP      |

**Valid Status Values:**

- `To Do`
- `In Progress`
- `Done`

**Valid Priority Values:**

- `Low`
- `Medium`
- `High`

**Relationships:**

- One story can have many tasks
- Deleting story cascades delete tasks

---

### notifications

Stores notifications created by background jobs.

| Column     | Type     | Constraints               |
| ---------- | -------- | ------------------------- |
| id         | INTEGER  | PRIMARY KEY AUTOINCREMENT |
| user_id    | INTEGER  | NOT NULL, FK → users.id   |
| message    | TEXT     | NOT NULL                  |
| type       | TEXT     | DEFAULT 'info'            |
| read       | BOOLEAN  | DEFAULT 0                 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

**Valid Type Values:**

- `info` - General information
- `urgent` - High-priority alerts
- `summary` - Daily/periodic summaries

**Usage:**

- Created by hourly task notifications cron job
- Created by daily project summary cron job
- Can be retrieved via future notification endpoints

---

## Data Relationships

### Entity Relationship Diagram

```
┌──────────────┐
│    users     │
├──────────────┤
│ id (PK)      │
│ email        │
│ password_hash│
└──────────────┘
       │ 1
       │
       ├─────────┐
       │         │
       │ N       │ N
       │         │
    owns     creates
       │         │
       ↓         ↓
┌──────────────┐  ┌────────────────┐
│  projects    │  │ notifications  │
├──────────────┤  ├────────────────┤
│ id (PK)      │  │ id (PK)        │
│ name         │  │ user_id (FK)   │
│ owner_id(FK) │  │ message        │
└──────────────┘  │ type           │
       │          └────────────────┘
       │ 1
       │
       │ N
       │
   contains
       │
       ↓
┌───────────────────┐
│   user_stories    │
├───────────────────┤
│ id (PK)           │
│ title             │
│ status            │
│ project_id (FK)   │
└───────────────────┘
       │ 1
       │
       │ N
       │
   contains
       │
       ↓
┌──────────────────┐
│     tasks        │
├──────────────────┤
│ id (PK)          │
│ title            │
│ status           │
│ priority         │
│ story_id (FK)    │
└──────────────────┘
```

---

## Sample Queries

### Get all projects for a user

```sql
SELECT * FROM projects WHERE owner_id = 1;
```

### Get all stories for a project with their task count

```sql
SELECT
  us.id,
  us.title,
  us.status,
  COUNT(t.id) as task_count
FROM user_stories us
LEFT JOIN tasks t ON us.id = t.story_id
WHERE us.project_id = 1
GROUP BY us.id;
```

### Get high-priority tasks due soon

```sql
SELECT
  t.id,
  t.title,
  t.priority,
  t.due_date,
  us.title as story_title
FROM tasks t
JOIN user_stories us ON t.story_id = us.id
WHERE t.priority = 'High'
  AND t.status != 'Done'
  AND t.due_date <= date('now', '+3 days');
```

### Get project summary by owner

```sql
SELECT
  p.id,
  p.name,
  COUNT(DISTINCT us.id) as total_stories,
  COUNT(DISTINCT CASE WHEN us.status = 'To Do' THEN us.id END) as todo_stories,
  COUNT(DISTINCT CASE WHEN us.status = 'In Progress' THEN us.id END) as in_progress_stories,
  COUNT(DISTINCT CASE WHEN us.status = 'Done' THEN us.id END) as done_stories
FROM projects p
LEFT JOIN user_stories us ON p.id = us.project_id
WHERE p.owner_id = 1
GROUP BY p.id;
```

---

## Constraints & Rules

1. **Users**
   - Email must be unique
   - Password must be hashed (bcryptjs)
2. **Projects**
   - Name required
   - Owner must exist
3. **User Stories**
   - Title required
   - Status must be valid enum
   - Project must exist
4. **Tasks**
   - Title required
   - Status must be valid enum
   - Priority must be valid enum
   - Story must exist
5. **Notifications**
   - User must exist
   - Type should be predefined enum

---

## Future Schema Enhancements

### Add Comment System

```sql
CREATE TABLE comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content TEXT NOT NULL,
  user_id INTEGER NOT NULL,
  story_id INTEGER,
  task_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (story_id) REFERENCES user_stories(id),
  FOREIGN KEY (task_id) REFERENCES tasks(id)
);
```

### Add Sprint Support

```sql
CREATE TABLE sprints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

ALTER TABLE user_stories ADD COLUMN sprint_id INTEGER;
```

### Add Team Members

```sql
CREATE TABLE project_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role TEXT DEFAULT 'member',
  UNIQUE(project_id, user_id),
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

**Last Updated:** April 2026  
**Database:** SQLite with Better-SQLite3
