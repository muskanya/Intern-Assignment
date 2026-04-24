# API Documentation

## Base URL

```
http://localhost:5000/api
```

## Authentication

All protected endpoints require `Authorization` header:

```
Authorization: Bearer <JWT_TOKEN>
```

---

## Authentication Endpoints

### Register User

**POST** `/auth/register`

Creates a new user account.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** (201 Created)

```json
{
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "user@example.com"
  }
}
```

---

### Login

**POST** `/auth/login`

Authenticates user and returns JWT token.

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** (200 OK)

```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "user@example.com"
  },
  "message": "Login successful"
}
```

---

### Get Test Users

**GET** `/auth/test-users`

Returns demo account credentials (no authentication required).

**Response:**

```json
{
  "testUsers": [
    {
      "email": "alice@example.com",
      "password": "password123",
      "name": "Alice Johnson"
    },
    {
      "email": "bob@example.com",
      "password": "password123",
      "name": "Bob Smith"
    }
  ]
}
```

---

## Projects Endpoints

### Get All Projects

**GET** `/projects` ⚠️ Protected

Returns all projects owned by authenticated user.

**Response:** (200 OK)

```json
[
  {
    "id": 1,
    "name": "Website Redesign",
    "description": "Redesign company website",
    "owner_id": 1,
    "created_at": "2024-04-23T10:30:00Z"
  }
]
```

---

### Create Project

**POST** `/projects` ⚠️ Protected

Creates a new project.

**Request:**

```json
{
  "name": "Website Redesign",
  "description": "Redesign company website"
}
```

**Response:** (201 Created)

```json
{
  "id": 1,
  "name": "Website Redesign",
  "description": "Redesign company website"
}
```

---

### Update Project

**PUT** `/projects/:id` ⚠️ Protected

Updates project details.

**Request:**

```json
{
  "name": "Updated Project Name",
  "description": "Updated description"
}
```

**Response:** (200 OK)

```json
{
  "message": "Project updated"
}
```

---

### Delete Project

**DELETE** `/projects/:id` ⚠️ Protected

Deletes a project.

**Response:** (200 OK)

```json
{
  "message": "Project deleted"
}
```

---

## User Stories Endpoints

### Get Stories for Project

**GET** `/projects/:projectId/stories` ⚠️ Protected

Gets all user stories for a specific project.

**Response:** (200 OK)

```json
[
  {
    "id": 1,
    "title": "User registration",
    "description": "As a user, I want to register",
    "status": "To Do",
    "project_id": 1
  }
]
```

---

### Create Story

**POST** `/projects/:projectId/stories` ⚠️ Protected

Creates a new user story.

**Request:**

```json
{
  "title": "User authentication",
  "description": "As a user, I want to log in securely",
  "status": "To Do"
}
```

**Response:** (201 Created)

```json
{
  "id": 1,
  "title": "User authentication",
  "description": "As a user, I want to log in securely",
  "status": "To Do"
}
```

---

### Update Story

**PUT** `/stories/:id` ⚠️ Protected

Updates story details.

**Request:**

```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "In Progress"
}
```

**Response:** (200 OK)

```json
{
  "message": "User story updated"
}
```

**Status Values:** `To Do`, `In Progress`, `Done`

---

### Delete Story

**DELETE** `/stories/:id` ⚠️ Protected

Deletes a user story.

**Response:** (200 OK)

```json
{
  "message": "User story deleted"
}
```

---

## Tasks Endpoints

### Get Tasks for Story

**GET** `/tasks/story/:storyId` ⚠️ Protected

Gets all tasks for a specific user story.

**Response:** (200 OK)

```json
[
  {
    "id": 1,
    "title": "Create auth endpoints",
    "description": "Implement registration and login",
    "status": "In Progress",
    "priority": "High",
    "due_date": "2024-05-01",
    "story_id": 1
  }
]
```

---

### Create Task

**POST** `/tasks` ⚠️ Protected

Creates a new task for a story.

**Request:**

```json
{
  "title": "Create auth endpoints",
  "description": "Implement registration and login",
  "priority": "High",
  "due_date": "2024-05-01",
  "story_id": 1
}
```

**Response:** (201 Created)

```json
{
  "id": 1,
  "title": "Create auth endpoints",
  "status": "To Do",
  "priority": "High",
  "due_date": "2024-05-01",
  "story_id": 1
}
```

**Priority Values:** `Low`, `Medium`, `High`

---

### Update Task

**PUT** `/tasks/:id` ⚠️ Protected

Updates task details.

**Request:**

```json
{
  "title": "Updated task title",
  "status": "Done",
  "priority": "Medium"
}
```

**Response:** (200 OK)

```json
{
  "message": "Task updated"
}
```

---

### Delete Task

**DELETE** `/tasks/:id` ⚠️ Protected

Deletes a task.

**Response:** (200 OK)

```json
{
  "message": "Task deleted"
}
```

---

## Error Handling

### 400 Bad Request

```json
{
  "error": "Invalid input or missing required fields"
}
```

### 401 Unauthorized

```json
{
  "error": "Access denied"
}
```

### 403 Forbidden

```json
{
  "error": "Invalid token"
}
```

### 409 Conflict

```json
{
  "error": "User already exists"
}
```

---

**Last Updated:** April 2026

## Projects

### GET /api/projects

Get all projects for authenticated user.

**Headers:** Authorization: Bearer <token>

**Response:**

```json
[
  {
    "id": 1,
    "name": "Project Alpha",
    "description": "First project",
    "created_at": "2023-01-01T00:00:00Z"
  }
]
```

### POST /api/projects

Create a new project.

**Headers:** Authorization: Bearer <token>

**Request Body:**

```json
{
  "name": "New Project",
  "description": "Project description"
}
```

### PUT /api/projects/:id

Update a project.

### DELETE /api/projects/:id

Delete a project.

## User Stories

### GET /api/projects/:projectId/stories

Get user stories for a project.

### POST /api/projects/:projectId/stories

Create a user story.

**Request Body:**

```json
{
  "title": "As a user, I want...",
  "description": "Story description",
  "status": "todo"
}
```

### PUT /api/stories/:id

Update a user story.

### DELETE /api/stories/:id

Delete a user story.

## Tasks

### GET /api/stories/:storyId/tasks

Get tasks for a user story.

### POST /api/stories/:storyId/tasks

Create a task.

**Request Body:**

```json
{
  "title": "Implement feature",
  "description": "Task description",
  "status": "todo",
  "assigned_to": 1
}
```

### PUT /api/tasks/:id

Update a task.

### DELETE /api/tasks/:id

Delete a task.
