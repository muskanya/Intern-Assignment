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

// GET /api/projects/:projectId/stories
router.get("/:projectId/stories", authenticateToken, async (req, res) => {
  try {
    const stories = await dbAll(
      "SELECT * FROM user_stories WHERE project_id = ?",
      [req.params.projectId],
    );
    res.json(stories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects/:projectId/stories
router.post("/:projectId/stories", authenticateToken, async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const result = await dbRun(
      "INSERT INTO user_stories (title, description, project_id, status) VALUES (?, ?, ?, ?)",
      [title, description, req.params.projectId, status || "To Do"],
    );
    res.status(201).json({ id: result.lastID, title, description, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/stories/:id
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { title, description, status } = req.body;
    await dbRun(
      "UPDATE user_stories SET title = ?, description = ?, status = ? WHERE id = ?",
      [title, description, status, req.params.id],
    );
    res.json({ message: "User story updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/stories/:id
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    await dbRun("DELETE FROM user_stories WHERE id = ?", [req.params.id]);
    res.json({ message: "User story deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
