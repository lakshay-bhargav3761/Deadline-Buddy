const cron = require("node-cron");
const Task = require("../models/Task");
const Notification = require("../models/Notification");
const { sendEmail } = require("../utils/mailer");

console.log("🔥 reminderJob.js loaded");

// 🔒 KEEP REFERENCE (IMPORTANT)
const reminderJob = cron.schedule(
  "* * * * *",
  async () => {
    console.log("⏰ Running deadline reminder job");

    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const end = new Date(tomorrow);
      end.setHours(23, 59, 59, 999);

      const tasks = await Task.find({
        deadline: { $gte: tomorrow, $lte: end },
        completed: false,
      }).populate("userId");

      console.log(`📌 Found ${tasks.length} tasks due tomorrow`);

      for (const task of tasks) {
        if (!task.userId?.email) continue;

        await sendEmail({
          to: task.userId.email,
          subject: `Task Due Tomorrow: ${task.title}`,
          html: `
            <h3>⏰ Task Reminder</h3>
            <p><b>${task.title}</b> is due tomorrow.</p>
            <p><b>Subject:</b> ${task.subject}</p>
          `,
        });

        await Notification.create({
          userId: task.userId._id,
          title: "Task Due Tomorrow",
          message: `${task.title} (${task.subject}) is due tomorrow.`,
          type: "deadline",
          read: false,
        });

        console.log(`📧 Reminder sent to ${task.userId.email}`);
      }
    } catch (err) {
      console.error("❌ Cron error:", err);
    }
  },
  {
    scheduled: true,
    timezone: "Asia/Kolkata", // 🔥 VERY IMPORTANT on Windows
  }
);

// ✅ Explicitly start
reminderJob.start();
