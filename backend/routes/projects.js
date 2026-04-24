const express = require("express");
const jwt = require("jsonwebtoken");
const { dbAll, dbRun } = require("../database"); // Import the new async helpers

const router = express.Router();

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Access denied" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user;
    next();
  });
};

// GET /api/projects
router.get("/", authenticateToken, async (req, res) => {
  try {
    const projects = await dbAll("SELECT * FROM projects WHERE owner_id = ?", [
      req.user.id,
    ]);
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    const result = await dbRun(
      "INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)",
      [name, description, req.user.id],
    );
    res.status(201).json({ id: result.lastID, name, description });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/projects/:id
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    await dbRun(
      "UPDATE projects SET name = ?, description = ? WHERE id = ? AND owner_id = ?",
      [name, description, req.params.id, req.user.id],
    );
    res.json({ message: "Project updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/projects/:id
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    await dbRun("DELETE FROM projects WHERE id = ? AND owner_id = ?", [
      req.params.id,
      req.user.id,
    ]);
    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
