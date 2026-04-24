const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");
const storyRoutes = require("./routes/stories");
const taskRoutes = require("./routes/tasks");
const { initDatabase } = require("./database");
const { startCronJobs } = require("./cron");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", storyRoutes);
app.use("/api/tasks", taskRoutes);

// Start cron jobs
startCronJobs();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
