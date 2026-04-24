const express = require("express");
const jwt = require("jsonwebtoken");
const { dbAll, dbRun } = require("../database"); // Import async helpers

const router = express.Router();

const authenticateToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access denied" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
};

// GET /api/tasks/story/:storyId
router.get("/story/:storyId", authenticateToken, async (req, res) => {
  try {
    const tasks = await dbAll("SELECT * FROM tasks WHERE story_id = ?", [
      req.params.storyId,
    ]);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks (create task for a story)
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { title, description, status, priority, due_date, story_id } =
      req.body;

    if (!story_id || !title) {
      return res.status(400).json({ error: "title and story_id required" });
    }

    const result = await dbRun(
      "INSERT INTO tasks (title, description, story_id, status, priority, due_date) VALUES (?, ?, ?, ?, ?, ?)",
      [
        title,
        description || null,
        story_id,
        status || "To Do",
        priority || "Medium",
        due_date || null,
      ],
    );

    res.status(201).json({
      id: result.lastID,
      title,
      description,
      status,
      priority,
      due_date,
      story_id,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/tasks/:id
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { title, description, status, priority, due_date } = req.body;
    await dbRun(
      "UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ? WHERE id = ?",
      [title, description, status, priority, due_date, req.params.id],
    );
    res.json({ message: "Task updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    await dbRun("DELETE FROM tasks WHERE id = ?", [req.params.id]);
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
