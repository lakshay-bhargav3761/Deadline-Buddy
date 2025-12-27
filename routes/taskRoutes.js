const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const { isLoggedInAPI } = require("../middleware/auth");

router.use(isLoggedInAPI);

router.post("/add", async (req, res) => {
  try {
    const { title, subject, date } = req.body;

    if (!title || !subject || !date) {
      return res
        .status(400)
        .json({ success: false, error: "All fields are required" });
    }

    await Task.create({
      userId: req.session.user.id,
      title,
      subject,
      date,
    });

    res.json({ success: true });
  } catch (error) {
    console.error("Error adding task:", error);
    res.status(500).json({ success: false, error: "Failed to add task" });
  }
});

router.get("/list", async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.session.user.id });
    res.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ success: false, error: "Failed to fetch tasks" });
  }
});

router.post("/toggle", async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res
        .status(400)
        .json({ success: false, error: "Task ID is required" });
    }

    const task = await Task.findOne({ _id: id, userId: req.session.user.id });

    if (!task) {
      return res.status(404).json({ success: false, error: "Task not found" });
    }

    task.isCompleted = !task.isCompleted;
    await task.save();

    res.json({ success: true });
  } catch (error) {
    console.error("Error toggling task:", error);
    res.status(500).json({ success: false, error: "Failed to toggle task" });
  }
});

router.post("/delete", async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res
        .status(400)
        .json({ success: false, error: "Task ID is required" });
    }

    const task = await Task.findOneAndDelete({
      _id: id,
      userId: req.session.user.id,
    });

    if (!task) {
      return res.status(404).json({ success: false, error: "Task not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ success: false, error: "Failed to delete task" });
  }
});

module.exports = router;
