const cron = require("node-cron");
const nodemailer = require("nodemailer");
const { db } = require("./database");

// Email configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "demo@gmail.com",
    pass: process.env.EMAIL_PASS || "demo_password",
  },
});

const startCronJobs = () => {
  // Async Workflow 1: Check for task status updates every hour
  // This creates notifications for overdue tasks
  cron.schedule("0 * * * *", () => {
    console.log("Running cron job: Task status check at", new Date());

    try {
      // Insert notifications for high-priority tasks due soon
      const urgentTasks = db
        .prepare(
          `
          SELECT t.id, t.title, p.owner_id, p.id as project_id
          FROM tasks t
          JOIN user_stories us ON t.story_id = us.id
          JOIN projects p ON us.project_id = p.id
          WHERE t.priority = 'High' 
          AND t.status != 'Done'
          AND date(t.due_date) <= date('now', '+3 days')
        `,
        )
        .all();

      for (const task of urgentTasks) {
        // Create notification
        const notifStmt = db.prepare(
          "INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)",
        );
        notifStmt.run(
          task.owner_id,
          `High-priority task "${task.title}" is due soon`,
          "urgent",
        );
      }

      console.log(
        `Created ${urgentTasks.length} notifications for urgent tasks`,
      );
    } catch (error) {
      console.error("Cron job error:", error.message);
    }
  });

  // Async Workflow 2: Generate daily project summary at 9 AM
  cron.schedule("0 9 * * *", () => {
    console.log("Running cron job: Daily project summary at", new Date());

    try {
      const projects = db
        .prepare(
          `
          SELECT p.id, p.name, p.owner_id,
            COUNT(DISTINCT us.id) as story_count,
            COUNT(DISTINCT CASE WHEN us.status = 'To Do' THEN us.id END) as todo_stories,
            COUNT(DISTINCT CASE WHEN us.status = 'In Progress' THEN us.id END) as in_progress_stories
          FROM projects p
          LEFT JOIN user_stories us ON p.id = us.project_id
          GROUP BY p.id
        `,
        )
        .all();

      for (const project of projects) {
        const message = `Daily Summary: ${project.name} - ${project.story_count} stories (${project.todo_stories} To Do, ${project.in_progress_stories} In Progress)`;
        const notifStmt = db.prepare(
          "INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)",
        );
        notifStmt.run(project.owner_id, message, "summary");
      }

      console.log(`Created ${projects.length} daily summaries`);
    } catch (error) {
      console.error("Daily summary cron job error:", error.message);
    }
  });

  console.log("Cron jobs started successfully");
};

module.exports = { startCronJobs };
