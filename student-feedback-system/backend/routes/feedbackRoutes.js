const express = require("express");
const router = express.Router();
const Feedback = require("../models/Feedback");

// POST /feedback
router.post("/feedback", async (req, res) => {
  try {
    const feedback = new Feedback(req.body);
    await feedback.save();
    res.status(201).json(feedback);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ⭐ GET average rating by subject (BONUS)
router.get("/feedbacks/avg/:subject", async (req, res) => {
  try {
    const result = await Feedback.aggregate([
      { $match: { subject: req.params.subject } },
      { $group: { _id: "$subject", avgRating: { $avg: "$rating" } } }
    ]);

    if (result.length === 0) {
      return res.json({ subject: req.params.subject, avgRating: null });
    }

    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all feedbacks with pagination
router.get("/feedbacks", async (req, res) => {
  try {
    const isAdmin = true; // mock auth

    if (!isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = 5;

    const data = await Feedback.find()
      .skip((page - 1) * limit)
      .limit(limit);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET feedback by subject
router.get("/feedbacks/subject/:subject", async (req, res) => {
  try {
    const data = await Feedback.find({ subject: req.params.subject });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;